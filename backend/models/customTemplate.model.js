import mongoose from "mongoose";

const customTemplateSchema = new mongoose.Schema(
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
    name: {
      type: String,
      required: true,
    },
    sections: [
      {
        title: String,
        content: String,
      },
    ],
  },
  { timestamps: true }
);

const CustomTemplate = mongoose.model("CustomTemplate", customTemplateSchema);
export default CustomTemplate;
