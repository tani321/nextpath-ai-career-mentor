import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Compass, 
  MapPin, 
  Award, 
  CheckCircle, 
  AlertCircle, 
  Sparkles, 
  TrendingUp, 
  BookOpen, 
  Calendar, 
  FileText, 
  Send,
  Loader2,
  ChevronRight,
  UserCheck,
  ShieldAlert,
  ArrowRight
} from "lucide-react";
import DownloadReportButton from "./DownloadReportButton";
import { useSessionData } from "../context/SessionContext";


interface RoadmapData {
  careerGoal: string;
  currentReadinessScore: number;
  topStrengths: string[];
  topSkillGaps: string[];
  learningRoadmap: {
    month1: {
      skillsToLearn: string[];
      practiceActivity: string;
    };
    month2: {
      skillsToLearn: string[];
      practiceActivity: string;
    };
    month3: {
      miniProject: {
        title: string;
        description: string;
      };
    };
    month4: {
      intermediateProject: {
        title: string;
        description: string;
      };
    };
    month5: {
      interviewPrep: string;
    };
  };
  recommendedCertifications: string[];
  estimatedInternshipReadiness: string;
}

interface CareerRoadmapProps {
  onNavigateToResume: () => void;
}

export default function CareerRoadmap({ onNavigateToResume }: CareerRoadmapProps) {
  const {
    analysisResult,
    roadmapData: roadmap,
    setRoadmapData: setRoadmap,
    roadmapTargetRole: targetRole,
    setRoadmapTargetRole: setTargetRole,
    useResumeGrounding,
    setUseResumeGrounding,
  } = useSessionData();

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const roles = [
    "Software Engineer",
    "AI Engineer",
    "Data Analyst",
    "Full Stack Developer",
    "Blockchain Developer"
  ];

  const hasAnalyzedResume = !!analysisResult;
  const analyzedResumeMeta = analysisResult ? {
    fileName: analysisResult.fileName || "resume.pdf",
    score: analysisResult.resumeScore || 70
  } : null;

  const handleGenerateRoadmap = async () => {
    setIsLoading(true);
    setError(null);
    setRoadmap(null);

    // Extract raw text if ground is requested and available
    let resumeText = "";
    if (useResumeGrounding && analysisResult) {
      resumeText = (analysisResult as any).fullExtractedText || (analysisResult as any).extractedTextSnippet || "";
    }

    try {
      const response = await fetch("/api/generate-roadmap", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          targetRole,
          resumeText
        })
      });

      const contentType = response.headers.get("content-type") || "";
      let rawText = "";
      try {
        rawText = await response.text();
      } catch {
        throw new Error("Unable to read response stream from the backend mentor API.");
      }

      const isHtml = contentType.toLowerCase().includes("text/html") || 
                     rawText.trim().startsWith("<!doctype") || 
                     rawText.trim().startsWith("<html");

      if (isHtml) {
        throw new Error("Gemini service is currently busy. Please try again in a few minutes.");
      }

      if (!response.ok) {
        let extMessage = "Failed to establish career roadmap recommendations.";
        try {
          const parsedErr = JSON.parse(rawText);
          extMessage = parsedErr.error || extMessage;
        } catch {
          extMessage = `Status query failed: Server responded with code ${response.status}`;
        }
        throw new Error(extMessage);
      }

      let parsedJSON: any;
      try {
        parsedJSON = JSON.parse(rawText);
      } catch {
        throw new Error("Received malformed JSON message from the advisor service.");
      }

      if (parsedJSON.success === false) {
        throw new Error(parsedJSON.error || "Gemini service is currently busy. Please try again in a few minutes.");
      }

      if (!parsedJSON.data) {
        throw new Error("Backend generated data structure is incomplete.");
      }

      setRoadmap(parsedJSON.data);
    } catch (err: any) {
      console.error("Roadmap generation client error:", err);
      // Ensure friendly user-centered message outputs as mandated by guidelines
      setError(err.message || "Something went wrong while formulating your career roadmap path. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-600 bg-emerald-50 border-emerald-100";
    if (score >= 60) return "text-indigo-600 bg-indigo-50 border-indigo-100";
    if (score >= 40) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-rose-600 bg-rose-50 border-rose-100";
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8" id="career-roadmap-root">
      
      {/* Introduction Banner & Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-6" id="roadmap-banner">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 rounded-md text-indigo-700 text-3xs font-extrabold tracking-widest uppercase font-mono">
              ROADMAP CO-PILOT
            </span>
            <span className="px-2 py-1 bg-pink-50 border border-pink-100 rounded text-pink-700 text-[10px] font-bold uppercase tracking-wider font-mono">
              VERSION 1 (MVP)
            </span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-800">
            Lightweight Career Roadmap Agent
          </h2>
          <p className="text-slate-500 text-xs sm:text-sm max-w-2xl leading-relaxed">
            Generate an interactive 5-month visual career and learning pathway matching our supported core engineering parameters. Fast, low-bandwidth, and securely targeted.
          </p>
        </div>
        <div className="flex items-center gap-2 font-mono text-3xs text-slate-400 bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>SESSION-ONLY RETENTION</span>
        </div>
      </div>

      {/* Inputs Section */}
      <div className="grid grid-cols-12 gap-6" id="roadmap-inputs">
        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-2xs" id="roadmap-control-card">
          <div className="space-y-4">
            <label className="block text-xs font-black uppercase tracking-wider text-slate-500" htmlFor="role-select">
              1. Choose Target Career Role
            </label>
            <div className="relative">
              <select
                id="role-select"
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full bg-slate-50 hover:bg-slate-100/70 border border-slate-200 hover:border-slate-350 text-slate-800 focus:text-slate-900 rounded-xl px-4 py-3 text-sm font-semibold transition-all cursor-pointer outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                {roles.map((role) => (
                  <option key={role} value={role}>
                    {role}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Resume Grounding Setup */}
          <div className="border-t border-slate-100 pt-6 space-y-4" id="resume-grounding-section">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-500">
              2. Resume Analysis Grounding
            </h4>
            
            {hasAnalyzedResume ? (
              <div className="space-y-3 bg-emerald-50/40 border border-emerald-100 p-4 rounded-xl" id="grounding-success-card">
                <div className="flex items-start gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600 mt-0.5" />
                  <div className="space-y-1">
                    <span className="block text-xs font-bold text-emerald-950">
                      Resume Detected
                    </span>
                    <span className="block text-3xs text-slate-500 truncate max-w-[210px] font-mono">
                      {analyzedResumeMeta?.fileName}
                    </span>
                    <span className="inline-block text-[10px] bg-emerald-100/60 text-emerald-800 px-1.5 py-0.5 rounded font-mono">
                      {analyzedResumeMeta?.score}% Suitability Score
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-emerald-100/50 flex items-center justify-between">
                  <label className="text-3xs text-slate-600 font-medium flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={useResumeGrounding}
                      onChange={(e) => setUseResumeGrounding(e.target.checked)}
                      className="rounded border-slate-355 text-indigo-650 focus:ring-indigo-500"
                    />
                    Use resume to ground advisor
                  </label>
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 border border-slate-150 p-4 rounded-xl space-y-3" id="grounding-missing-info">
                <div className="flex items-start gap-2.5 text-slate-500">
                  <FileText className="w-4 h-4 text-slate-400 mt-0.5" />
                  <p className="text-[11px] leading-relaxed">
                    No active analyzed resume detected in the current session. Grounding provides far higher precision.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onNavigateToResume}
                  className="w-full bg-white hover:bg-slate-100 border border-slate-200 hover:border-slate-350 text-indigo-600 font-bold text-3xs py-1.5 px-2 rounded-lg transition-all flex items-center justify-center gap-1"
                  id="btn-navigate-analyzer"
                >
                  Analyze Resume First <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            )}
          </div>

          {/* Trigger Button with standard error container inside control panel if needed */}
          <div className="border-t border-slate-100 pt-6">
            <button
              onClick={handleGenerateRoadmap}
              disabled={isLoading}
              className={`w-full py-3.5 px-4 rounded-xl font-bold text-sm tracking-tight flex items-center justify-center gap-2 transition-all ${
                isLoading 
                  ? "bg-slate-100 text-slate-400 cursor-not-allowed" 
                  : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-100"
              }`}
              id="btn-trigger-roadmap"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating Roadmap...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Generate Personalized Roadmap
                </>
              )}
            </button>
          </div>
        </div>

        {/* Results Container Block */}
        <div className="col-span-12 md:col-span-8 space-y-6" id="roadmap-results-column">
          
          <AnimatePresence mode="wait">
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="bg-rose-50 border border-rose-150 p-5 rounded-2xl flex gap-3.5 items-start"
                id="roadmap-error-card"
              >
                <ShieldAlert className="w-5 h-5 text-rose-600 mt-0.5 flex-shrink-0" />
                <div className="space-y-1">
                  <h4 className="text-xs font-black uppercase tracking-wider text-rose-950">
                    Generation Interrupted
                  </h4>
                  <p className="text-rose-900 text-xs sm:text-sm leading-relaxed">
                    {error}
                  </p>
                </div>
              </motion.div>
            )}

            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="bg-white rounded-2xl border border-slate-200 p-12 text-center flex flex-col items-center justify-center space-y-4"
                id="roadmap-loading-placeholder"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-4 border-indigo-100 border-t-indigo-600 animate-spin flex items-center justify-center" />
                  <Compass className="w-6 h-6 text-indigo-600 absolute top-5 left-5 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-slate-850">Formulating Career Pathways</h4>
                  <p className="text-slate-400 text-xs max-w-sm mx-auto">
                    Gemini AI is analyzing the role guidelines, skill gaps, and mapping out months 1 through 5 in a single low-latency call.
                  </p>
                </div>
              </motion.div>
            )}

            {!isLoading && !error && !roadmap && (
              <motion.div
                className="bg-white rounded-2xl border border-dashed border-slate-300 p-12 text-center flex flex-col items-center justify-center space-y-4"
                id="roadmap-default-empty"
              >
                <Compass className="w-12 h-12 text-slate-300" />
                <div className="space-y-1">
                  <h4 className="text-sm font-extrabold text-slate-600">Your Action Plan Awaits</h4>
                  <p className="text-slate-400 text-xs max-w-sm mx-auto">
                    Select your target engineering specialty from the panel on the left and trigger the agent to compile a comprehensive monthly curriculum.
                  </p>
                </div>
              </motion.div>
            )}

            {roadmap && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
                id="roadmap-data-view"
              >
                
                {/* Score and Core Attributes Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  {/* Readiness Card */}
                  <div className="sm:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between items-center text-center shadow-3xs">
                    <span className="text-3xs font-black uppercase tracking-wider text-slate-400">
                      CURRENT READINESS SCORE
                    </span>
                    <div className="my-3 relative flex items-center justify-center">
                      {/* Interactive Radial Look */}
                      <svg className="w-24 h-24 transform -rotate-90">
                        <circle className="text-slate-100" strokeWidth="6" stroke="currentColor" fill="transparent" r="38" cx="48" cy="48" />
                        <circle className="text-indigo-600" strokeWidth="6" strokeDasharray={2 * Math.PI * 38} strokeDashoffset={2 * Math.PI * 38 * (1 - Math.min(100, Math.max(0, roadmap.currentReadinessScore)) / 100)} strokeLinecap="round" stroke="currentColor" fill="transparent" r="38" cx="48" cy="48" />
                      </svg>
                      <span className="absolute text-xl font-black text-slate-800">
                        {roadmap.currentReadinessScore}%
                      </span>
                    </div>
                    <span className={`inline-block px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${getScoreColor(roadmap.currentReadinessScore)}`}>
                      {roadmap.currentReadinessScore >= 80 ? "Highly Prepared" : roadmap.currentReadinessScore >= 60 ? "Moderate" : "Building Foundations"}
                    </span>
                  </div>

                  {/* Highlights Summary */}
                  <div className="sm:col-span-8 bg-white rounded-2xl border border-slate-200 p-5 flex flex-col justify-between shadow-3xs">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[9px] uppercase tracking-wider">
                        <TrendingUp className="w-3.5 h-3.5 text-indigo-500" />
                        <span>QUALITATIVE OUTLOOK</span>
                      </div>
                      <h4 className="text-lg font-bold text-slate-850">
                        {roadmap.careerGoal}
                      </h4>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="text-slate-400">Internship Readiness Target: </span>
                        <strong className="text-slate-700 font-extrabold">{roadmap.estimatedInternshipReadiness}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Strengths & Skill Gaps */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Strengths Card */}
                  <div className="bg-slate-50 border border-slate-200/80 p-5 rounded-2xl space-y-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-md bg-emerald-500/10 flex items-center justify-center text-emerald-600">
                        <CheckCircle className="w-4 h-4" />
                      </div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                        Top Strengths (Grounding Match)
                      </h4>
                    </div>
                    <ul className="space-y-2">
                      {roadmap.topStrengths.map((st, idx) => (
                        <li key={idx} className="text-xs text-slate-600 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 flex-shrink-0" />
                          <span>{st}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Skill Gaps Card */}
                  <div className="bg-slate-50 border border-slate-200/80 p-5 rounded-2xl space-y-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-6 rounded-md bg-rose-500/10 flex items-center justify-center text-rose-600">
                        <AlertCircle className="w-4 h-4" />
                      </div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                        Critical Skill Gaps
                      </h4>
                    </div>
                    <ul className="space-y-2">
                      {roadmap.topSkillGaps.map((gap, idx) => (
                        <li key={idx} className="text-xs text-slate-600 flex items-start gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 flex-shrink-0" />
                          <span>{gap}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* 5 Month Learning Track Chronology */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-wider text-slate-400">
                    5-Month Custom Learning Curriculum
                  </h3>

                  <div className="space-y-4">
                    {/* Month 1: Foundation */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row gap-4 items-start shadow-3xs">
                      <div className="p-3 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl text-xs font-black tracking-normal uppercase shrink-0 min-w-[100px] text-center">
                        Month 1
                      </div>
                      <div className="space-y-2 flex-grow">
                        <h4 className="text-sm font-extrabold text-slate-800">Accelerated Core Skill Building</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {roadmap.learningRoadmap.month1.skillsToLearn.map((sk, index) => (
                            <span key={index} className="inline-block px-2 py-0.5 bg-slate-50 border border-slate-200 rounded text-[11px] font-mono text-slate-655">
                              {sk}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed pt-1">
                          <strong className="text-slate-700 font-semibold font-mono text-[10px]">PRACTICE EXERCISE:</strong> {roadmap.learningRoadmap.month1.practiceActivity}
                        </p>
                      </div>
                    </div>

                    {/* Month 2: Core */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row gap-4 items-start shadow-3xs">
                      <div className="p-3 bg-indigo-50 border border-indigo-100 text-indigo-700 rounded-xl text-xs font-black tracking-normal uppercase shrink-0 min-w-[100px] text-center">
                        Month 2
                      </div>
                      <div className="space-y-2 flex-grow">
                        <h4 className="text-sm font-extrabold text-slate-800">Advanced Integrations & Tooling</h4>
                        <div className="flex flex-wrap gap-1.5">
                          {roadmap.learningRoadmap.month2.skillsToLearn.map((sk, index) => (
                            <span key={index} className="inline-block px-2 py-0.5 bg-slate-50 border border-slate-200 rounded text-[11px] font-mono text-slate-655">
                              {sk}
                            </span>
                          ))}
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed pt-1">
                          <strong className="text-slate-700 font-semibold font-mono text-[10px]">PRACTICE EXERCISE:</strong> {roadmap.learningRoadmap.month2.practiceActivity}
                        </p>
                      </div>
                    </div>

                    {/* Month 3: Mini Project */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row gap-4 items-start shadow-3xs">
                      <div className="p-3 bg-violet-50 border border-violet-100 text-violet-700 rounded-xl text-xs font-black tracking-normal uppercase shrink-0 min-w-[100px] text-center">
                        Month 3
                      </div>
                      <div className="space-y-1.5 flex-grow">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-block px-1.5 py-0.5 bg-violet-100 text-violet-800 text-[9px] font-bold rounded uppercase tracking-wider font-mono">
                            MINI PROJECT FOCUS
                          </span>
                          <span className="text-slate-400 font-mono text-[10px]">|</span>
                          <strong className="text-slate-800 font-extrabold text-sm">{roadmap.learningRoadmap.month3.miniProject.title}</strong>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {roadmap.learningRoadmap.month3.miniProject.description}
                        </p>
                      </div>
                    </div>

                    {/* Month 4: Intermediate Project */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row gap-4 items-start shadow-3xs">
                      <div className="p-3 bg-violet-50 border border-violet-100 text-violet-700 rounded-xl text-xs font-black tracking-normal uppercase shrink-0 min-w-[100px] text-center">
                        Month 4
                      </div>
                      <div className="space-y-1.5 flex-grow">
                        <div className="flex items-center gap-1.5">
                          <span className="inline-block px-1.5 py-0.5 bg-violet-100 text-violet-800 text-[9px] font-bold rounded uppercase tracking-wider font-mono">
                            INTERMEDIATE PROJECT FOCUS
                          </span>
                          <span className="text-slate-400 font-mono text-[10px]">|</span>
                          <strong className="text-slate-800 font-extrabold text-sm">{roadmap.learningRoadmap.month4.intermediateProject.title}</strong>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {roadmap.learningRoadmap.month4.intermediateProject.description}
                        </p>
                      </div>
                    </div>

                    {/* Month 5: Interview Prep */}
                    <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row gap-4 items-start shadow-3xs">
                      <div className="p-3 bg-pink-50 border border-pink-100 text-pink-700 rounded-xl text-xs font-black tracking-normal uppercase shrink-0 min-w-[100px] text-center">
                        Month 5
                      </div>
                      <div className="space-y-1 lex-grow">
                        <span className="inline-block px-1.5 py-0.5 bg-pink-100 text-pink-800 text-[9px] font-bold rounded uppercase tracking-wider font-mono mb-1">
                          INTERVIEW PREP STRATEGY
                        </span>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {roadmap.learningRoadmap.month5.interviewPrep}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recommended Certifications */}
                {roadmap.recommendedCertifications && roadmap.recommendedCertifications.length > 0 && (
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-3xs">
                    <div className="flex items-center gap-2">
                      <Award className="w-5 h-5 text-indigo-500" />
                      <h4 className="text-xs font-black uppercase tracking-wider text-slate-700">
                        Highly Valued Industry Certifications
                      </h4>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {roadmap.recommendedCertifications.map((cert, index) => (
                        <div key={index} className="bg-slate-50 border border-slate-150 p-3.5 rounded-xl text-center space-y-1">
                          <Award className="w-4 h-4 text-amber-500 mx-auto" />
                          <span className="block text-xs font-bold text-slate-800 leading-snug">
                            {cert}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="pt-6 border-t border-slate-100 flex justify-center">
                  <DownloadReportButton context="roadmap" />
                </div>

              </motion.div>
            )}
          </AnimatePresence>

        </div>
      </div>

    </div>
  );
}
