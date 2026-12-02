import mongoose from "mongoose";

const achievementEntrySchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    unlockedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minlength: 3,
      maxlength: 24,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    hunterClass: {
      type: String,
      enum: ["Shadow Assassin", "Arcane Scholar", "Cyber Samurai"],
      default: "Shadow Assassin",
    },
    level: { type: Number, default: 1, min: 1 },
    xp: { type: Number, default: 0, min: 0 },
    gold: { type: Number, default: 50, min: 0 },
    streak: { type: Number, default: 0, min: 0 },
    lastCompletedDate: { type: Date, default: null },
    equippedWeaponId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Weapon",
      default: null,
    },
    unlockedWeaponIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Weapon",
      },
    ],
    achievements: [achievementEntrySchema],
  },
  { timestamps: true }
);

userSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    delete ret.passwordHash;
    return ret;
  },
});

export const User = mongoose.models.User || mongoose.model("User", userSchema);
