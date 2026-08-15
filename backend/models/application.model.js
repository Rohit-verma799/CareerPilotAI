import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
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
    jobTitle: {
      type: String,
      required: true,
    },
    companyName: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      default: "Remote",
    },
    status: {
      type: String,
      enum: ["Saved", "Applied", "Interviewing", "Offer", "Rejected"],
      default: "Saved",
    },
    applyLink: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Application = mongoose.model("Application", applicationSchema);
export default Application;
