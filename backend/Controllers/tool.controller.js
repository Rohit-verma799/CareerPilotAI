import CoverLetter from "../models/coverLetter.model.js";
import InterviewQuestion from "../models/interviewQuestion.model.js";
import CustomTemplate from "../models/customTemplate.model.js";
import Job from "../models/job.model.js";
import Application from "../models/application.model.js";
import Analysis from "../models/analysis.model.js";
import OATest from "../models/oaTest.model.js";
import {
  generateCoverLetterAI,
  generateInterviewQuestionsAI,
  evaluateAnswerAI,
  generateOutreachAI,
  generateOATestAI,
  evaluateOATestAI,
} from "../utils/ai.helper.js";
import { v4 as uuidv4 } from "uuid";

// Pre-defined Resume Templates
const RESUME_TEMPLATES = [
  {
    id: "tpl-professional",
    name: "Professional",
    category: "General",
    description: "Classic professional resume format suitable for most industries. Clean structure with clear sections for experience, education, and skills.",
    tags: ["corporate", "traditional", "experienced"],
    content: `[YOUR NAME]\n[City, State] | [Phone] | [Email] | [LinkedIn URL]\n\nPROFESSIONAL SUMMARY\nResults-driven professional with [X] years of experience in [industry/field]. Proven track record of [key achievement]. Skilled in [top 3 skills]. Seeking to leverage expertise in [target role/company].\n\nEXPERIENCE\n\n[Job Title] | [Company Name] | [City, State]\n[Start Date] - [End Date]\n- Led [project/initiative] resulting in [quantifiable result, e.g., 25% increase in revenue]\n- Managed a team of [X] professionals to deliver [outcome]\n- Implemented [process/tool] that improved [metric] by [percentage]\n- Collaborated with cross-functional teams to [achievement]\n\nEDUCATION\n\n[Degree] in [Field of Study]\n[University Name] | [Graduation Year]\n\nSKILLS\nTechnical: [Skill 1], [Skill 2], [Skill 3]\nLeadership: [Skill 1], [Skill 2]`,
  },
  {
    id: "tpl-tech",
    name: "Software Engineer",
    category: "Technology",
    description: "Optimized for software engineering roles. Highlights technical skills, projects, and contributions prominently.",
    tags: ["developer", "engineering", "technical", "programming"],
    content: `[YOUR NAME]\n[Email] | [Phone] | [GitHub URL] | [LinkedIn URL] | [Portfolio URL]\n\nSUMMARY\n[X]+ years experienced Software Engineer specializing in [primary tech stack]. Passionate about building scalable systems and writing clean, maintainable code.\n\nTECHNICAL SKILLS\nLanguages: Python, JavaScript/TypeScript, Java, Go, SQL\nFrameworks: React, Node.js, FastAPI, Express\nCloud & DevOps: AWS, Docker, Kubernetes, CI/CD\nDatabases: PostgreSQL, MongoDB, Redis\n\nEXPERIENCE\nSenior Software Engineer | [Company Name]\n[Start Date] - Present\n- Architected and built microservices handling [X]M+ requests/day\n- Reduced API response time by 60% through caching strategies\n\nPROJECTS\n[Project Name] | [Tech Stack]\n- [Brief description of what it does and impact]`,
  },
  {
    id: "tpl-creative",
    name: "Creative Designer",
    category: "Creative",
    description: "Designed for creative professionals - designers, writers, marketers. Emphasizes portfolio work and creative achievements.",
    tags: ["design", "art", "marketing", "portfolio"],
    content: `[YOUR NAME]\nCreative Professional\n[Email] | [Phone] | [Portfolio URL]\n\nABOUT\nAward-winning creative professional with [X] years of experience in design and visual storytelling.\n\nEXPERTISE\nDesign: Figma, Adobe Creative Suite (Photoshop, Illustrator, InDesign)\nDigital: HTML/CSS, Webflow, Framer\n\nSELECTED WORK\nSenior Designer | [Agency/Company Name]\n[Start Date] - Present\n- Redesigned brand identity for [Client], increasing brand recognition by [X]%\n- Created design system used across [X]+ products`,
  },
  {
    id: "tpl-academic",
    name: "Academic / Research",
    category: "Academic",
    description: "Structured for academic positions and research roles. Includes sections for publications, research, and teaching experience.",
    tags: ["research", "professor", "phd", "publications"],
    content: `[YOUR NAME], [Degree]\n[Department] | [University/Institution]\n[Email] | [Phone] | [ORCID]\n\nRESEARCH INTERESTS\n[Area 1], [Area 2], [Area 3]\n\nEDUCATION\nPh.D. in [Field] | [University Name] | [Year]\nDissertation: "[Title]"\n\nPUBLICATIONS\n1. [Author(s)]. "[Title]." [Journal Name], [Year].`,
  },
  {
    id: "tpl-marketing",
    name: "Marketing Manager",
    category: "Marketing",
    description: "Focused on marketing and business development roles. Highlights campaign results, metrics, and strategic thinking.",
    tags: ["business", "digital", "campaigns", "growth"],
    content: `[YOUR NAME]\nMarketing Professional\n[Email] | [Phone] | [LinkedIn URL]\n\nPROFESSIONAL SUMMARY\nData-driven marketing professional with [X]+ years of experience in digital marketing and growth.\n\nEXPERIENCE\nMarketing Director | [Company Name]\n[Start Date] - Present\n- Grew organic traffic by 200% YoY through SEO strategy\n- Managed $[X]M annual marketing budget across paid channels`,
  },
  {
    id: "tpl-entry-level",
    name: "Entry Level / Fresh Graduate",
    category: "General",
    description: "Perfect for recent graduates and career starters. Focuses on education, internships, projects, and transferable skills.",
    tags: ["student", "graduate", "internship", "beginner"],
    content: `[YOUR NAME]\n[City, State] | [Phone] | [Email] | [LinkedIn URL]\n\nOBJECTIVE\nMotivated [major/field] graduate from [University] seeking an entry-level position.\n\nEDUCATION\n[Degree] in [Major] | [University Name]\n- GPA: [X.X/4.0]\n- Relevant Coursework: [Course 1], [Course 2]`,
  },
];

// --- COVER LETTER ---
export const generateCoverLetterHandler = async (req, res) => {
  try {
    const { resume_text, resumeText, job_description, jobDescription, company_name, companyName, tone } = req.body;
    const targetJobDesc = job_description || jobDescription;
    const targetResumeText = resume_text || resumeText || "";
    const targetCompanyName = company_name || companyName || "";

    if (!targetJobDesc || !targetJobDesc.trim()) {
      return res.status(400).json({ success: false, message: "Job description is required" });
    }

    const coverLetterText = await generateCoverLetterAI(
      targetResumeText,
      targetJobDesc,
      targetCompanyName,
      tone || "professional"
    );

    const clId = uuidv4();
    const doc = await CoverLetter.create({
      id: clId,
      userId: req.user._id,
      jobDescription: targetJobDesc,
      companyName: targetCompanyName,
      tone: tone || "professional",
      coverLetter: coverLetterText,
    });

    return res.status(200).json({
      success: true,
      id: clId,
      cover_letter: coverLetterText,
      coverLetter: coverLetterText,
      created_at: doc.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCoverLettersHandler = async (req, res) => {
  try {
    const letters = await CoverLetter.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    return res.status(200).json(letters);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCoverLetterHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await CoverLetter.deleteOne({ id, userId: req.user._id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Cover letter not found" });
    }
    return res.status(200).json({ success: true, message: "Cover letter deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- INTERVIEW PREP & EVALUATOR ---
export const generateInterviewQuestionsHandler = async (req, res) => {
  try {
    const { job_description, jobDescription, resume_text, resumeText, difficulty, count } = req.body;
    const targetJobDesc = job_description || jobDescription;
    const targetResumeText = resume_text || resumeText || "";

    if (!targetJobDesc || !targetJobDesc.trim()) {
      return res.status(400).json({ success: false, message: "Job description is required" });
    }

    const aiResult = await generateInterviewQuestionsAI(
      targetJobDesc,
      targetResumeText,
      difficulty || "mixed",
      count || 10
    );

    const questionsList = Array.isArray(aiResult) ? aiResult : (aiResult?.questions || []);

    const qId = uuidv4();
    const doc = await InterviewQuestion.create({
      id: qId,
      userId: req.user._id,
      jobDescription: targetJobDesc,
      difficulty: difficulty || "mixed",
      questions: questionsList,
    });

    return res.status(200).json({
      success: true,
      id: qId,
      questions: doc.questions,
      created_at: doc.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getInterviewQuestionsHandler = async (req, res) => {
  try {
    const sessions = await InterviewQuestion.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(50);
    return res.status(200).json(sessions);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteInterviewQuestionHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await InterviewQuestion.deleteOne({ id, userId: req.user._id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Session not found" });
    }
    return res.status(200).json({ success: true, message: "Session deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const evaluateAnswerHandler = async (req, res) => {
  try {
    const { question, answer, job_description, jobDescription } = req.body;
    if (!question || !answer || !answer.trim()) {
      return res.status(400).json({ success: false, message: "Question and Answer are required" });
    }

    const evaluation = await evaluateAnswerAI(
      question,
      answer,
      job_description || jobDescription || ""
    );

    return res.status(200).json(evaluation);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const generateOutreachHandler = async (req, res) => {
  try {
    const { job_description, jobDescription, company_name, companyName, resume_text, resumeText } = req.body;
    const targetJobDesc = job_description || jobDescription;
    const targetCompany = company_name || companyName || "Company";

    if (!targetJobDesc || !targetJobDesc.trim()) {
      return res.status(400).json({ success: false, message: "Job description is required" });
    }

    const outreachMessage = await generateOutreachAI(
      targetJobDesc,
      targetCompany,
      resume_text || resumeText || ""
    );

    return res.status(200).json({
      success: true,
      outreach_message: outreachMessage,
      outreachMessage: outreachMessage,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- RESUME TEMPLATES ---
export const getTemplatesHandler = async (req, res) => {
  const list = RESUME_TEMPLATES.map((t) => ({
    id: t.id,
    name: t.name,
    category: t.category,
    description: t.description,
    tags: t.tags,
    preview: t.content.slice(0, 200) + "...",
  }));
  return res.status(200).json(list);
};

export const getTemplateByIdHandler = async (req, res) => {
  const { id } = req.params;
  const template = RESUME_TEMPLATES.find((t) => t.id === id);
  if (!template) {
    return res.status(404).json({ success: false, message: "Template not found" });
  }
  return res.status(200).json(template);
};

// --- CUSTOM TEMPLATES ---
export const createCustomTemplateHandler = async (req, res) => {
  try {
    const { name, sections } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: "Template name is required" });
    }

    const templateId = uuidv4();
    const doc = await CustomTemplate.create({
      id: templateId,
      userId: req.user._id,
      name: name.trim(),
      sections: sections || [],
    });

    return res.status(201).json({
      success: true,
      id: templateId,
      name: doc.name,
      sections: doc.sections,
      created_at: doc.createdAt,
      updated_at: doc.updatedAt,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const listCustomTemplatesHandler = async (req, res) => {
  try {
    const templates = await CustomTemplate.find({ userId: req.user._id })
      .sort({ updatedAt: -1 })
      .limit(50);
    return res.status(200).json(templates);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCustomTemplateByIdHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const tpl = await CustomTemplate.findOne({ id, userId: req.user._id });
    if (!tpl) {
      return res.status(404).json({ success: false, message: "Template not found" });
    }
    return res.status(200).json(tpl);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateCustomTemplateHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, sections } = req.body;

    const tpl = await CustomTemplate.findOneAndUpdate(
      { id, userId: req.user._id },
      { name: name ? name.trim() : undefined, sections },
      { new: true }
    );

    if (!tpl) {
      return res.status(404).json({ success: false, message: "Template not found" });
    }

    return res.status(200).json({ success: true, message: "Template updated", template: tpl });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteCustomTemplateHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await CustomTemplate.deleteOne({ id, userId: req.user._id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Template not found" });
    }
    return res.status(200).json({ success: true, message: "Template deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- JOBS & RECOMMENDATIONS ---
export const getJobsHandler = async (req, res) => {
  try {
    const { search, location, experience } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: "i" } },
        { skills: { $regex: search, $options: "i" } },
      ];
    }
    if (location && location !== "All") {
      query.location = { $regex: location, $options: "i" };
    }
    if (experience && experience !== "All") {
      query.experience = { $regex: experience, $options: "i" };
    }

    const jobs = await Job.find(query).limit(100);
    return res.status(200).json(jobs);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const recommendJobsHandler = async (req, res) => {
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

    const userSkillsList = [
      ...((analysis.keywordAnalysis && analysis.keywordAnalysis.matched_keywords) || []),
      ...(analysis.matchingSkills || []),
      ...(analysis.strengths || []),
    ];

    const userSkills = new Set(userSkillsList.map((s) => s.toLowerCase()));

    const jobs = await Job.find().limit(100);
    const recommendations = [];

    for (const job of jobs) {
      const jobSkills = job.skills || [];
      if (jobSkills.length === 0) continue;

      const matchedSkills = jobSkills.filter((s) => userSkills.has(s.toLowerCase()));
      const missingSkills = jobSkills.filter((s) => !userSkills.has(s.toLowerCase()));
      const matchPercent = Math.round((matchedSkills.length / jobSkills.length) * 100);

      recommendations.push({
        ...job.toObject(),
        match_percent: matchPercent,
        matchPercent,
        matched_skills_found: matchedSkills,
        missing_skills_needed: missingSkills,
      });
    }

    recommendations.sort((a, b) => b.match_percent - a.match_percent);
    return res.status(200).json(recommendations.slice(0, 10));
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- APPLICATION TRACKER ---
export const createApplicationHandler = async (req, res) => {
  try {
    const { job_title, jobTitle, company_name, companyName, location, status, apply_link, applyLink } = req.body;
    const title = job_title || jobTitle;
    const company = company_name || companyName;

    if (!title || !company) {
      return res.status(400).json({ success: false, message: "Job title and company name are required" });
    }

    const appId = uuidv4();
    const doc = await Application.create({
      id: appId,
      userId: req.user._id,
      jobTitle: title,
      companyName: company,
      location: location || "Remote",
      status: status || "Saved",
      applyLink: apply_link || applyLink || "",
    });

    return res.status(201).json({
      success: true,
      id: appId,
      message: "Application tracked successfully.",
      application: doc,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getApplicationsHandler = async (req, res) => {
  try {
    const applications = await Application.find({ userId: req.user._id }).sort({ updatedAt: -1 });
    return res.status(200).json(applications);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateApplicationStatusHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: "Status is required" });
    }

    const updated = await Application.findOneAndUpdate(
      { id, userId: req.user._id },
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }

    return res.status(200).json({ success: true, message: "Status updated", application: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteApplicationHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await Application.deleteOne({ id, userId: req.user._id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ success: false, message: "Application not found" });
    }
    return res.status(200).json({ success: true, message: "Application deleted" });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// --- OA MOCK TEST ---
export const generateOATestHandler = async (req, res) => {
  try {
    const { domain, level, duration_minutes, durationMinutes, count } = req.body;
    const targetDomain = domain || "Fullstack Web Development";
    const targetLevel = level || "Mid-Level";
    const targetDuration = duration_minutes || durationMinutes || 15;
    const targetCount = count || 5;

    const aiResult = await generateOATestAI(targetDomain, targetLevel, targetCount);
    const questionsList = Array.isArray(aiResult) ? aiResult : (aiResult?.questions || []);

    const testId = uuidv4();

    return res.status(200).json({
      success: true,
      id: testId,
      domain: targetDomain,
      level: targetLevel,
      durationMinutes: targetDuration,
      questions: questionsList,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const submitOATestHandler = async (req, res) => {
  try {
    const { domain, level, duration_minutes, durationMinutes, questions, user_answers, userAnswers } = req.body;
    const targetAnswers = user_answers || userAnswers || {};
    const targetQuestions = questions || [];

    if (!targetQuestions.length) {
      return res.status(400).json({ success: false, message: "Questions are required for grading." });
    }

    const evalResult = await evaluateOATestAI(targetQuestions, targetAnswers);

    const testId = uuidv4();
    const doc = await OATest.create({
      id: testId,
      userId: req.user._id,
      domain: domain || "General Tech",
      level: level || "Mid-Level",
      durationMinutes: duration_minutes || durationMinutes || 15,
      score: evalResult.score,
      percentage: evalResult.percentage,
      grade: evalResult.grade,
      questions: targetQuestions,
      userAnswers: targetAnswers,
      results: evalResult,
    });

    return res.status(200).json({
      success: true,
      id: testId,
      results: evalResult,
      created_at: doc.createdAt,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getOATestHistoryHandler = async (req, res) => {
  try {
    const tests = await OATest.find({ userId: req.user._id }).sort({ createdAt: -1 }).limit(50);
    return res.status(200).json(tests);
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
