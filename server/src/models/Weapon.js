import mongoose from "mongoose";

const weaponSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    rarity: {
      type: String,
      enum: ["Common", "Rare", "Epic", "Legendary", "Mythic"],
      required: true,
    },
    unlockLevel: { type: Number, default: 1, min: 1 },
    goldCost: { type: Number, default: 0, min: 0 },
    iconName: { type: String, required: true },
    statBonus: { type: String, required: true },
    xpBonusPct: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

weaponSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Weapon = mongoose.models.Weapon || mongoose.model("Weapon", weaponSchema);
