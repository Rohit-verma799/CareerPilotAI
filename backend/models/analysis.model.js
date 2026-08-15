import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    resumeId: {
      type: String,
      required: true,
    },
    resumeFilename: {
      type: String,
      required: true,
    },
    resumeText: {
      type: String,
      default: "",
    },
    jobDescription: {
      type: String,
      required: true,
    },
    atsScore: {
      type: Number,
      default: 0,
    },
    matchingSkills: [String],
    missingSkills: [String],
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    finalVerdict: {
      type: String,
      default: "",
    },
    keywordAnalysis: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

const Analysis = mongoose.model("Analysis", analysisSchema);
export default Analysis;
