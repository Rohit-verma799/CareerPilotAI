import mongoose from "mongoose";

const interviewQuestionSchema = new mongoose.Schema(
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
    difficulty: {
      type: String,
      default: "mixed",
    },
    questions: [
      {
        question: String,
        category: String,
        difficulty: String,
        tip: String,
        sample_answer_points: [String],
      },
    ],
  },
  { timestamps: true }
);

const InterviewQuestion = mongoose.model(
  "InterviewQuestion",
  interviewQuestionSchema
);
export default InterviewQuestion;
