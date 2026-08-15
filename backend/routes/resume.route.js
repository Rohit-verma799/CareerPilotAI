import express from "express";
import multer from "multer";
import {
  uploadResumeHandler,
  analyzeResumeHandler,
  getHistoryHandler,
  getAnalysisDetailHandler,
  deleteAnalysisHandler,
  improveResumeHandler,
  downloadPDFHandler,
  compareAnalysesHandler,
  compareTextHandler,
} from "../Controllers/resume.controller.js";
import { protectRoute } from "../utils/auth.helper.js";

const upload = multer({ storage: multer.memoryStorage() });
const router = express.Router();

router.post("/upload-resume", protectRoute, upload.single("file"), uploadResumeHandler);
router.post("/analyze", protectRoute, analyzeResumeHandler);
router.get("/history", protectRoute, getHistoryHandler);
router.get("/analysis/:id", protectRoute, getAnalysisDetailHandler);
router.delete("/analysis/:id", protectRoute, deleteAnalysisHandler);
router.post("/improve-resume", protectRoute, improveResumeHandler);
router.get("/analysis/:id/pdf", protectRoute, downloadPDFHandler);
router.post("/compare", protectRoute, compareAnalysesHandler);
router.post("/compare-text", protectRoute, compareTextHandler);

export default router;
