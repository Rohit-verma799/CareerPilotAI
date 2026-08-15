import Resume from "../models/resume.model.js";
import Analysis from "../models/analysis.model.js";
import { extractText } from "../utils/textExtractor.js";
import { analyzeResumeWithAI, improveResumeWithAI } from "../utils/ai.helper.js";
import { generateAnalysisPDFBuffer } from "../utils/pdf.helper.js";
import { v4 as uuidv4 } from "uuid";
import path from "path";
import fs from "fs";

const UPLOAD_DIR = path.join(process.cwd(), "uploads");
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

export const uploadResumeHandler = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "No file provided" });
    }

    const fileBuffer = req.file.buffer;
    const filename = req.file.originalname;
    const mimeType = req.file.mimetype;

    const extractedText = await extractText(fileBuffer, mimeType, filename);
    if (!extractedText || !extractedText.trim()) {
      return res.status(400).json({
        success: false,
        message: "Could not extract text from the file. Please try another file.",
      });
    }

    const fileId = uuidv4();
    const ext = filename.split(".").pop().toLowerCase();
    const storedFilename = `${fileId}.${ext}`;
    const filePath = path.join(UPLOAD_DIR, storedFilename);

    fs.writeFileSync(filePath, fileBuffer);

    const newResume = await Resume.create({
      id: fileId,
      userId: req.user._id,
      filename,
      storedFilename,
      text: extractedText,
    });

    return res.status(200).json({
      success: true,
      id: fileId,
      filename,
      text_preview: extractedText.slice(0, 500),
      text_length: extractedText.length,
    });
  } catch (error) {
    console.error("Upload Resume Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const analyzeResumeHandler = async (req, res) => {
  try {
    const { resume_id, resumeId, job_description, jobDescription } = req.body;
    const targetResumeId = resume_id || resumeId;
    const targetJobDesc = (job_description || jobDescription || "").trim();

    if (!targetResumeId || !targetJobDesc) {
      return res.status(400).json({
        success: false,
        message: "resume_id and job_description are required",
      });
    }

    const resume = await Resume.findOne({ id: targetResumeId, userId: req.user._id });
    if (!resume) {
      return res.status(404).json({ success: false, message: "Resume not found" });
    }

    // Call AI analysis
    const analysisResult = await analyzeResumeWithAI(resume.text, targetJobDesc);

    const analysisId = uuidv4();
    const analysisDoc = await Analysis.create({
      id: analysisId,
      userId: req.user._id,
      resumeId: targetResumeId,
      resumeFilename: resume.filename,
      resumeText: resume.text,
      jobDescription: targetJobDesc,
      atsScore: analysisResult.ats_score || analysisResult.atsScore || 0,
      matchingSkills: analysisResult.matching_skills || analysisResult.matchingSkills || [],
      missingSkills: analysisResult.missing_skills || analysisResult.missingSkills || [],
      strengths: analysisResult.strengths || [],
      weaknesses: analysisResult.weaknesses || [],
      suggestions: analysisResult.suggestions || [],
      finalVerdict: analysisResult.final_verdict || analysisResult.finalVerdict || "",
      keywordAnalysis: analysisResult.keyword_analysis || analysisResult.keywordAnalysis || {},
    });

    return res.status(200).json({
      success: true,
      id: analysisId,
      ats_score: analysisDoc.atsScore,
      matching_skills: analysisDoc.matchingSkills,
      missing_skills: analysisDoc.missingSkills,
      strengths: analysisDoc.strengths,
      weaknesses: analysisDoc.weaknesses,
      suggestions: analysisDoc.suggestions,
      final_verdict: analysisDoc.finalVerdict,
      keyword_analysis: analysisDoc.keywordAnalysis,
      resume_filename: analysisDoc.resumeFilename,
      created_at: analysisDoc.createdAt,
    });
  } catch (error) {
    console.error("ATS Analysis Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getHistoryHandler = async (req, res) => {
  try {
    const analyses = await Analysis.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100);

    const formatted = analyses.map((a) => ({
      id: a.id,
      user_id: a.userId.toString(),
      resume_id: a.resumeId,
      resume_filename: a.resumeFilename,
      job_description: a.jobDescription,
      ats_score: a.atsScore,
      matching_skills: a.matchingSkills,
      missing_skills: a.missingSkills,
      strengths: a.strengths,
      weaknesses: a.weaknesses,
      suggestions: a.suggestions,
      final_verdict: a.finalVerdict,
      keyword_analysis: a.keywordAnalysis,
      created_at: a.createdAt,
    }));

    return res.status(200).json(formatted);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getAnalysisDetailHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const analysis = await Analysis.findOne({ id, userId: req.user._id });
    if (!analysis) {
      return res.status(404).json({ success: false, message: "Analysis not found" });
    }

    return res.status(200).json({
      id: analysis.id,
      user_id: analysis.userId.toString(),
      resume_id: analysis.resumeId,
      resume_filename: analysis.resumeFilename,
      resume_text: analysis.resumeText,
      job_description: analysis.jobDescription,
      ats_score: analysis.atsScore,
      matching_skills: analysis.matchingSkills,
      missing_skills: analysis.missingSkills,
      strengths: analysis.strengths,
      weaknesses: analysis.weaknesses,
      suggestions: analysis.suggestions,
      final_verdict: analysis.finalVerdict,
      keyword_analysis: analysis.keywordAnalysis,
      created_at: analysis.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteAnalysisHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Analysis.deleteOne({ id, userId: req.user._id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Analysis not found" });
    }
    return res.status(200).json({ success: true, message: "Analysis deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const improveResumeHandler = async (req, res) => {
  try {
    const { analysis_id, analysisId } = req.body;
    const targetAnalysisId = analysis_id || analysisId;

    if (!targetAnalysisId) {
      return res.status(400).json({ success: false, message: "analysis_id is required" });
    }

    const analysis = await Analysis.findOne({ id: targetAnalysisId, userId: req.user._id });
    if (!analysis) {
      return res.status(404).json({ success: false, message: "Analysis not found" });
    }

    const improved = await improveResumeWithAI(
      analysis.resumeText,
      analysis.jobDescription,
      analysis
    );

    return res.status(200).json({
      success: true,
      improved_resume: improved,
      improvedResume: improved,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const downloadPDFHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const analysis = await Analysis.findOne({ id, userId: req.user._id });
    if (!analysis) {
      return res.status(404).json({ success: false, message: "Analysis not found" });
    }

    const pdfBuffer = await generateAnalysisPDFBuffer(analysis);
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="resume-analysis-${analysis.atsScore}.pdf"`
    );
    return res.send(pdfBuffer);
  } catch (error) {
    console.error("Download PDF error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const compareAnalysesHandler = async (req, res) => {
  try {
    const { analysis_ids, analysisIds } = req.body;
    const targetIds = analysis_ids || analysisIds || [];

    if (targetIds.length < 2) {
      return res.status(400).json({
        success: false,
        message: "At least 2 analyses are required for comparison",
      });
    }

    const analyses = await Analysis.find({
      id: { $in: targetIds },
      userId: req.user._id,
    });

    if (analyses.length < 2) {
      return res.status(404).json({ success: false, message: "Not enough analyses found" });
    }

    const formattedList = analyses.map((a) => ({
      id: a.id,
      resume_filename: a.resumeFilename,
      ats_score: a.atsScore,
      matching_skills: a.matchingSkills,
      missing_skills: a.missingSkills,
      strengths: a.strengths,
      weaknesses: a.weaknesses,
      created_at: a.createdAt,
    }));

    const allMatching = new Set();
    const allMissing = new Set();
    formattedList.forEach((a) => {
      a.matching_skills.forEach((s) => allMatching.add(s));
      a.missing_skills.forEach((s) => allMissing.add(s));
    });

    let commonMatching = new Set(formattedList[0].matching_skills);
    let commonMissing = new Set(formattedList[0].missing_skills);
    for (let i = 1; i < formattedList.length; i++) {
      commonMatching = new Set(
        [...commonMatching].filter((s) => formattedList[i].matching_skills.includes(s))
      );
      commonMissing = new Set(
        [...commonMissing].filter((s) => formattedList[i].missing_skills.includes(s))
      );
    }

    const scores = formattedList.map((a) => a.ats_score);
    const minScore = Math.min(...scores);
    const maxScore = Math.max(...scores);
    const avgScore = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);

    return res.status(200).json({
      analyses: formattedList,
      comparison: {
        score_range: { min: minScore, max: maxScore, avg: avgScore },
        common_matching_skills: Array.from(commonMatching),
        common_missing_skills: Array.from(commonMissing),
        all_matching_skills: Array.from(allMatching),
        all_missing_skills: Array.from(allMissing),
        total_compared: formattedList.length,
      },
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const compareTextHandler = async (req, res) => {
  try {
    const { analysis_ids, analysisIds } = req.body;
    const targetIds = analysis_ids || analysisIds || [];

    if (targetIds.length !== 2) {
      return res.status(400).json({
        success: false,
        message: "Exactly 2 analyses are required for text comparison",
      });
    }

    const analyses = await Analysis.find({
      id: { $in: targetIds },
      userId: req.user._id,
    });

    if (analyses.length !== 2) {
      return res.status(404).json({ success: false, message: "Not enough analyses found" });
    }

    const first = analyses[0].id === targetIds[0] ? analyses[0] : analyses[1];
    const second = first.id === analyses[0].id ? analyses[1] : analyses[0];

    const formatAnalysis = (a) => ({
      id: a.id,
      resume_filename: a.resumeFilename,
      resume_text: a.resumeText,
      job_description: a.jobDescription,
      ats_score: a.atsScore,
      matching_skills: a.matchingSkills,
      missing_skills: a.missingSkills,
      strengths: a.strengths,
      weaknesses: a.weaknesses,
      keyword_analysis: a.keywordAnalysis,
      created_at: a.createdAt,
    });

    return res.status(200).json({
      left: formatAnalysis(first),
      right: formatAnalysis(second),
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
