import mongoose from "mongoose";

const oaTestSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    domain: { type: String, required: true },
    level: { type: String, default: "Mid-Level" },
    durationMinutes: { type: Number, default: 15 },
    score: { type: Number, default: 0 },
    percentage: { type: Number, default: 0 },
    grade: { type: String, default: "Pass" },
    questions: { type: Array, default: [] },
    userAnswers: { type: Object, default: {} },
    results: { type: Object, default: {} },
  },
  { timestamps: true }
);

const OATest = mongoose.model("OATest", oaTestSchema);
export default OATest;
