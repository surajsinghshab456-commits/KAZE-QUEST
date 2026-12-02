import mongoose from "mongoose";

const questSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 140,
    },
    subject: {
      type: String,
      default: "General",
      trim: true,
      maxlength: 50,
    },
    rank: {
      type: String,
      enum: ["E", "C", "A", "S"],
      default: "E",
    },
    xpReward: { type: Number, default: 25, min: 1 },
    goldReward: { type: Number, default: 10, min: 0 },
    isCompleted: { type: Boolean, default: false },
    isDaily: { type: Boolean, default: true },
    completedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

questSchema.index({ userId: 1, createdAt: -1 });

questSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    ret.userId = ret.userId?.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const Quest = mongoose.models.Quest || mongoose.model("Quest", questSchema);
