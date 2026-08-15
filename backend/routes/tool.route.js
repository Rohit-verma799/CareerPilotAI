import express from "express";
import {
  generateCoverLetterHandler,
  getCoverLettersHandler,
  deleteCoverLetterHandler,
  generateInterviewQuestionsHandler,
  getInterviewQuestionsHandler,
  deleteInterviewQuestionHandler,
  evaluateAnswerHandler,
  generateOutreachHandler,
  getTemplatesHandler,
  getTemplateByIdHandler,
  createCustomTemplateHandler,
  listCustomTemplatesHandler,
  getCustomTemplateByIdHandler,
  updateCustomTemplateHandler,
  deleteCustomTemplateHandler,
  getJobsHandler,
  recommendJobsHandler,
  createApplicationHandler,
  getApplicationsHandler,
  updateApplicationStatusHandler,
  deleteApplicationHandler,
  generateOATestHandler,
  submitOATestHandler,
  getOATestHistoryHandler,
} from "../Controllers/tool.controller.js";
import { protectRoute } from "../utils/auth.helper.js";

const router = express.Router();

// Cover Letter
router.post("/generate-cover-letter", protectRoute, generateCoverLetterHandler);
router.get("/cover-letters", protectRoute, getCoverLettersHandler);
router.delete("/cover-letters/:id", protectRoute, deleteCoverLetterHandler);

// Interview Prep
router.post("/generate-questions", protectRoute, generateInterviewQuestionsHandler);
router.get("/interview-questions", protectRoute, getInterviewQuestionsHandler);
router.delete("/interview-questions/:id", protectRoute, deleteInterviewQuestionHandler);
router.post("/evaluate-answer", protectRoute, evaluateAnswerHandler);

// Outreach
router.post("/generate-outreach", protectRoute, generateOutreachHandler);

// Templates
router.get("/templates", getTemplatesHandler);
router.get("/templates/:id", getTemplateByIdHandler);
router.post("/custom-templates", protectRoute, createCustomTemplateHandler);
router.get("/custom-templates", protectRoute, listCustomTemplatesHandler);
router.get("/custom-templates/:id", protectRoute, getCustomTemplateByIdHandler);
router.put("/custom-templates/:id", protectRoute, updateCustomTemplateHandler);
router.delete("/custom-templates/:id", protectRoute, deleteCustomTemplateHandler);

// Jobs & Matching
router.get("/jobs", getJobsHandler);
router.post("/recommend-jobs", protectRoute, recommendJobsHandler);

// Application Tracker
router.post("/applications", protectRoute, createApplicationHandler);
router.get("/applications", protectRoute, getApplicationsHandler);
router.put("/applications/:id", protectRoute, updateApplicationStatusHandler);
router.delete("/applications/:id", protectRoute, deleteApplicationHandler);

// OA Mock Test
router.post("/generate-oa-test", protectRoute, generateOATestHandler);
router.post("/submit-oa-test", protectRoute, submitOATestHandler);
router.get("/oa-tests", protectRoute, getOATestHistoryHandler);

export default router;
