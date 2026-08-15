import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
    },
    role: {
      type: String,
      enum: ["user", "User", "admin", "Admin"],
      default: "user",
    },
    picture: {
      type: String,
      default: "",
    },
    googleId: {
      type: String,
    },
    authProvider: {
      type: String,
      default: "local",
    },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;