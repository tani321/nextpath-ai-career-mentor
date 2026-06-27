import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import * as pdfModule from "pdf-parse";

// Simple standard text PDF for self-test diagnostics to satisfy Requirement 5
const DUMMY_PDF_STR = `%PDF-1.4
1 0 obj
<< /Type /Catalog /Pages 2 0 R >>
endobj
2 0 obj
<< /Type /Pages /Kids [3 0 R] /Count 1 >>
endobj
3 0 obj
<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> >> >> /Contents 4 0 R >>
endobj
4 0 obj
<< /Length 45 >>
stream
BT
/F1 12 Tf
72 712 Td
(Hello World / Simple PDF Extraction Test Succeeded) Tj
ET
endstream
endobj
xref
0 5
0000000000 65535 f 
0000000009 00000 n 
0000000056 00000 n 
0000000111 00000 n 
0000000220 00000 n 
trailer
<< /Size 5 /Root 1 0 R >>
startxref
348
%%EOF`;

function formatErrorDetails(err: any): string {
  if (!err) return "No error object provided.";
  if (err instanceof Error) {
    return `${err.name}: ${err.message}\nStack: ${err.stack || "No stack trace available."}`;
  }
  if (typeof err === "object") {
    try {
      return `Object exception: ${err.message || JSON.stringify(err) || String(err)}`;
    } catch {
      return `Un-stringifiable object exception: ${String(err)}`;
    }
  }
  return `Primitive exception: ${String(err)}`;
}

async function parsePdfBuffer(pdfBuffer: Buffer): Promise<string> {
  // Confirm and verify we are currently running PDF parsing on the server (Requirement 3 & 4)
  console.log(`[VERIFICATION] pdf-parse is executing entirely on the SERVER. Buffer length: ${pdfBuffer.length} bytes.`);

  // If the modern PDFParse class is present, instantiate and extract text
  if (pdfModule && typeof pdfModule.PDFParse === "function") {
    console.log("[PARSER] Instantiating modern PDFParse class with Uint8Array data...");
    // Passing Uint8Array directly bypasses any Node vs environment Buffer prototype mismatch issues
    const uint8Data = new Uint8Array(pdfBuffer);
    const parser = new pdfModule.PDFParse({ data: uint8Data });
    const result = await parser.getText();
    if (result && typeof result === "object" && typeof result.text === "string") {
      return result.text;
    }
  }

  // Fallbacks if shape varies
  const pdfDirect = pdfModule as any;
  if (typeof pdfDirect === "function") {
    console.log("[PARSER] Falling back to traditional direct pdf-parse function...");
    const parsed = await pdfDirect(pdfBuffer);
    return parsed.text || "";
  }

  if (pdfModule && typeof (pdfModule as any).default === "function") {
    console.log("[PARSER] Falling back to default export pdf-parse function...");
    const parsed = await (pdfModule as any).default(pdfBuffer);
    return parsed.text || "";
  }

  throw new Error("No usable PDF parsing function or class found on the pdf-parse module exports.");
}

dotenv.config();

// Lazily initialising the Google Gen AI client with appropriate headers
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not configured fast or missing. Please add it in the Secrets panel.");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
          'Client-Info': 'aistudio-mentor'
        }
      }
    });
  }
  return aiClient;
}

function isGeminiUnavailableError(err: any): boolean {
  if (!err) return false;
  
  const status = err.status || err.statusCode || err.code || (err.response && err.response.status);
  if (status === 503 || status === "UNAVAILABLE" || status === "503") {
    return true;
  }
  
  const errMsg = String(err.message || err.statusText || err).toUpperCase();
  if (errMsg.includes("503") || errMsg.includes("UNAVAILABLE") || errMsg.includes("SERVICE_UNAVAILABLE") || errMsg.includes("TEMPORARILY BUSY")) {
    return true;
  }
  
  return false;
}

function isGeminiQuotaError(err: any): boolean {
  if (!err) return false;
  
  const status = err.status || err.statusCode || err.code || (err.response && err.response.status);
  if (status === 429 || status === "RESOURCE_EXHAUSTED" || status === "429") {
    return true;
  }
  
  const errMsg = String(err.message || err.statusText || err).toUpperCase();
  if (errMsg.includes("429") || errMsg.includes("RESOURCE_EXHAUSTED") || errMsg.includes("QUOTA_EXHAUSTED") || errMsg.includes("QUOTA LIMIT REACHED")) {
    return true;
  }
  
  return false;
}

function cleanAndParseJSON(text: string): any {
  if (!text) return {};
  let cleaned = text.trim();
  // Strip potential markdown code block markers
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/i, "");
    cleaned = cleaned.replace(/\n?```$/, "");
  }
  cleaned = cleaned.trim();
  try {
    return JSON.parse(cleaned);
  } catch (err: any) {
    console.warn("[JSON PARSE WARNING] Direct JSON parse failed, attempting regex extraction of block...", err.message);
    // Attempt to extract json object if surrounded by markdown or conversation
    const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (innerErr: any) {
        console.error("[JSON PARSE ERROR] Code-block regex extraction also failed:", innerErr.message);
      }
    }
    throw new Error(`Failed to parse AI response as valid JSON structure. Raw response text: "${cleaned.substring(0, 150)}"`);
  }
}

const pdfTextCache = new Map<string, string>();

function extractEssentialResumeSections(pdfText: string): string {
  if (!pdfText) return "";
  const lines = pdfText.split(/\r?\n/);
  
  const sections: Record<string, string[]> = {
    summary: [],
    skills: [],
    projects: [],
    experience: [],
    education: []
  };

  const headerPatterns = {
    summary: /^\s*(professional\s+)?(summary|summary\s+of\s+qualification|summary\s+of\s+qualifications|profile|about\s+me|objective|summary\s+of\s+experience)\s*$/i,
    skills: /^\s*(technical\s+|core\s+)?(skills|technologies|expertise|skills\s+&\s+tools|core\s+competencies|skills\s+and\s+technologies|tech\s+stack)\s*$/i,
    projects: /^\s*(key\s+|academic\s+|personal\s+|recent\s+|technical\s+)?(projects|project\s+experience)\s*$/i,
    experience: /^\s*(work\s+|professional\s+|employment\s+|relevant\s+|career\s+)?(experience|history|employment|work|work\s+history)\s*$/i,
    education: /^\s*(education|academic\s+background|qualifications|academic\s+history|academic\s+credentials|academic\s+qualification|academic\s+qualifications)\s*$/i
  };

  let currentSectionKey: keyof typeof headerPatterns | null = null;

  for (let line of lines) {
    const trimmed = line.trim();
    if (!trimmed) continue;

    // Check if line matches any section header
    let matchedHeader = false;
    for (const [key, pattern] of Object.entries(headerPatterns)) {
      if (pattern.test(trimmed)) {
        currentSectionKey = key as keyof typeof headerPatterns;
        matchedHeader = true;
        break;
      }
    }

    if (matchedHeader) {
      continue;
    }

    if (currentSectionKey) {
      sections[currentSectionKey].push(line);
    }
  }

  // Combine the sections
  let extractedText = "";
  if (sections.summary.length > 0) {
    extractedText += `### PROFESSIONAL SUMMARY\n${sections.summary.join("\n")}\n\n`;
  }
  if (sections.skills.length > 0) {
    extractedText += `### SKILLS\n${sections.skills.join("\n")}\n\n`;
  }
  if (sections.projects.length > 0) {
    extractedText += `### PROJECTS\n${sections.projects.join("\n")}\n\n`;
  }
  if (sections.experience.length > 0) {
    extractedText += `### EXPERIENCE\n${sections.experience.join("\n")}\n\n`;
  }
  if (sections.education.length > 0) {
    extractedText += `### EDUCATION\n${sections.education.join("\n")}\n\n`;
  }

  extractedText = extractedText.trim();

  // Smart fallback: if the extracted sections capture very little content (e.g. less than 150 characters),
  // return the original text so we don't break functionality for poorly parsed PDFs.
  if (extractedText.length < 150) {
    console.log("[SECTION EXTRACTOR] Extracted content too short. Falling back to full resume text.");
    return pdfText;
  }

  console.log(`[SECTION EXTRACTOR] Successfully filtered resume. Reduced size from ${pdfText.length} to ${extractedText.length} characters.`);
  return extractedText;
}

async function callGeminiWithRetry<T>(
  apiCallLabel: string,
  fn: () => Promise<T>
): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    if (isGeminiUnavailableError(err)) {
      console.warn(`[GEMINI RETRY] API call "${apiCallLabel}" failed with 503/UNAVAILABLE. Retrying exactly once in 2 seconds...`);
      await new Promise((resolve) => setTimeout(resolve, 2000));
      try {
        return await fn();
      } catch (retryErr: any) {
        console.error(`[GEMINI RETRY FAILED] API call "${apiCallLabel}" failed on retry.`, retryErr);
        throw retryErr;
      }
    }
    throw err;
  }
}

const app = express();
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

const PORT = 3000;

// API endpoint for resume analysis using PDF parsing and Gemini AI
app.post("/api/analyze-resume", async (req, res) => {
  try {
    const { pdfBase64, targetRole, fileName } = req.body;
    if (!pdfBase64) {
      return res.status(400).json({ error: "Missing pdfBase64 string data in body" });
    }
    const currentRole = targetRole || "Software Engineering";

    // 1. Decode base64 to buffer
    const pdfBuffer = Buffer.from(pdfBase64, "base64");

    // 2. Parse text from buffer
    let pdfText = "";
    const cacheKey = pdfBase64.substring(0, 200) + "_" + pdfBase64.length;
    try {
      const cachedText = pdfTextCache.get(cacheKey);
      if (cachedText) {
        pdfText = cachedText;
        console.log(`[CACHE HIT] Reusing cached PDF text for file: "${fileName || "unknown.pdf"}"`);
      } else {
        console.log(`[SERVER ENTRY] Initiating server-side PDF parse for file: "${fileName || "unknown.pdf"}" (${pdfBuffer.length} bytes).`);
        pdfText = await parsePdfBuffer(pdfBuffer);
        pdfTextCache.set(cacheKey, pdfText);
        console.log(`[PARSER SUCCESS] Captured ${pdfText.length} characters of raw text.`);
      }
      // Return and log the first 500 characters for debugging (Requirement 6)
      const first500 = pdfText.substring(0, 500);
      console.log(`[DEBUG - FIRST 500 CHARACTERS EXTECTED]:\n====================\n${first500}\n====================`);
    } catch (parseErr: any) {
      // Log actual underlying exception (Requirement 1)
      const rawExceptionString = formatErrorDetails(parseErr);
      console.error("[PARSER FAILED] PDF-parse module threw an exception while reading the uploaded resume:\n", rawExceptionString);

      // Test extraction using a simple text PDF (Requirement 5)
      let simplePdfTestDetails = "";
      try {
        console.log("[DIAGNOSTIC] Running fallback self-test with simple text-based PDF template...");
        const testBuffer = Buffer.from(DUMMY_PDF_STR, "utf-8");
        const testText = await parsePdfBuffer(testBuffer);
        console.log("[DIAGNOSTIC SUCCESS] Simple text PDF parsed cleanly!");
        simplePdfTestDetails = `Self-test with simple text PDF succeeded. Parser output: "${testText.trim().substring(0, 100)}"`;
      } catch (testErr: any) {
        console.error("[DIAGNOSTIC FAILED] Failed parsing even the simple text PDF:", testErr);
        simplePdfTestDetails = `Self-test with simple text PDF also failed! Parser error: ${testErr instanceof Error ? testErr.message : String(testErr)}`;
      }

      // Return a detailed 422 with BOTH the raw parser error message & simple PDF test outcomes (Requirement 2)
      const rawMessage = parseErr instanceof Error ? parseErr.message : String(parseErr);
      return res.status(422).json({ 
        error: `Failed to parse content from this PDF file. \n\n[Raw Parser Error]: ${rawMessage}\n\n[Simple PDF Self-test]: ${simplePdfTestDetails}\n\nPlease verify that your file is a standard text-based PDF, unencrypted, and not a flat scanned image.` 
      });
    }

    if (!pdfText.trim()) {
      return res.status(422).json({ 
        error: "Extracted resume content is empty. This could be a scanned document (images only) or an empty file. Please upload a text-based resume PDF." 
      });
    }

    // 3. Estimate raw word count
    const wordCount = pdfText.trim().split(/\s+/).length;
    const essentialText = extractEssentialResumeSections(pdfText);

    // 4. Request Gemini analysis
    const client = getAiClient();

    const systemInstruction = 
      "You are an elite Applicant Tracking System (ATS) auditor and expert AI Career Mentor. " +
      "Your objective is to perform a meticulous review of an engineering/tech candidate's resume " +
      "specifically mapped against the requirements of their selected target career role. " +
      "You calculate realistic, actionable, and objective metrics: an ATS suitability parsing score " +
      "and an overall presentation/content Resume Score. " +
      "Identify detailed strengths (clear, impactful, maximum 5), precise grammatical/formatting/language weaknesses " +
      "(how to fix them specifically, maximum 5), missing tool/skill keywords strongly demanded in this sector (maximum 5), " +
      "high-yield certs, and suggested resume-ready project booster suggestions equipped with impact formulation highlight lines." +
      "CRITICAL LIMITS: Return a MAXIMUM of 5 strengths, a MAXIMUM of 5 weaknesses, and a MAXIMUM of 5 missing skills. Recommendations and descriptions must be highly concise, direct, and actionable.";

    const promptText = `
      Target Career Sector Focus: ${currentRole}
      Total Word Count: ${wordCount}
      
      Extracted Resume Text Contents (Essential Sections Only):
      -----------------------------------------
      ${essentialText.substring(0, 8000)} // safely truncate if extremely long to avoid token bloat
      -----------------------------------------

      Please conduct a robust professional assessment. Ensure you strictly limit results to a maximum of 5 strengths, a maximum of 5 weaknesses, and a maximum of 5 missing skills. Keep project descriptions extremely concise.
    `;

    const aiResponse = await callGeminiWithRetry("analyze-resume", () => client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            resumeScore: {
              type: Type.INTEGER,
              description: "Overall visual, content quality, and professional styling score from 0 to 100."
            },
            atsScore: {
              type: Type.INTEGER,
              description: "Applicant Tracking System scanning suitability percentage from 0 to 100."
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3 to 5 (strictly maximum 5) strong, precise assets discovered on the resume."
            },
            weaknesses: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3 to 5 (strictly maximum 5) direct flaws or sections needing action (including styling, impact lines, lack of metrics)."
            },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3 to 5 (strictly maximum 5) missing key modern technology tools, APIs, or frameworks required for the target job role."
            },
            suggestedCertifications: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "2-3 high-conversion vendor certifications, e.g. AWS Certified Solutions Architect."
            },
            suggestedProjects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Bespoke computer science/technical project name to fill gaps." },
                  description: { type: Type.STRING, description: "1-2 short, highly concise sentences explaining what this project constructs and how it mitigates gaps." },
                  difficulty: { type: Type.STRING, description: "Degree of difficulty: 'Beginner', 'Intermediate', or 'Advanced'." },
                  techStack: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Target technologies, e.g. ['TypeScript', 'Redis', 'Docker']."
                  },
                  resumeHighlight: { type: Type.STRING, description: "A pre-written, highly persuasive action-proven resume bullet line demonstrating quantitative metrics." }
                },
                required: ["title", "description", "difficulty", "techStack", "resumeHighlight"]
              }
            },
            formattingRating: {
              type: Type.STRING,
              description: "Must be exactly one of: 'Good', 'Needs Improvement', or 'Excellent'."
            }
          },
          required: [
            "resumeScore",
            "atsScore",
            "strengths",
            "weaknesses",
            "missingSkills",
            "suggestedCertifications",
            "suggestedProjects",
            "formattingRating"
          ]
        }
      }
    }));

    const parsedData = cleanAndParseJSON(aiResponse.text || "{}");
    
    // Add file metadata before returning to UI
    const clientResult = {
      ...parsedData,
      fileName: fileName || "resume.pdf",
      targetRole: currentRole,
      wordCount: wordCount,
      extractedTextSnippet: pdfText.substring(0, 500),
      fullExtractedText: pdfText
    };

    res.json(clientResult);
  } catch (err: any) {
    if (isGeminiQuotaError(err)) {
      console.error("Gemini 429/RESOURCE_EXHAUSTED error propagated on /api/analyze-resume:", err);
      return res.status(429).json({
        success: false,
        error: "Gemini quota limit reached. Please try again later."
      });
    }
    if (isGeminiUnavailableError(err)) {
      console.error("Gemini 503/UNAVAILABLE error propagated after all retries on /api/analyze-resume:", err);
      return res.status(503).json({
        success: false,
        error: "Gemini service is temporarily busy. Please try again shortly."
      });
    }
    console.error("Resume analysis server endpoint crash:", err);
    res.status(500).json({
      success: false,
      error: err.message || "An error occurred during resume analysis processing on backend."
    });
  }
});

// API endpoint for Resume vs Job Description Matching
app.post("/api/match-resume", async (req, res) => {
  try {
    const { pdfBase64, jobDescription, fileName } = req.body;
    
    if (!pdfBase64) {
      return res.status(400).json({ error: "Missing uploaded resume file data. Please upload a PDF resume." });
    }
    
    if (!jobDescription || !jobDescription.trim()) {
      return res.status(400).json({ error: "The provided job description is empty. Please paste a job description to perform matching." });
    }

    // 1. Decode base64 to buffer
    const pdfBuffer = Buffer.from(pdfBase64, "base64");

    // 2. Parse text from buffer
    let pdfText = "";
    const cacheKey = pdfBase64.substring(0, 200) + "_" + pdfBase64.length;
    try {
      const cachedText = pdfTextCache.get(cacheKey);
      if (cachedText) {
        pdfText = cachedText;
        console.log(`[JOB MATCH SERVER - CACHE HIT] Reusing cached PDF text for file: "${fileName || "unknown.pdf"}"`);
      } else {
        console.log(`[JOB MATCH SERVER] Parsing PDF for matching: "${fileName || "unknown.pdf"}" (${pdfBuffer.length} bytes).`);
        pdfText = await parsePdfBuffer(pdfBuffer);
        pdfTextCache.set(cacheKey, pdfText);
        console.log(`[JOB MATCH SERVER] Captured ${pdfText.length} characters of text for matching.`);
      }
    } catch (parseErr: any) {
      const rawExceptionString = formatErrorDetails(parseErr);
      console.error("[JOB MATCH PARSER FAILED] PDF-parse exception during job matcher:", rawExceptionString);
      const rawMessage = parseErr instanceof Error ? parseErr.message : String(parseErr);
      return res.status(422).json({ 
        error: `Failed to extract text from the resume PDF. Please verify that this file is a text-based, unencrypted PDF. Error: ${rawMessage}` 
      });
    }

    if (!pdfText.trim()) {
      return res.status(422).json({ 
        error: "The uploaded resume PDF contains empty text content (could be scanned images). Please upload a text-based PDF." 
      });
    }

    const essentialText = extractEssentialResumeSections(pdfText);

    // 3. Request Gemini comparative analysis
    const client = getAiClient();

    const systemInstruction = 
      "You are an expert AI Career Matcher, Applicant Tracking System (ATS) optimization specialist, and technical recruiting mentor. " +
      "Your goal is to conduct a detailed comparative match of the candidate's parsed resume text against the provided Job Description (JD). " +
      "Calculate an Overall Match Score (0-100), an ATS Match Score (0-100) based on keyword optimization and format, a Skill Match Percentage, " +
      "and generate clear textual ratings/comments for Experience and Education alignment. " +
      "Identify the matched Strengths (concrete shared technologies and experiences), Missing Skills (hard/soft skills in JD but omitted/weak on resume), " +
      "Missing ATS Keywords, specific recommended resume text Improvements/actions to increase compatibility, " +
      "and critical technical topics/projects the candidate should prepare for interviews based on gaps. " +
      "Set hiringReadiness precisely as 'Strong Match', 'Moderate Match', or 'Weak Match'. " +
      "CRITICAL LIMITS: Return a MAXIMUM of 5 strengths, a MAXIMUM of 5 missing skills, a MAXIMUM of 5 missing keywords, a MAXIMUM of 5 improvements, and a MAXIMUM of 5 focus areas. All outputs must be extremely concise and direct." +
      "Return raw, standard structured JSON following the exact schema provided.";

    const promptText = `
      Job Description:
      =========================================
      ${jobDescription}
      =========================================
 
      Candidate's Extracted Resume Text (Essential Sections Only):
      =========================================
      ${essentialText.substring(0, 8000)}
      =========================================
 
      Perform a meticulous comparative analysis and return the results. Ensure all array properties (strengths, missingSkills, missingKeywords, recommendedImprovements, interviewFocusAreas) strictly adhere to the maximum limit of 5.
    `;

    const aiResponse = await callGeminiWithRetry("match-resume", () => client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            overallMatchScore: {
              type: Type.INTEGER,
              description: "Overall candidate fit score relative to the job description from 0 to 100."
            },
            atsMatchScore: {
              type: Type.INTEGER,
              description: "The ATS scanning overlap score from 0 to 100 based on standard matching parsers."
            },
            skillMatchPercentage: {
              type: Type.INTEGER,
              description: "Percentage score representing the alignment of required skills (0 to 100)."
            },
            experienceMatchRating: {
              type: Type.STRING,
              description: "Experience alignment feedback descriptor, e.g. 'Strong overlap (3+ years)', 'Partial overlap', or 'Minimal alignment'."
            },
            educationMatchRating: {
              type: Type.STRING,
              description: "Education / degree alignment feedback, e.g. 'Fully Meets (CS Degree)', 'Acceptable discipline overlap', or 'Missing expected credentials'."
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of overlapping technologies, methodologies, and positive experiences found in both. Strictly maximum 5 items."
            },
            missingSkills: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of skills/tools present in the job description but absent from the resume. Strictly maximum 5 items."
            },
            missingKeywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Essential ATS industry-standard keywords missing from the resume. Strictly maximum 5 items."
            },
            recommendedImprovements: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Specific, high-yield action steps to apply to the resume to increase match metrics. Strictly maximum 5 items."
            },
            interviewFocusAreas: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Key technical questions, topics, or conceptual gaps the candidate should study for interview prep. Strictly maximum 5 items."
            },
            hiringReadiness: {
              type: Type.STRING,
              description: "Must be exactly: 'Strong Match', 'Moderate Match', or 'Weak Match'."
            }
          },
          required: [
            "overallMatchScore",
            "atsMatchScore",
            "skillMatchPercentage",
            "experienceMatchRating",
            "educationMatchRating",
            "strengths",
            "missingSkills",
            "missingKeywords",
            "recommendedImprovements",
            "interviewFocusAreas",
            "hiringReadiness"
          ]
        }
      }
    }));

    const parsedData = cleanAndParseJSON(aiResponse.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    if (isGeminiQuotaError(err)) {
      console.error("Gemini 429/RESOURCE_EXHAUSTED error propagated on /api/match-resume:", err);
      return res.status(429).json({
        success: false,
        error: "Gemini quota limit reached. Please try again later."
      });
    }
    if (isGeminiUnavailableError(err)) {
      console.error("Gemini 503/UNAVAILABLE propagated after all retries on /api/match-resume:", err);
      return res.status(503).json({
        success: false,
        error: "Gemini service is temporarily busy. Please try again shortly."
      });
    }
    console.error("Resume job matching server endpoint error:", err);
    res.status(500).json({
      success: false,
      error: err.message || "An error occurred during resume comparative job matching on backend."
    });
  }
});

// API endpoint for analysis
app.post("/api/analyze", async (req, res) => {
  try {
    const profile = req.body.profile;
    if (!profile) {
      return res.status(400).json({ error: "Missing user profile data in body" });
    }

    const client = getAiClient();

    const systemInstruction = 
      "You are an elite AI Career Mentor specifically trained to analyze engineering students and freshers. " +
      "Analyze their degree, current year of study, skills, past projects, interests, and career goals. " +
      "Fill and return a structured JSON response identifying their readiness, specific strengths, gaps, " +
      "the match level for relevant careers (Software Engineering, Data Analytics, Artificial Intelligence, " +
      "Cloud Computing, and Cybersecurity), an actionable phase-wise learning roadmap, relevant " +
      "resume-worthy project suggestions with highlights, and strategies for internships.";

    const promptText = `
      User Profile for Assessment:
      - Name: ${profile.fullName || "Engineering Student"}
      - Degree: ${profile.degree || "Bachelor of Technology Specialization"}
      - Specialization/Branch: ${profile.branch || "Computer Science / General Engineering"}
      - Year of Study: ${profile.yearOfStudy || "Not Specified"}
      - Current Technical Skills: ${profile.skills || "None declared yet"}
      - Past Projects & Internships: ${profile.projects || "None listed yet"}
      - Certifications: ${profile.certifications || "None listed"}
      - Core Interests: ${profile.interests ? profile.interests.join(", ") : "General Tech"}
      - Career Goals/Aspirations: ${profile.careerGoals || "General career growth"}

      Please generate a matching comprehensive career mentor assessment based on the instructions. Be extremely specific to their target specialization and actual technical skills, and provide realistic and achievable advice.
    `;

    const response = await callGeminiWithRetry("analyze-career-profile", () => client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            careerReadiness: {
              type: Type.INTEGER,
              description: "Overall career readiness score between 0 and 100 based on current skills and projects in contrast to modern industry requirements."
            },
            analysisSummary: {
              type: Type.STRING,
              description: "A constructive, 3-4 sentence high-level analysis summarizing where the candidate stands, highlighting matching career avenues, and giving quick direct feedback."
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3-5 specific strengths identified from their profile, tools listed, or experience."
            },
            skillGaps: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "List of 3-5 critical technical/professional skill gaps they need to resolve for their goals."
            },
            recommendedPaths: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  pathName: { type: Type.STRING, description: "Name of the career path, e.g. 'Software Engineering', 'Data Analytics', 'Artificial Intelligence', 'Cloud Computing', 'Cybersecurity'." },
                  matchScore: { type: Type.INTEGER, description: "Matching compatibility percentage from 0 to 100." },
                  whyMatch: { type: Type.STRING, description: "Specific technical justification of why this path matches their skills/interests." },
                  demandLevel: { type: Type.STRING, description: "Current job market demand level: 'High', 'Medium', or 'Very High'." }
                },
                required: ["pathName", "matchScore", "whyMatch", "demandLevel"]
              }
            },
            roadmap: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING, description: "Title of the roadmap phase, e.g., 'Phase 1: Foundations & Core Mastery'." },
                  duration: { type: Type.STRING, description: "Relative study timeline, e.g. 'Weeks 1-4' or 'Month 1-2'." },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Explicit technologies, concepts, and platforms to master in this timeline."
                  },
                  resources: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Specific recommended high-quality free or popular resources (e.g. roadmap.sh, MDN Web Docs, freeCodeCamp, documentation links)."
                  }
                },
                required: ["phase", "duration", "topics", "resources"]
              }
            },
            recommendedProjects: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING, description: "Catchy and professional computer science/engineering project title." },
                  description: { type: Type.STRING, description: "2-3 sentence project overview stating what the system builds, the backend setup, or core algorithms." },
                  difficulty: { type: Type.STRING, description: "Difficulty category, must be 'Beginner', 'Intermediate', or 'Advanced'." },
                  techStack: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Specific frameworks, databases, libraries, or APIs to use."
                  },
                  resumeHighlight: { type: Type.STRING, description: "A high-impact resume statement describing what this project highlights, e.g. 'Demonstrates design of non-blocking real-time servers' or 'Highlights data pipeline indexing optimizations'." }
                },
                required: ["title", "description", "difficulty", "techStack", "resumeHighlight"]
              }
            },
            internshipStrategy: {
              type: Type.OBJECT,
              properties: {
                actionPlan: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "4-5 actionable steps for applying, tailoring profiles, or open-source outreach."
                },
                resumeTips: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Specific formatting, keywords, or layout changes they should apply."
                },
                interviewPrep: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "High-yield topics, coding platforms, or interview questions list."
                },
                suggestedCertifications: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "Highly valued, legitimate industry certifications matching their path."
                }
              },
              required: ["actionPlan", "resumeTips", "interviewPrep", "suggestedCertifications"]
            }
          },
          required: [
            "careerReadiness",
            "analysisSummary",
            "strengths",
            "skillGaps",
            "recommendedPaths",
            "roadmap",
            "recommendedProjects",
            "internshipStrategy"
          ]
        }
      }
    }));

    const parsedData = cleanAndParseJSON(response.text || "{}");
    res.json(parsedData);
  } catch (err: any) {
    if (isGeminiQuotaError(err)) {
      console.error("Gemini 429/RESOURCE_EXHAUSTED error propagated on /api/analyze:", err);
      return res.status(429).json({
        success: false,
        error: "Gemini quota limit reached. Please try again later."
      });
    }
    if (isGeminiUnavailableError(err)) {
      console.error("Gemini 503/UNAVAILABLE error propagated after all retries on /api/analyze:", err);
      return res.status(503).json({
        success: false,
        error: "Gemini service is temporarily busy. Please try again shortly."
      });
    }
    console.error("Error generating career assessment:", err);
    res.status(500).json({
      success: false,
      error: err.message || "Failed to generate assessment. Please check your configuration."
    });
  }
});

// Helper wrapper for the lightweight Roadmap Agent to enforce custom retry rules:
// - Maximum 1 retry for 503 errors (temporary failures)
// - No automatic retries for 429 quota errors
async function callGeminiForRoadmap<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (err: any) {
    if (isGeminiUnavailableError(err)) {
      console.warn("[ROADMAP RETRY] API call failed with 503/UNAVAILABLE. Retrying exactly once in 2 seconds...");
      await new Promise((resolve) => setTimeout(resolve, 2000));
      return await fn();
    }
    throw err;
  }
}

// Target schema configuration to guarantee we generate everything in a single, robust GenAI response
const roadmapResponseSchema = {
  type: Type.OBJECT,
  properties: {
    careerGoal: {
      type: Type.STRING,
      description: "Proposed target career destination matching the input target role."
    },
    currentReadinessScore: {
      type: Type.INTEGER,
      description: "A readiness score from 0 to 100 representing how prepared they are for the target role."
    },
    topStrengths: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Top personal or professional strengths, maximum of 5."
    },
    topSkillGaps: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Top skill gaps identified relative to target role, maximum of 5."
    },
    learningRoadmap: {
      type: Type.OBJECT,
      properties: {
        month1: {
          type: Type.OBJECT,
          properties: {
            skillsToLearn: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Skills to focus on learning in Month 1."
            },
            practiceActivity: {
              type: Type.STRING,
              description: "Specific practical exercise, practice activity, or coding task."
            }
          },
          required: ["skillsToLearn", "practiceActivity"]
        },
        month2: {
          type: Type.OBJECT,
          properties: {
            skillsToLearn: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "Skills to focus on learning in Month 2."
            },
            practiceActivity: {
              type: Type.STRING,
              description: "Specific practical exercise, practice activity, or coding task."
            }
          },
          required: ["skillsToLearn", "practiceActivity"]
        },
        month3: {
          type: Type.OBJECT,
          properties: {
            miniProject: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "A catchy title for a small-scale mini project." },
                description: { type: Type.STRING, description: "Detailed description of the mini project guidelines and scope." }
              },
              required: ["title", "description"]
            }
          },
          required: ["miniProject"]
        },
        month4: {
          type: Type.OBJECT,
          properties: {
            intermediateProject: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "A catchy title for an intermediate-level complete project." },
                description: { type: Type.STRING, description: "Detailed outline of features and technologies to integrate." }
              },
              required: ["title", "description"]
            }
          },
          required: ["intermediateProject"]
        },
        month5: {
          type: Type.OBJECT,
          properties: {
            interviewPrep: {
              type: Type.STRING,
              description: "Suggested study strategy, behavioral and technical interview prep tips."
            }
          },
          required: ["interviewPrep"]
        }
      },
      required: ["month1", "month2", "month3", "month4", "month5"]
    },
    recommendedCertifications: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "Up to 3 high-value, relevant professional certifications for this track."
    },
    estimatedInternshipReadiness: {
      type: Type.STRING,
      description: "A qualitative assessment of their estimated timeline or state of internship readiness."
    }
  },
  required: [
    "careerGoal",
    "currentReadinessScore",
    "topStrengths",
    "topSkillGaps",
    "learningRoadmap",
    "recommendedCertifications",
    "estimatedInternshipReadiness"
  ]
};

app.post("/api/generate-roadmap", async (req, res) => {
  try {
    const { targetRole, resumeText } = req.body;
    if (!targetRole) {
      return res.status(400).json({ success: false, error: "Missing Target Career Role parameter." });
    }

    const ai = getAiClient();
    
    // Create prompt for lightweight roadmapping agent, referencing optional resume text
    let promptText = `Generate a personalized 5-month career roadmap for a user targeting the role of "${targetRole}".\n\n`;
    if (resumeText && resumeText.trim().length > 0) {
      promptText += `Ground your analysis, score calculations, identified strengths, and gaps on this analyzed resume extraction content:\n---\n${resumeText}\n---\n\n`;
    } else {
      promptText += `The user has not uploaded/analyzed a resume yet. Construct a baseline entry-level roadmap for this target role.\n\n`;
    }

    promptText += `Provide all structured fields matching the expected schema. Ensure 'currentReadinessScore' is between 0 and 100. Limit 'topStrengths' and 'topSkillGaps' to a maximum of 5 highly practical, actionable items. Support a maximum of 3 certifications in 'recommendedCertifications'.`;

    const response = await callGeminiForRoadmap(() => ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: "You are an elite career planner and technical mentor. Analyze the user's details and output an structured career transition and learning plan.",
        responseMimeType: "application/json",
        responseSchema: roadmapResponseSchema
      }
    }));

    const parsedData = cleanAndParseJSON(response.text || "{}");
    return res.json({
      success: true,
      data: parsedData
    });
  } catch (err: any) {
    if (isGeminiQuotaError(err)) {
      console.error("Gemini 429/RESOURCE_EXHAUSTED error propagated on /api/generate-roadmap:", err);
      return res.status(429).json({
        success: false,
        error: "Gemini quota limit reached. Please try again later."
      });
    }
    if (isGeminiUnavailableError(err)) {
      console.error("Gemini 503/UNAVAILABLE error propagated on /api/generate-roadmap:", err);
      return res.status(503).json({
        success: false,
        error: "Gemini service is temporarily busy. Please try again shortly."
      });
    }
    console.error("Error generating career roadmap:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "An unexpected error occurred during resume roadmap building on backend."
    });
  }
});

// API endpoint for AI Interview Preparation Agent
app.post("/api/generate-interview-prep", async (req, res) => {
  const sendResponse = (status: number, body: any, geminiStatus: string) => {
    const url = req.originalUrl || req.url;
    console.log(`[INTERVIEW PREP API] Request URL: ${url} | Response Status: ${status} | Content-Type: application/json | Gemini API Status: ${geminiStatus}`);
    res.setHeader("Content-Type", "application/json");
    return res.status(status).json(body);
  };

  try {
    if (!req.body || typeof req.body !== "object") {
      return sendResponse(400, {
        success: false,
        error: "Invalid request body."
      }, "invalid_request");
    }

    const { resumeData, matchData, roadmapData } = req.body;

    // Use existing analysis data already available in memory. Do not re-parse PDFs.
    const hasData = !!(resumeData || matchData || roadmapData);
    if (!hasData) {
      return sendResponse(400, {
        success: false,
        error: "No active analysis data detected. Please complete at least one analysis (Resume Audit, Job Match, or Roadmap) first."
      }, "missing_grounding_data");
    }

    const ai = getAiClient();

    // Prepare system instructions for lightweight, high-yield questions
    const systemInstruction = 
      "You are an elite AI technical interviewer and tech recruiting specialist. " +
      "Your goal is to help freshers and engineering students prepare for role assessment interviews. " +
      "Analyze the candidate's provided profile, target role, and past analysis results (if available). " +
      "Generate exactly 10 high-value interview questions with: " +
      "5 Technical Questions, 3 Project-Based Questions, and 2 HR Questions. " +
      "Also assess the candidate's interview readiness based on their profile as 'Beginner', 'Intermediate', or 'Strong'. " +
      "Never generate a blank list. Provide concrete, realistic questions with what the interviewer evaluates.";

    // Build rich, grounding prompt with existing data
    let profileContext = "";
    if (resumeData) {
      profileContext += `Target Role: ${resumeData.targetRole || "Software Engineering"}\n`;
      profileContext += `Resume Strengths: ${(resumeData.strengths || []).join(", ") || "N/A"}\n`;
      profileContext += `Resume Weaknesses: ${(resumeData.weaknesses || []).join(", ") || "N/A"}\n`;
      profileContext += `Missing Skills: ${(resumeData.missingSkills || []).join(", ") || "N/A"}\n`;
    }
    if (matchData) {
      profileContext += `Matched Job Score: ${matchData.matchScore || "N/A"}%\n`;
      profileContext += `Skill Match: ${matchData.skillMatchPercentage || "N/A"}%\n`;
      if (matchData.missingSkillsFromJD) {
        profileContext += `Missing JD Skills: ${matchData.missingSkillsFromJD.join(", ")}\n`;
      }
    }
    if (roadmapData) {
      profileContext += `Career Goal: ${roadmapData.careerGoal || "N/A"}\n`;
      if (roadmapData.milestones) {
        profileContext += `Roadmap Milestones: ${roadmapData.milestones.map((m: any) => m.title).join(", ")}\n`;
      }
    }

    const promptText = `
      Please compile an interview preparation guide based on this candidate state:
      
      === Candidate Profile State ===
      ${profileContext || "Fresh Candidate (Target: Tech/Engineering focus)"}
      ===============================

      You must generate exactly 10 questions:
      - 5 Technical Questions (covering core sectors like DSA, OOP, SQL, REST APIs, System Design, or sector-equivalent fundamentals)
      - 3 Project-Based Questions (covering their listed projects, or hypothetical/roadmapped designs, like Web3, Hackathons, IoT, Full-stack apps)
      - 2 HR Questions (such as Tell me about yourself, Teamwork challenges, Career motivations)

      Provide the exact interview evaluation highlights for each.
    `;

    const interviewPrepResponseSchema = {
      type: Type.OBJECT,
      properties: {
        readinessScore: {
          type: Type.STRING,
          description: "Must be exactly one of: 'Beginner', 'Intermediate', or 'Strong'."
        },
        readinessExplanation: {
          type: Type.STRING,
          description: "A short 1-2 sentence explanation of why the candidate is given this readiness score and how they can level up."
        },
        questions: {
          type: Type.ARRAY,
          description: "Exactly 10 questions in total: 5 Technical, 3 Project-Based, and 2 HR.",
          items: {
            type: Type.OBJECT,
            properties: {
              category: {
                type: Type.STRING,
                description: "Must be exactly one of: 'Technical', 'Project-Based', or 'HR'."
              },
              subcategory: {
                type: Type.STRING,
                description: "Subcategory or specific theme like 'DSA', 'OOP', 'SQL', 'REST APIs', 'Web3', 'Tell me about yourself', 'Teamwork', etc."
              },
              question: {
                type: Type.STRING,
                description: "The interview question tailored to the candidate's profile."
              },
              whatInterviewerEvaluates: {
                type: Type.STRING,
                description: "A clear, concise 1-sentence description of what the interviewer evaluates/expects."
              }
            },
            required: ["category", "subcategory", "question", "whatInterviewerEvaluates"]
          }
        }
      },
      required: ["readinessScore", "readinessExplanation", "questions"]
    };

    const response = await callGeminiWithRetry("generate-interview-prep", () => ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: "application/json",
        responseSchema: interviewPrepResponseSchema
      }
    }));

    const parsedData = cleanAndParseJSON(response.text || "{}");
    return sendResponse(200, {
      success: true,
      data: parsedData
    }, "success");
  } catch (err: any) {
    if (isGeminiQuotaError(err)) {
      console.error("Gemini 429/RESOURCE_EXHAUSTED error propagated on /api/generate-interview-prep:", err);
      return sendResponse(429, {
        success: false,
        error: "Gemini quota limit reached. Please try again later."
      }, "quota_exceeded");
    }
    if (isGeminiUnavailableError(err)) {
      console.error("Gemini 503/UNAVAILABLE error propagated on /api/generate-interview-prep:", err);
      return sendResponse(503, {
        success: false,
        error: "Gemini service is temporarily busy. Please try again shortly."
      }, "unavailable");
    }
    console.error("Error generating interview prep guide:", err);
    return sendResponse(500, {
      success: false,
      error: err.message || "An unexpected error occurred during interview prep building on backend."
    }, "failed");
  }
});

// API endpoint for AI Career Coach Chat Agent
app.post("/api/career-coach-chat", async (req, res) => {
  try {
    const { messages, contextData } = req.body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        success: false,
        error: "Messages parameter is required."
      });
    }

    const ai = getAiClient();

    const systemInstruction = 
      "You are NextPath AI Career Coach, a friendly, professional, and tactical tech career mentor. " +
      "Your objective is to provide personalized, concrete, and highly actionable advice to engineering students and job-seekers. " +
      "Use ONLY the candidate metadata parameters provided (No full resumes, no mock files, no hallucinated info). " +
      "Provide clear advice on skills, resume optimization, ATS score, certifications, and preparation. " +
      "CRITICAL: Limit your responses to 155-245 words. Be direct, encourage the user, and use clear markdown formatting (bolding, short lists).";

    let profileText = "=== CANDIDATE PARAMETERS ===\n";
    if (contextData) {
      profileText += `- Resume Score: ${contextData.resumeScore || "N/A"}/100\n`;
      profileText += `- ATS Suitability: ${contextData.atsScore || "N/A"}\n`;
      profileText += `- Job Match Score: ${contextData.matchScore || "N/A"}%\n`;
      profileText += `- Interview Readiness: ${contextData.readinessScore || "N/A"}\n`;
      profileText += `- Strengths: ${(contextData.strengths || []).join(", ") || "N/A"}\n`;
      profileText += `- Focus Improvement Areas: ${(contextData.weaknesses || []).join(", ") || "N/A"}\n`;
      profileText += `- Tech Skill Gaps: ${(contextData.skillGaps || []).join(", ") || "N/A"}\n`;
      profileText += `- Key Credentials/Certifications: ${(contextData.certifications || []).join(", ") || "N/A"}\n`;
      profileText += `- Targeted Career Roadmap: ${contextData.roadmapSummary || "N/A"}\n`;
    }
    profileText += "============================\n";

    // Format chat history for prompt
    const chatTranscript = messages.map((m: any) => `${m.role === "user" ? "User" : "Coach"}: ${m.text}`).join("\n");

    const promptText = `
      Below is the candidate's structured context data. Use it to answer the user's latest query accurately:
      
      ${profileText}

      --- Conversation History ---
      ${chatTranscript}
      
      Coach:
    `;

    const response = await callGeminiWithRetry("career-coach-chat", () => ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: promptText,
      config: {
        systemInstruction: systemInstruction,
      }
    }));

    const responseText = response.text || "I'm sorry, I couldn't process that. How can I help you find your next career path?";

    return res.json({
      success: true,
      text: responseText
    });
  } catch (err: any) {
    if (isGeminiQuotaError(err)) {
      console.error("Gemini 429/RESOURCE_EXHAUSTED info on /api/career-coach-chat:", err);
      return res.status(429).json({
        success: false,
        error: "Gemini quota limit reached. Please try again later."
      });
    }
    if (isGeminiUnavailableError(err)) {
      return res.status(503).json({
        success: false,
        error: "Gemini service is temporarily busy. Please try again shortly."
      });
    }
    console.error("Error in Career Coach chat responder:", err);
    return res.status(500).json({
      success: false,
      error: err.message || "An unexpected error occurred in your Career Coach backend assistant."
    });
  }
});

// Catch-all fallthrough for any unmatched api routes so they always return JSON instead of static HTML
app.all("/api/*", (req, res) => {
  res.status(404).json({
    success: false,
    error: `API route not found: ${req.method} ${req.url}`
  });
});

// Global JSON error handling middleware to ensure all server-side uncaught routing/middleware exceptions are safely returned as API JSON rather than Express standard HTML
app.use((err: any, req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error("[GLOBAL EXPRESS ERROR]:", err);
  const status = err.status || err.statusCode || 500;
  res.status(status).json({
    error: err.message || "An unexpected error occurred during processing on the backend.",
    details: process.env.NODE_ENV !== "production" ? err.stack : undefined
  });
});

// Configure Vite middleware in development, or serve built client static assets in production
async function setupRouting() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server starting on http://localhost:${PORT}`);
  });
}

setupRouting();
