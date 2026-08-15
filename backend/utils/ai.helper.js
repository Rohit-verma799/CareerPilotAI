import OpenAI from "openai";

function getOpenAIClient() {
  const apiKey = process.env.NVIDIA_API_KEY;
  return new OpenAI({
    apiKey: apiKey,
    baseURL: "https://integrate.api.nvidia.com/v1",
  });
}

const FALLBACK_MODELS = [
  process.env.NVIDIA_MODEL,
  "meta/llama-3.3-70b-instruct",
  "nvidia/llama-3.1-nemotron-70b-instruct",
  "meta/llama-3.1-70b-instruct",
  "mistralai/mistral-large-2-instruct",
].filter(Boolean);

async function createAICompletion(params) {
  const openai = getOpenAIClient();
  let lastError = null;

  for (const modelCandidate of FALLBACK_MODELS) {
    try {
      const response = await openai.chat.completions.create({
        ...params,
        model: modelCandidate,
      });
      return response;
    } catch (err) {
      console.warn(`Model ${modelCandidate} failed (${err.status || err.message}). Trying fallback...`);
      lastError = err;
    }
  }
  throw lastError || new Error("All AI model completion attempts failed.");
}

function parseAIJSON(responseText) {
  let cleaned = (responseText || "").trim();
  // Remove markdown code fences
  cleaned = cleaned.replace(/^```json\s*/i, "").replace(/^```\s*/, "").replace(/```\s*$/, "").trim();

  try {
    return JSON.parse(cleaned);
  } catch (err) {
    // Try to extract object {...}
    const objMatch = cleaned.match(/\{[\s\S]*\}/);
    if (objMatch) {
      try {
        return JSON.parse(objMatch[0]);
      } catch (e) {}
    }

    // Try to extract array [...]
    const arrMatch = cleaned.match(/\[[\s\S]*\]/);
    if (arrMatch) {
      try {
        const parsedArr = JSON.parse(arrMatch[0]);
        return { questions: parsedArr };
      } catch (e) {}
    }

    throw new Error("Failed to parse AI JSON response: " + err.message);
  }
}

export const analyzeResumeWithAI = async (resumeText, jobDescription) => {
  const systemPrompt = `You are an expert ATS (Applicant Tracking System) analyzer and career coach. 
Analyze the given resume against the job description and return a STRICTLY valid JSON object with the following structure:
{
    "ats_score": 85,
    "matching_skills": ["skill1", "skill2"],
    "missing_skills": ["skill1", "skill2"],
    "strengths": ["strength1", "strength2"],
    "weaknesses": ["weakness1", "weakness2"],
    "suggestions": ["suggestion1", "suggestion2"],
    "final_verdict": "A brief summary paragraph",
    "keyword_analysis": {
        "matched_keywords": ["keyword1", "keyword2"],
        "missing_keywords": ["keyword1", "keyword2"]
    }
}
Return ONLY valid JSON, no markdown code fences, no extra text.`;

  const userPrompt = `Analyze this resume against the job description:

RESUME:
${resumeText.slice(0, 8000)}

JOB DESCRIPTION:
${jobDescription.slice(0, 4000)}

Return ONLY a valid JSON object.`;

  const response = await createAICompletion({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.3,
    max_tokens: 4096,
  });

  const responseText = response.choices[0]?.message?.content || "";
  return parseAIJSON(responseText);
};

export const improveResumeWithAI = async (resumeText, jobDescription, analysis) => {
  const systemPrompt = `You are an expert resume writer and career coach. Based on the analysis provided, 
rewrite and improve the resume to better match the job description. Focus on:
1. Adding missing keywords naturally
2. Strengthening weak areas
3. Better quantifying achievements
4. Improving overall structure and clarity
Return the improved resume text only.`;

  const userPrompt = `Improve this resume based on the analysis:

ORIGINAL RESUME:
${resumeText.slice(0, 8000)}

JOB DESCRIPTION:
${jobDescription.slice(0, 4000)}

ANALYSIS:
Missing Skills: ${(analysis.missing_skills || analysis.missingSkills || []).join(", ")}
Weaknesses: ${(analysis.weaknesses || []).join(", ")}
Suggestions: ${(analysis.suggestions || []).join(", ")}

Please rewrite the resume to address these issues.`;

  const response = await createAICompletion({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.7,
    max_tokens: 4096,
  });

  return response.choices[0]?.message?.content?.trim() || "";
};

export const generateCoverLetterAI = async (resumeText, jobDescription, companyName, tone = "professional") => {
  const systemPrompt = `You are an expert cover letter writer. Write a compelling, ${tone} cover letter based on the resume and job description provided. The cover letter should:
1. Be addressed properly (use company name if provided)
2. Open with a strong hook
3. Highlight relevant experience and skills from the resume that match the job
4. Show enthusiasm for the specific role and company
5. Close with a clear call to action
6. Be 3-4 paragraphs, professional formatting
7. DO NOT use placeholder brackets like [Your Name] - write naturally

Return ONLY the cover letter text, no extra commentary.`;

  const parts = [`JOB DESCRIPTION:\n${jobDescription.slice(0, 4000)}`].concat(
    resumeText ? [`RESUME:\n${resumeText.slice(0, 6000)}`] : [],
    companyName ? [`COMPANY NAME: ${companyName}`] : []
  );

  const response = await createAICompletion({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: parts.join("\n\n") },
    ],
    temperature: 0.7,
    max_tokens: 2048,
  });

  return response.choices[0]?.message?.content?.trim() || "";
};

export const generateInterviewQuestionsAI = async (jobDescription, resumeText = "", difficulty = "mixed", count = 10) => {
  const systemPrompt = `You are an expert interview coach and hiring manager. Generate ${count} interview questions based on the job description provided.
Difficulty level: ${difficulty}

Return STRICTLY a JSON object matching this schema:
{
    "questions": [
        {
            "question": "The interview question",
            "category": "technical",
            "difficulty": "medium",
            "tip": "Brief tip on how to answer well",
            "sample_answer_points": ["Key point 1", "Key point 2"]
        }
    ]
}
Category values must be one of: "technical", "behavioral", "situational", "cultural_fit".
Difficulty values must be one of: "easy", "medium", "hard".
Return ONLY valid JSON.`;

  const parts = [`JOB DESCRIPTION:\n${jobDescription.slice(0, 4000)}`].concat(
    resumeText ? [`CANDIDATE RESUME:\n${resumeText.slice(0, 4000)}`] : [],
    [`Generate ${count} interview questions as JSON.`]
  );

  const response = await createAICompletion({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: parts.join("\n\n") },
    ],
    temperature: 0.7,
    max_tokens: 4096,
  });

  const responseText = response.choices[0]?.message?.content || "";
  const parsed = parseAIJSON(responseText);
  if (Array.isArray(parsed)) {
    return { questions: parsed };
  }
  return parsed;
};

export const evaluateAnswerAI = async (question, answer, jobDescription = "") => {
  const systemPrompt = `You are an expert technical interviewer and career coach. Your task is to evaluate a candidate's answer to an interview question.
Critique the answer based on:
1. Clarity and structure (e.g. STAR method).
2. Relevance to the question.
3. Completeness of the response.

Return a JSON with the following schema exactly:
{
  "grade": "Excellent",
  "feedback": "A short, 2-3 sentence overall critique of the answer.",
  "actionable_tips": ["Tip 1", "Tip 2", "Tip 3"]
}
Return ONLY valid JSON.`;

  const userPrompt = `QUESTION:\n${question}\n\nCANDIDATE ANSWER:\n${answer}\n\nJOB DESCRIPTION CONTEXT (If any):\n${jobDescription}`;

  const response = await createAICompletion({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.3,
    max_tokens: 1024,
  });

  const responseText = response.choices[0]?.message?.content || "";
  return parseAIJSON(responseText);
};

export const generateOutreachAI = async (jobDescription, companyName, resumeText = "") => {
  const systemPrompt = `You are an expert career coach and networking professional. Generate a highly personalized, compelling, and professional cold outreach message (email or LinkedIn connection note format) to a recruiter or hiring manager at the specified company.
The message should:
1. Express strong interest in the role based on the job description.
2. Concisely highlight 1-2 major matching achievements from the candidate's resume.
3. End with a polite Call To Action (CTA) asking for a brief chat or pointing to an attached resume.
4. Be no longer than 150-200 words.

Return ONLY the outreach message text.`;

  const userPrompt = `COMPANY: ${companyName}\n\nJOB DESCRIPTION:\n${jobDescription.slice(0, 4000)}\n\nCANDIDATE RESUME:\n${resumeText.slice(0, 4000)}`;

  const response = await createAICompletion({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt },
    ],
    temperature: 0.7,
    max_tokens: 1024,
  });

  return response.choices[0]?.message?.content?.trim() || "";
};

export const generateOATestAI = async (domain = "Fullstack Web Development", level = "Mid-Level", count = 5) => {
  const systemPrompt = `You are a lead technical recruiter and Online Assessment (OA) test creator.
Generate ${count} Online Assessment (OA) technical multiple-choice questions for domain: ${domain}, level: ${level}.

Return STRICTLY a JSON object matching this schema:
{
  "questions": [
    {
      "id": 1,
      "category": "Data Structures & Algorithms",
      "question": "The technical question prompt",
      "codeSnippet": "optional code snippet if relevant",
      "options": [
        "A) Option 1",
        "B) Option 2",
        "C) Option 3",
        "D) Option 4"
      ],
      "correctOptionIndex": 0,
      "explanation": "Detailed step-by-step explanation of why this answer is correct."
    }
  ]
}
Return ONLY valid JSON.`;

  const response = await createAICompletion({
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: `Generate ${count} OA questions for ${domain} (${level}).` },
    ],
    temperature: 0.5,
    max_tokens: 4096,
  });

  const responseText = response.choices[0]?.message?.content || "";
  const parsed = parseAIJSON(responseText);
  if (Array.isArray(parsed)) {
    return { questions: parsed };
  }
  return parsed;
};

export const evaluateOATestAI = async (questions, userAnswers) => {
  let correctCount = 0;
  const total = questions.length;
  const breakdown = [];

  questions.forEach((q, idx) => {
    const userSelected = userAnswers[idx] ?? userAnswers[q.id];
    const isCorrect = Number(userSelected) === Number(q.correctOptionIndex);
    if (isCorrect) correctCount++;
    breakdown.push({
      questionId: q.id || idx + 1,
      question: q.question,
      userAnswer: userSelected !== undefined ? q.options?.[userSelected] || `Selected Option ${Number(userSelected) + 1}` : "Not Answered",
      correctAnswer: q.options?.[q.correctOptionIndex] || `Option ${q.correctOptionIndex + 1}`,
      isCorrect,
      explanation: q.explanation || "No explanation provided.",
    });
  });

  const percentage = Math.round((correctCount / (total || 1)) * 100);
  let grade = "Pass";
  if (percentage >= 85) grade = "High Pass (Strong Hire)";
  else if (percentage >= 65) grade = "Pass (Consider)";
  else grade = "Needs Practice";

  return {
    score: correctCount,
    totalQuestions: total,
    percentage,
    grade,
    breakdown,
  };
};
