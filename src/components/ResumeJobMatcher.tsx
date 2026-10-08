import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  ChevronRight, 
  Trash2, 
  RefreshCw, 
  Info,
  Briefcase,
  Star,
  Award,
  Terminal,
  Percent,
  BookOpen
} from "lucide-react";
import { JobMatchResult } from "../types";
import DownloadReportButton from "./DownloadReportButton";
import { useSessionData } from "../context/SessionContext";


interface ResumeJobMatcherProps {
  rawFile: File | null;
  onFileSelected: (file: File | null) => void;
}

export default function ResumeJobMatcher({ rawFile, onFileSelected }: ResumeJobMatcherProps) {
  const { jobMatchResult: matchResult, setJobMatchResult: setMatchResult } = useSessionData();

  const [jobDesc, setJobDesc] = useState("");
  const [isMatching, setIsMatching] = useState(false);
  const [matchProgress, setMatchProgress] = useState(0);
  const [matchStatus, setMatchStatus] = useState("");
  const [matchError, setMatchError] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag-and-drop file support for Resume matcher
  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragEnter = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    setMatchError("");

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setMatchError("");
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndSetFile(files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      setMatchError("Please upload a valid PDF file. Other resume formats are currently restricted.");
      return;
    }
    onFileSelected(file);
  };

  const removeFile = () => {
    onFileSelected(null);
    setMatchResult(null);
  };

  const triggerFileUploadClick = () => {
    fileInputRef.current?.click();
  };

  // Base64 helper for PDF uploads
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        const base64 = result.split(",")[1];
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const runComparativeMatching = async () => {
    if (!rawFile) {
      setMatchError("Please upload your resume file (PDF) to initiate the comparative analysis.");
      return;
    }

    if (!jobDesc || !jobDesc.trim()) {
      setMatchError("The job description field is empty. Please paste the job description to match against your resume.");
      return;
    }

    setIsMatching(true);
    setMatchProgress(10);
    setMatchStatus("Staging PDF document streams...");
    setMatchError("");

    // Simulate stepping progress through latency phases
    let currentProgress = 10;
    const progressInterval = setInterval(() => {
      if (currentProgress < 90) {
        currentProgress += Math.floor(Math.random() * 8) + 4;
        setMatchProgress(Math.min(90, currentProgress));
        
        if (currentProgress > 75) {
          setMatchStatus("Formulating suggested interview questions...");
        } else if (currentProgress > 50) {
          setMatchStatus("Checking resume keywords against job requirements...");
        } else if (currentProgress > 30) {
          setMatchStatus("Analyzing technological match and gap alignments...");
        } else {
          setMatchStatus("Extracting raw resume text...");
        }
      }
    }, 320);

    try {
      const pdfBase64 = await fileToBase64(rawFile);
      
      const url = "/api/match-resume";
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          pdfBase64: pdfBase64,
          jobDescription: jobDesc,
          fileName: rawFile.name
        })
      });

      clearInterval(progressInterval);

      // Validate and log before calling response.json()
      const status = response.status;
      const contentType = response.headers.get("content-type") || "";
      let rawBody = "";
      try {
        const responseClone = response.clone();
        rawBody = await responseClone.text();
      } catch (cloneErr) {
        rawBody = "[Failed to capture response body stream]";
      }

      const bodySample = rawBody.substring(0, 500);

      console.log(`[API REQUEST LOG] URL: ${url}`);
      console.log(`[API RESPONSE LOG] Status: ${status}`);
      console.log(`[API RESPONSE LOG] Content-Type: ${contentType}`);
      console.log(`[API RESPONSE LOG] Body Sample (first 500 chars):\n${bodySample}`);

      const isHtml = contentType.toLowerCase().includes("text/html") || 
                     bodySample.trim().startsWith("<!doctype") || 
                     bodySample.trim().startsWith("<html");

      if (isHtml) {
        throw new Error("The AI match service is currently busy or undergoing maintenance. Please try again in a few minutes.");
      }

      if (!contentType.toLowerCase().includes("application/json")) {
        throw new Error("The AI match service is temporarily unavailable. Please try again in a few minutes.");
      }

      if (!response.ok) {
        let errorMsgFromResponse = "Failed to process comparative analysis.";
        try {
          const errorData = JSON.parse(rawBody);
          errorMsgFromResponse = errorData.error || errorMsgFromResponse;
        } catch {
          errorMsgFromResponse = `Server responded with status ${status}`;
        }
        throw new Error(errorMsgFromResponse);
      }

      let matchData;
      try {
        matchData = JSON.parse(rawBody);
      } catch (jsonErr) {
        throw new Error("Failed to parse backend JSON response.");
      }

      if (matchData && matchData.success === false) {
        throw new Error(matchData.error || "The AI match service is currently busy. Please try again in a few minutes.");
      }
      
      setMatchProgress(100);
      setMatchStatus("Comparative analysis completed successfully!");

      setTimeout(() => {
        setMatchResult(matchData);
        setIsMatching(false);
      }, 500);

    } catch (err: any) {
      clearInterval(progressInterval);
      console.error("Comparative match failed:", err);
      setMatchError(err.message || "An unexpected error occurred while communicating with Gemini AI.");
      setIsMatching(false);
    }
  };

  const getHiringBadgeStyle = (readiness: string) => {
    switch (readiness) {
      case "Strong Match":
        return "text-emerald-700 bg-emerald-50 border-emerald-100";
      case "Moderate Match":
        return "text-indigo-700 bg-indigo-50 border-indigo-100";
      case "Weak Match":
      default:
        return "text-rose-700 bg-rose-50 border-rose-100";
    }
  };

  return (
    <div className="space-y-8 mt-12 pt-12 border-t border-slate-200" id="resume-job-matcher-section">
      
      {/* Header card for Matcher */}
      <div className="bg-slate-950 rounded-2xl border border-slate-900 p-6 shadow-md text-white flex flex-col md:flex-row md:items-center justify-between gap-6" id="matcher-header-card">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded text-[9px] font-bold uppercase tracking-widest text-indigo-300">
              NEW SERVICE
            </span>
            <span className="px-2 py-0.5 bg-teal-500/10 border border-teal-500/20 rounded text-[9px] font-bold uppercase tracking-widest text-teal-300">
              GEMINI PRO DIRECT
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-400" />
            Resume vs Job Description Matcher
          </h2>
          <p className="text-slate-400 text-xs max-w-2xl leading-relaxed">
            Directly benchmark your candidate resume PDF against any target tech Job Description. Our algorithms verify overlap, detect hidden skill exclusions, extract missing ATS terms, and propose direct action steps in seconds.
          </p>
        </div>
      </div>

      {/* Grid Inputs panel */}
      <div className="grid grid-cols-12 gap-5" id="matcher-inputs-box">
        
        {/* Upload Resume left bento block */}
        <div className="col-span-12 md:col-span-5 bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-between" id="matcher-bento-file-stager">
          <div className="space-y-4">
            <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-100 pb-2">
              <FileText className="w-4 h-4 text-indigo-600" />
              1. Resume Intake
            </h3>
            
            {rawFile ? (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3" id="matcher-linked-cv-pill">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="text-xs font-bold text-slate-750 truncate" id="matcher-staged-filename">
                        {rawFile.name}
                      </p>
                      <p className="text-[10px] text-indigo-600 font-extrabold flex items-center gap-1 mt-0.5">
                        <span className="inline-block w-1.5 h-1.5 rounded-full bg-indigo-600 animate-ping"></span>
                        Linked to Canvas Upload
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={removeFile}
                    className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition"
                    title="Remove staged file"
                    id="matcher-btn-clear-cv"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDragOver={handleDragOver}
                onDragEnter={handleDragEnter}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={triggerFileUploadClick}
                className={`h-48 border-2 border-dashed rounded-xl flex flex-col items-center justify-center p-4 text-center cursor-pointer transition-all ${
                  isDragging
                    ? "border-indigo-500 bg-indigo-50/50"
                    : "border-slate-300 hover:border-slate-400 bg-slate-50/40 hover:bg-slate-50/90"
                }`}
                id="matcher-dropzone-embed"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  accept=".pdf"
                  className="hidden"
                />
                <Upload className="w-8 h-8 text-indigo-500 mb-2" />
                <p className="text-xs font-bold text-slate-755 mb-1">
                  Drag and drop your Resume PDF
                </p>
                <p className="text-[10px] text-slate-400 pb-3">Only .PDF documents accepted</p>
                <button
                  type="button"
                  className="px-3 py-1.5 bg-white border border-slate-200 text-slate-700 font-bold text-[10px] rounded-md shadow-xs active:scale-95 transition"
                >
                  Locate Resume File
                </button>
              </div>
            )}
            
            <p className="text-[11px] text-slate-450 leading-relaxed italic">
              *If you have already uploaded a PDF in the Resume Auditor above, it has automatically been linked here for convenience.
            </p>
          </div>
          
          <div className="pt-4 mt-4 border-t border-slate-100 flex items-center gap-1 text-[10px] text-slate-400 font-medium">
            <Info className="w-3.5 h-3.5 text-indigo-505" />
            Temporary parsing structures are flushed on finish.
          </div>
        </div>

        {/* Job description input right bento block */}
        <div className="col-span-12 md:col-span-7 bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-between" id="matcher-bento-jd-input">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-indigo-600" />
                2. Target Job Description Content
              </h3>
              <span className="text-[10px] text-slate-450 font-mono">
                {jobDesc.length} characters
              </span>
            </div>
            
            <textarea
              value={jobDesc}
              onChange={(e) => {
                setJobDesc(e.target.value);
                if (matchError && e.target.value.trim()) {
                  setMatchError("");
                }
              }}
              placeholder="Paste the full job posting, roles, expectations, and requested developer stack terms here directly..."
              className="w-full h-44 p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-slate-700 text-xs placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-sans leading-relaxed resize-none"
              id="matcher-paste-jd-textarea"
            />
          </div>

          <div className="mt-4 flex flex-col sm:flex-row items-center gap-3">
            <button
              onClick={runComparativeMatching}
              disabled={isMatching || !rawFile || !jobDesc.trim()}
              className="w-full sm:w-auto px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition duration-150 shadow-sm"
              id="matcher-btn-trigger-matching"
            >
              {isMatching ? "Running Analysis..." : "Analyze Match"}
            </button>
            <div className="text-[10px] text-slate-400">
              Checks keyword frequencies, education requirements & experience alignment.
            </div>
          </div>

        </div>

      </div>

      {matchError && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-xl text-rose-600 text-xs font-medium flex items-start gap-2 max-w-4xl" id="matcher-local-error">
          <AlertCircle className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
          <div className="space-y-1">
            <p className="font-bold">Match Verification Blocked</p>
            <p className="leading-relaxed">{matchError}</p>
          </div>
        </div>
      )}

      {/* Loading indicator state */}
      <AnimatePresence>
        {isMatching && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            className="p-6 bg-slate-900 text-white rounded-2xl flex flex-col justify-center border border-slate-800"
            id="matcher-loading-screen"
          >
            <div className="flex justify-between items-center mb-3">
              <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-2">
                <RefreshCw className="w-4 h-4 animate-spin text-indigo-400" />
                {matchStatus}
              </span>
              <span className="text-xs font-mono font-bold text-slate-350">{matchProgress}%</span>
            </div>
            
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800/60 p-[1px]">
              <div 
                className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full rounded-full transition-all duration-300"
                style={{ width: `${matchProgress}%` }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MATCH RESULTS DASHBOARD GRID */}
      {matchResult && !isMatching && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
          id="matcher-results-dashboard"
        >
          
          <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
            <Sparkles className="w-4 h-4 text-indigo-600" />
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest">
              AI Job Mapping Assessment Report
            </h3>
          </div>

          <div className="grid grid-cols-12 gap-4" id="matcher-metrics-grid">
            
            {/* Overall score gauge card */}
            <div className="col-span-12 sm:col-span-6 md:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between" id="matcher-bento-score-overall">
              <div>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Overall Match Score</h3>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-4xl font-extrabold tracking-tight text-slate-850">
                    {matchResult.overallMatchScore}%
                  </span>
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${matchResult.overallMatchScore}%` }} 
                  />
                </div>
                <div className="flex items-center gap-1.5 mt-3">
                  <span className="text-[10px] text-slate-400 font-medium">Hiring Readiness:</span>
                  <span className={`px-2 py-0.5 text-[9px] font-extrabold uppercase rounded border ${getHiringBadgeStyle(matchResult.hiringReadiness)}`} id="matcher-readiness-badge">
                    {matchResult.hiringReadiness}
                  </span>
                </div>
              </div>
            </div>

            {/* ATS Score check */}
            <div className="col-span-12 sm:col-span-6 md:col-span-4 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between" id="matcher-bento-score-ats">
              <div>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">ATS Optimization Rate</h3>
                <div className="flex items-baseline gap-1 mt-1">
                  <span className="text-4xl font-extrabold tracking-tight text-slate-800">
                    {matchResult.atsMatchScore}%
                  </span>
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${matchResult.atsMatchScore}%` }} 
                  />
                </div>
                <p className="text-[9px] text-slate-500 mt-2.5 font-medium leading-relaxed">
                  Reflects parsing density and semantic mapping layout for automatic screen sweeps.
                </p>
              </div>
            </div>

            {/* Additional parameters validation */}
            <div className="col-span-12 sm:col-span-12 md:col-span-4 bg-slate-900 text-white p-5 rounded-2xl shadow-xs flex flex-col justify-between" id="matcher-bento-score-specifics">
              <div>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Alignment Diagnostics</h3>
                
                <div className="space-y-2.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Percent className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      Skills Fit Rate:
                    </span>
                    <span className="font-extrabold text-indigo-300">{matchResult.skillMatchPercentage}%</span>
                  </div>
                  
                  <div className="flex justify-between items-start text-xs pt-2 border-t border-slate-800">
                    <span className="text-slate-400 flex items-center gap-1 shrink-0">
                      <Star className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      Experience:
                    </span>
                    <span className="font-bold text-slate-100 text-right truncate pl-2" title={matchResult.experienceMatchRating}>
                      {matchResult.experienceMatchRating}
                    </span>
                  </div>

                  <div className="flex justify-between items-start text-xs pt-2 border-t border-slate-800">
                    <span className="text-slate-400 flex items-center gap-1 shrink-0">
                      <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      Education:
                    </span>
                    <span className="font-bold text-slate-100 text-right truncate pl-2" title={matchResult.educationMatchRating}>
                      {matchResult.educationMatchRating}
                    </span>
                  </div>
                </div>
              </div>
            </div>

          </div>

          <div className="grid grid-cols-12 gap-4" id="matcher-strengths-gaps-box">
            
            {/* STRENGTHS */}
            <div className="col-span-12 md:col-span-6 bg-white border border-slate-200 p-6 rounded-2xl" id="matcher-bento-strengths">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <CheckCircle className="w-4.5 h-4.5 text-emerald-600 shrink-0" />
                ✓ Met Requirements & Strengths
              </h3>
              <p className="text-[11px] text-slate-500 mb-3 leading-relaxed">
                Skills and experiences in your resume matching the target job description:
              </p>
              <div className="space-y-2.5">
                {matchResult.strengths && matchResult.strengths.length > 0 ? (
                  matchResult.strengths.map((str, index) => (
                    <div key={index} className="p-3 bg-emerald-50/40 border border-emerald-100 rounded-xl text-xs text-slate-700 flex items-start gap-2.5">
                      <span className="text-emerald-700 font-bold shrink-0 mt-0.5">✓</span>
                      <span className="font-medium leading-relaxed">{str}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-6 text-slate-400 italic text-xs">
                    No explicit overlaps matched. Consider aligning task descriptors.
                  </div>
                )}
              </div>
            </div>

            {/* GAPS (MISSING SKILLS & KEYWORDS) */}
            <div className="col-span-12 md:col-span-6 bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-between" id="matcher-bento-gaps">
              <div className="space-y-5">
                
                <div>
                  <h3 className="text-xs font-extrabold text-rose-700 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                    <AlertCircle className="w-4.5 h-4.5 text-rose-600 shrink-0" />
                    ✗ Missing Skills & Technologies
                  </h3>
                  <p className="text-[11px] text-slate-500 mb-2 leading-relaxed">
                    Skills highlighted in the job description but absent from your resume:
                  </p>
                  
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {matchResult.missingSkills && matchResult.missingSkills.length > 0 ? (
                      matchResult.missingSkills.map((skill, index) => (
                        <span key={index} className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 text-rose-700 rounded-lg text-xs font-bold border border-rose-100" id={`missing-skill-${index}`}>
                          <span className="text-rose-550">✗</span>
                          {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-emerald-600 font-bold">None! Excellent resume technical coverage.</span>
                    )}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100">
                  <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                    Required ATS Keywords
                  </h3>
                  <p className="text-[11px] text-slate-500 mb-2 leading-relaxed">
                    Add these terms in context to trigger algorithmic keywords matching:
                  </p>
                  
                  <div className="flex flex-wrap gap-1.5">
                    {matchResult.missingKeywords && matchResult.missingKeywords.length > 0 ? (
                      matchResult.missingKeywords.map((kw, index) => (
                        <span key={index} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[11px] font-semibold font-mono border border-slate-200" id={`missing-kw-${index}`}>
                          {kw}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-green-600 font-semibold">Perfect keyword weight.</span>
                    )}
                  </div>
                </div>

              </div>
            </div>

          </div>

          <div className="grid grid-cols-12 gap-4" id="matcher-improvements-interviews-box">
            
            {/* RECOMMENDED ACTIONS */}
            <div className="col-span-12 md:col-span-7 bg-white border border-slate-200 p-6 rounded-2xl" id="matcher-bento-improvements">
              <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <Terminal className="w-4.5 h-4.5 text-indigo-600 shrink-0" />
                Recommended Improvements
              </h3>
              <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
                Specific structural adjustments and keyword placements to significantly elevate your match metrics:
              </p>
              
              <div className="space-y-3">
                {matchResult.recommendedImprovements && matchResult.recommendedImprovements.length > 0 ? (
                  matchResult.recommendedImprovements.map((improvement, index) => (
                    <div key={index} className="bg-slate-50 border border-slate-200 p-3.5 rounded-xl flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed font-medium">
                      <ChevronRight className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
                      <span>{improvement}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-4 text-slate-400 text-xs italic">
                    Resume is already highly tailored for this profile.
                  </div>
                )}
              </div>
            </div>

            {/* INTERVIEW FOCUS AREAS */}
            <div className="col-span-12 md:col-span-5 bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-between" id="matcher-bento-focus">
              <div>
                <h3 className="text-xs font-extrabold text-slate-800 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <BookOpen className="w-4.5 h-4.5 text-indigo-650 shrink-0" />
                  Interview Focus Areas
                </h3>
                <p className="text-[11px] text-slate-500 mb-4 leading-relaxed">
                  Key technological concepts, libraries, and architecture styles you should study for this particular role interview:
                </p>
                
                <ul className="space-y-2.5">
                  {matchResult.interviewFocusAreas && matchResult.interviewFocusAreas.length > 0 ? (
                    matchResult.interviewFocusAreas.map((area, index) => (
                      <li key={index} className="flex items-start gap-2 text-xs text-slate-600 leading-normal font-semibold">
                        <span className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-1.5 shrink-0" />
                        <span>{area}</span>
                      </li>
                    ))
                  ) : (
                    <p className="text-center py-4 text-slate-400 text-xs italic">No specific subject focus gaps diagnosed.</p>
                  )}
                </ul>
              </div>
            </div>

          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-center">
            <DownloadReportButton context="match" />
          </div>

        </motion.div>
      )}

    </div>
  );
}
