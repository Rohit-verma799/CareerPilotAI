import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";

import dbConnect from "./config/db.js";
import authRoute from "./routes/auth.route.js";
import resumeRoute from "./routes/resume.route.js";
import toolRoute from "./routes/tool.route.js";
import { seedDatabase } from "./utils/seed.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Connect to MongoDB & Seed
dbConnect().then(() => {
  seedDatabase();
});

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Static upload folder
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// Mount Routes
app.use("/api/auth", authRoute);
app.use("/api", resumeRoute);
app.use("/api", toolRoute);

app.get("/health", (req, res) => {
  res.status(200).json({
    msg: "CareerPilot AI Express API is running",
    success: true,
  });
});

app.listen(PORT, () => {
  console.log(`Server Started at port ${PORT}`);
});