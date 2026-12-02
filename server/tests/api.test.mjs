import assert from "node:assert/strict";
import crypto from "node:crypto";
import mongoose from "mongoose";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = process.env.JWT_SECRET || "local-test-secret-key-only-for-tests";

import { createApp } from "../src/app.js";
import { DEFAULT_WEAPONS } from "../src/config/rpgConfig.js";
import { Quest } from "../src/models/Quest.js";
import { StudyLog } from "../src/models/StudyLog.js";
import { User } from "../src/models/User.js";
import { Weapon } from "../src/models/Weapon.js";
import { ensureWeaponsSeeded } from "../src/utils/progression.js";

let server = null;
let baseUrl = "";
const usingMockStore = !process.env.MONGODB_URI;

function oid() {
  return new mongoose.Types.ObjectId();
}

function makeDoc(collection, raw) {
  const doc = {
    ...raw,
    _id: raw._id || oid(),
    createdAt: raw.createdAt || new Date(),
    updatedAt: raw.updatedAt || new Date(),
    toJSON() {
      const copy = { ...this };
      copy.id = copy._id.toString();
      if (copy.userId && typeof copy.userId !== "string") {
        copy.userId = copy.userId.toString();
      }
      delete copy._id;
      delete copy.__v;
      delete copy.passwordHash;
      delete copy.toJSON;
      delete copy.save;
      return copy;
    },
    async save() {
      this.updatedAt = new Date();
      const idx = collection.findIndex((item) => item._id.toString() === this._id.toString());
      if (idx >= 0) collection[idx] = this;
      else collection.push(this);
      return this;
    },
  };
  return doc;
}

function matchesQuery(doc, query = {}) {
  for (const [key, val] of Object.entries(query)) {
    if (key === "$or") {
      if (!val.some((sub) => matchesQuery(doc, sub))) return false;
      continue;
    }
    const docVal = doc[key];
    const docStr = docVal?._id ? docVal._id.toString() : docVal?.toString?.() ?? docVal;
    if (val && typeof val === "object" && !Array.isArray(val) && !(val instanceof mongoose.Types.ObjectId)) {
      if ("$lte" in val && !(Number(docVal) <= Number(val.$lte))) return false;
      if ("$in" in val) {
        const set = val.$in.map((x) => x.toString());
        if (!set.includes(String(docStr))) return false;
      }
      continue;
    }
    const valStr = val?.toString?.() ?? val;
    if (String(docStr) !== String(valStr)) return false;
  }
  return true;
}

function makeQuery(items, single = false) {
  let list = [...items];
  const q = {
    sort(spec = {}) {
      const entries = Object.entries(spec);
      list.sort((a, b) => {
        for (const [k, dir] of entries) {
          if (a[k] === b[k]) continue;
          const cmp = a[k] > b[k] ? 1 : -1;
          return dir >= 0 ? cmp : -cmp;
        }
        return 0;
      });
      return q;
    },
    limit(n) {
      list = list.slice(0, n);
      return q;
    },
    select() {
      return q;
    },
    populate(field) {
      if (field === "equippedWeaponId") {
        list = list.map((u) => {
          if (!u.equippedWeaponId) return u;
          const wId = u.equippedWeaponId._id
            ? u.equippedWeaponId._id.toString()
            : u.equippedWeaponId.toString();
          const weaponDoc = mockDb.weapons.find((w) => w._id.toString() === wId) || null;
          return makeDoc(mockDb.users, { ...u, equippedWeaponId: weaponDoc });
        });
      }
      return q;
    },
    then(resolve, reject) {
      return Promise.resolve(single ? list[0] || null : list).then(resolve, reject);
    },
  };
  return q;
}

const mockDb = { users: [], quests: [], weapons: [], studyLogs: [] };

function installMongooseStubs() {
  // Simulate connected readyState for /api/health
  Object.defineProperty(mongoose.connection, "readyState", {
    get: () => 1,
    configurable: true,
  });

  Weapon.countDocuments = async () => mockDb.weapons.length;
  Weapon.insertMany = async (arr) => {
    const docs = arr.map((w) => makeDoc(mockDb.weapons, w));
    mockDb.weapons.push(...docs);
    return docs;
  };
  Weapon.find = (q = {}) => makeQuery(mockDb.weapons.filter((d) => matchesQuery(d, q)));
  Weapon.findOne = (q = {}) => makeQuery(mockDb.weapons.filter((d) => matchesQuery(d, q)), true);
  Weapon.findById = (id) =>
    makeQuery(
      mockDb.weapons.filter((d) => d._id.toString() === id.toString()),
      true
    );

  User.findOne = (q = {}) => makeQuery(mockDb.users.filter((d) => matchesQuery(d, q)), true);
  User.findById = (id) =>
    makeQuery(
      mockDb.users.filter((d) => d._id.toString() === id.toString()),
      true
    );
  User.find = (q = {}) => makeQuery(mockDb.users.filter((d) => matchesQuery(d, q)));
  User.create = async (data) => {
    const doc = makeDoc(mockDb.users, {
      level: 1,
      xp: 0,
      gold: 50,
      streak: 0,
      lastCompletedDate: null,
      unlockedWeaponIds: [],
      achievements: [],
      ...data,
    });
    mockDb.users.push(doc);
    return doc;
  };
  User.findByIdAndUpdate = async (id, update) => {
    const doc = mockDb.users.find((u) => u._id.toString() === id.toString());
    if (!doc) return null;
    if (update?.$set) Object.assign(doc, update.$set);
    return doc;
  };

  Quest.find = (q = {}) => makeQuery(mockDb.quests.filter((d) => matchesQuery(d, q)));
  Quest.findOne = (q = {}) => makeQuery(mockDb.quests.filter((d) => matchesQuery(d, q)), true);
  Quest.countDocuments = async (q = {}) =>
    mockDb.quests.filter((d) => matchesQuery(d, q)).length;
  Quest.create = async (data) => {
    const doc = makeDoc(mockDb.quests, {
      isCompleted: false,
      completedAt: null,
      ...data,
    });
    mockDb.quests.push(doc);
    return doc;
  };
  Quest.insertMany = async (arr) => {
    const docs = arr.map((item) =>
      makeDoc(mockDb.quests, { isCompleted: false, completedAt: null, ...item })
    );
    mockDb.quests.push(...docs);
    return docs;
  };
  Quest.updateMany = async (q = {}, update = {}) => {
    for (const d of mockDb.quests) {
      if (matchesQuery(d, q) && update.$set) Object.assign(d, update.$set);
    }
  };
  Quest.findOneAndUpdate = async (q = {}, update = {}) => {
    const doc = mockDb.quests.find((d) => matchesQuery(d, q));
    if (!doc) return null;
    if (update.$set) Object.assign(doc, update.$set);
    return doc;
  };
  Quest.findOneAndDelete = async (q = {}) => {
    const idx = mockDb.quests.findIndex((d) => matchesQuery(d, q));
    if (idx === -1) return null;
    const [removed] = mockDb.quests.splice(idx, 1);
    return removed;
  };

  StudyLog.create = async (data) => {
    const doc = makeDoc(mockDb.studyLogs, data);
    mockDb.studyLogs.push(doc);
    return doc;
  };
  StudyLog.find = (q = {}) => makeQuery(mockDb.studyLogs.filter((d) => matchesQuery(d, q)));
  StudyLog.countDocuments = async (q = {}) =>
    mockDb.studyLogs.filter((d) => matchesQuery(d, q)).length;
  StudyLog.aggregate = async (pipeline) => {
    const match = pipeline[0]?.$match || {};
    const filtered = mockDb.studyLogs.filter((d) => matchesQuery(d, match));
    const map = new Map();
    for (const row of filtered) {
      const cur = map.get(row.dateKey) || { _id: row.dateKey, xpGained: 0, minutes: 0 };
      cur.xpGained += row.xpGained;
      cur.minutes += row.minutes;
      map.set(row.dateKey, cur);
    }
    return Array.from(map.values());
  };
}

async function req(
  path,
  { method = "GET", token = null, body = null, origin = "https://kazequest.vercel.app" } = {}
) {
  const headers = {};
  if (origin) headers.Origin = origin;
  if (body !== null) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let data = null;
  try {
    data = JSON.parse(text);
  } catch {
    data = text;
  }
  return { status: res.status, headers: res.headers, data };
}

async function setup() {
  if (usingMockStore) {
    installMongooseStubs();
    await Weapon.insertMany(DEFAULT_WEAPONS);
  } else {
    await mongoose.connect(process.env.MONGODB_URI);
    await ensureWeaponsSeeded();
  }

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
}

async function teardown() {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (!usingMockStore) {
    await mongoose.disconnect();
  }
}

async function runTests() {
  await setup();
  console.log(
    usingMockStore
      ? "Running Express API verification with in-memory Mongoose store (MONGODB_URI not set)..."
      : "Running Express API verification against MongoDB Atlas..."
  );

  try {
    // 1. Health & Vercel CORS
    const health = await req("/api/health");
    assert.equal(health.status, 200);
    assert.equal(health.data.database, "connected");
    assert.equal(
      health.headers.get("access-control-allow-origin"),
      "https://kazequest.vercel.app"
    );
    console.log("PASS 1: GET /api/health & Vercel CORS verified");

    // 2. Unauthenticated rejection
    const unauth = await req("/api/quests");
    assert.equal(unauth.status, 401);
    console.log("PASS 2: JWT guard rejects unauthenticated requests (401)");

    // 3. Register + bcrypt password hashing + JWT + starter weapon & quests
    const uniq = crypto.randomBytes(3).toString("hex");
    const email = `hunter_${uniq}@test.gg`;
    const reg = await req("/api/auth/register", {
      method: "POST",
      body: {
        username: `Hunter_${uniq}`,
        email,
        password: "StrongPassword123!",
        hunterClass: "Arcane Scholar",
      },
    });
    assert.equal(reg.status, 201);
    assert.ok(reg.data.token);
    assert.equal(reg.data.user.passwordHash, undefined);
    assert.equal(reg.data.user.equippedWeapon?.name, "Wooden Bokken");

    const dbUser = await User.findOne({ email });
    assert.ok(dbUser.passwordHash.startsWith("$2"), "Password hashed with bcrypt");
    console.log("PASS 3: POST /api/auth/register + bcrypt + JWT verified");

    // 4. Login (wrong password -> 401, right password -> 200)
    const badLogin = await req("/api/auth/login", {
      method: "POST",
      body: { email, password: "WrongPassword!" },
    });
    assert.equal(badLogin.status, 401);

    const goodLogin = await req("/api/auth/login", {
      method: "POST",
      body: { email, password: "StrongPassword123!" },
    });
    assert.equal(goodLogin.status, 200);
    const token = goodLogin.data.token;
    console.log("PASS 4: POST /api/auth/login verified");

    // 5. Auth /me & User profile GET/PATCH
    const me = await req("/api/auth/me", { token });
    assert.equal(me.status, 200);
    const prof = await req("/api/users/profile", { token });
    assert.equal(prof.status, 200);
    const updProf = await req("/api/users/profile", {
      method: "PATCH",
      token,
      body: { hunterClass: "Cyber Samurai" },
    });
    assert.equal(updProf.status, 200);
    assert.equal(updProf.data.user.hunterClass, "Cyber Samurai");
    console.log("PASS 5: GET /api/auth/me & GET/PATCH /api/users/profile verified");

    // 6. Quests CRUD + AI Generator
    const gen = await req("/api/quests/generate", {
      method: "POST",
      token,
      body: { syllabus: "DBMS: Normalization, Indexing, Transactions" },
    });
    assert.equal(gen.status, 200);
    assert.equal(gen.data.quests.length, 4);

    const createQ = await req("/api/quests", {
      method: "POST",
      token,
      body: {
        title: "Conquer MongoDB Aggregation Lab",
        subject: "Databases",
        rank: "S",
        isDaily: false,
      },
    });
    assert.equal(createQ.status, 201);
    const qId = createQ.data.quest.id;

    const listQ = await req("/api/quests", { token });
    assert.equal(listQ.status, 200);
    assert.ok(listQ.data.quests.some((q) => q.id === qId));

    const patchQ = await req(`/api/quests/${qId}`, {
      method: "PATCH",
      token,
      body: { title: "Master MongoDB Aggregation Pipeline" },
    });
    assert.equal(patchQ.status, 200);
    console.log("PASS 6: Quests CRUD & POST /api/quests/generate verified");

    // 7. Complete Quest -> XP, Level-up (Lv1 -> Lv3), Gold, Streak, Achievements, anti-exploit
    const comp1 = await req(`/api/quests/${qId}/complete`, { method: "POST", token });
    assert.equal(comp1.status, 200);
    assert.equal(comp1.data.leveledUp, true);
    assert.equal(comp1.data.newLevel, 3);
    assert.equal(comp1.data.user.effectiveStreak, 1);
    assert.ok(comp1.data.newlyUnlockedWeapons.length >= 2);
    assert.ok(comp1.data.newlyUnlockedAchievements.some((a) => a.key === "FIRST_QUEST"));

    const comp2 = await req(`/api/quests/${qId}/complete`, { method: "POST", token });
    assert.equal(comp2.status, 400);
    console.log("PASS 7: Quest completion, level-up, streak, achievements & anti-exploit verified");

    // 8. Study Sessions, Analytics & Leaderboard
    const study = await req("/api/study-sessions/complete", {
      method: "POST",
      token,
      body: { minutes: 25 },
    });
    assert.equal(study.status, 200);
    assert.equal(study.data.reward.xpGained, 40);

    const sessions = await req("/api/study-sessions", { token });
    assert.equal(sessions.status, 200);
    assert.ok(sessions.data.sessions.length >= 2);

    const analytics = await req("/api/analytics", { token });
    assert.equal(analytics.status, 200);
    assert.equal(analytics.data.weeklyStats.length, 7);

    const lb = await req("/api/leaderboard", { token });
    assert.equal(lb.status, 200);
    assert.ok(lb.data.leaderboard.some((h) => h.isCurrentUser));
    console.log("PASS 8: Study sessions, analytics & leaderboard verified");

    // 9. Armory Get/Buy/Equip & Achievements
    const armory = await req("/api/armory", { token });
    assert.equal(armory.status, 200);
    const odachi = armory.data.weapons.find((w) => w.name === "Crimson Oni Odachi");
    assert.equal(odachi.isUnlocked, false);

    const buy = await req("/api/armory/buy", {
      method: "POST",
      token,
      body: { weaponId: odachi.id },
    });
    assert.equal(buy.status, 200);

    const equip = await req("/api/armory/equip", {
      method: "POST",
      token,
      body: { weaponId: odachi.id },
    });
    assert.equal(equip.status, 200);
    assert.equal(equip.data.user.equippedWeapon.name, "Crimson Oni Odachi");

    const achv = await req("/api/users/achievements", { token });
    assert.equal(achv.status, 200);
    assert.ok(achv.data.achievements.some((a) => a.key === "FIRST_QUEST" && a.isUnlocked));
    console.log("PASS 9: Armory buy/equip & Achievements verified");

    // 10. Delete quest
    const del = await req(`/api/quests/${qId}`, { method: "DELETE", token });
    assert.equal(del.status, 200);
    console.log("PASS 10: DELETE /api/quests/:id verified");

    console.log("\nALL 10 EXPRESS API TESTS PASSED!");
  } finally {
    await teardown();
  }
}

runTests().catch((err) => {
  console.error("API TEST FAILED:", err);
  process.exit(1);
});
