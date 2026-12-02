import { User } from "../models/User.js";
import { Weapon } from "../models/Weapon.js";
import { ensureWeaponsSeeded, formatSafeUser } from "../utils/progression.js";

export async function getArmory(req, res, next) {
  try {
    await ensureWeaponsSeeded();
    const [weapons, user] = await Promise.all([
      Weapon.find().sort({ unlockLevel: 1, goldCost: 1 }),
      User.findById(req.userId),
    ]);

    if (!user) {
      return res.status(404).json({ error: "Hunter not found." });
    }

    const unlockedSet = new Set((user.unlockedWeaponIds || []).map((id) => id.toString()));
    let synced = false;

    const formatted = weapons.map((w) => {
      const id = w._id.toString();
      let isUnlocked = unlockedSet.has(id);
      if (!isUnlocked && w.unlockLevel <= user.level) {
        user.unlockedWeaponIds.push(w._id);
        unlockedSet.add(id);
        isUnlocked = true;
        synced = true;
      }

      return {
        ...w.toJSON(),
        isUnlocked,
        isEquipped: user.equippedWeaponId?.toString() === id,
      };
    });

    if (synced) {
      await user.save();
    }

    res.json({ weapons: formatted });
  } catch (err) {
    next(err);
  }
}

export async function buyWeapon(req, res, next) {
  try {
    const weaponId = String(req.body.weaponId || "");
    if (!weaponId) {
      return res.status(400).json({ error: "Weapon ID is required." });
    }

    const [weapon, user] = await Promise.all([
      Weapon.findById(weaponId),
      User.findById(req.userId),
    ]);

    if (!weapon) {
      return res.status(404).json({ error: "Weapon not found." });
    }
    if (!user) {
      return res.status(404).json({ error: "Hunter not found." });
    }

    const alreadyOwned = (user.unlockedWeaponIds || []).some(
      (id) => id.toString() === weapon._id.toString()
    );
    if (alreadyOwned || weapon.unlockLevel <= user.level) {
      return res
        .status(400)
        .json({ error: "You already own this weapon in your Armory." });
    }

    if (user.gold < weapon.goldCost) {
      return res.status(400).json({
        error: `Insufficient Gold. Need ${weapon.goldCost} Gold (you have ${user.gold}).`,
      });
    }

    user.gold -= weapon.goldCost;
    user.unlockedWeaponIds.push(weapon._id);
    await user.save();

    const safeUser = await formatSafeUser(req.userId);
    res.json({ user: safeUser, unlockedWeapon: weapon.toJSON() });
  } catch (err) {
    next(err);
  }
}

export async function equipWeapon(req, res, next) {
  try {
    const weaponId = String(req.body.weaponId || "");
    if (!weaponId) {
      return res.status(400).json({ error: "Weapon ID is required." });
    }

    const [weapon, user] = await Promise.all([
      Weapon.findById(weaponId),
      User.findById(req.userId),
    ]);

    if (!weapon) {
      return res.status(404).json({ error: "Weapon not found." });
    }
    if (!user) {
      return res.status(404).json({ error: "Hunter not found." });
    }

    const isUnlocked = (user.unlockedWeaponIds || []).some(
      (id) => id.toString() === weapon._id.toString()
    );

    if (!isUnlocked) {
      if (weapon.unlockLevel <= user.level) {
        user.unlockedWeaponIds.push(weapon._id);
      } else {
        return res
          .status(403)
          .json({ error: "Unlock or purchase this weapon before equipping it." });
      }
    }

    user.equippedWeaponId = weapon._id;
    await user.save();

    const safeUser = await formatSafeUser(req.userId);
    res.json({ user: safeUser, equippedWeapon: weapon.toJSON() });
  } catch (err) {
    next(err);
  }
}
