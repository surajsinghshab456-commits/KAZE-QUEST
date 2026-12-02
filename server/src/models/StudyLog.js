import mongoose from "mongoose";

const studyLogSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    dateKey: {
      type: String,
      required: true,
    },
    xpGained: { type: Number, default: 0, min: 0 },
    minutes: { type: Number, default: 0, min: 0 },
    source: {
      type: String,
      enum: ["QUEST", "FOCUS"],
      default: "QUEST",
    },
  },
  { timestamps: true }
);

studyLogSchema.index({ userId: 1, dateKey: 1 });

studyLogSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    ret.userId = ret.userId?.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export const StudyLog =
  mongoose.models.StudyLog || mongoose.model("StudyLog", studyLogSchema);
