import mongoose from "mongoose";

const jobSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    company: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    skills: [String],
    experience: {
      type: String,
      default: "Any",
    },
    description: {
      type: String,
      default: "",
    },
    applyLink: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Job = mongoose.model("Job", jobSchema);
export default Job;
