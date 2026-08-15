import mongoose from "mongoose";

const coverLetterSchema = new mongoose.Schema(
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
    jobDescription: {
      type: String,
      required: true,
    },
    companyName: {
      type: String,
      default: "",
    },
    tone: {
      type: String,
      default: "professional",
    },
    coverLetter: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

const CoverLetter = mongoose.model("CoverLetter", coverLetterSchema);
export default CoverLetter;
