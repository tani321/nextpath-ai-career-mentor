import { useState } from "react";
import { 
  Sparkles, 
  BrainCircuit, 
  GraduationCap, 
  Award, 
  HelpCircle, 
  Loader2, 
  ChevronRight, 
  CheckCircle,
  Briefcase,
  Layers,
  FileCheck,
  AlertCircle
} from "lucide-react";
import { useSessionData } from "../context/SessionContext";

interface PreparedQuestion {
  category: "Technical" | "Project-Based" | "HR";
  subcategory: string;
  question: string;
  whatInterviewerEvaluates: string;
}

interface InterviewPrepData {
  readinessScore: "Beginner" | "Intermediate" | "Strong";
  readinessExplanation: string;
  questions: PreparedQuestion[];
}

export default function InterviewPrep() {
  const {
    analysisResult,
    jobMatchResult,
    roadmapData,
    interviewPrepResult,
    setInterviewPrepResult
  } = useSessionData();

  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const hasInputs = !!(analysisResult || jobMatchResult || roadmapData);

  const handleGenerateQuestions = async () => {
    setIsLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/generate-interview-prep", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          resumeData: analysisResult,
          matchData: jobMatchResult,
          roadmapData: roadmapData,
        }),
      });

      const contentType = response.headers.get("content-type") || "";
      const isJson = contentType.includes("application/json");

      if (!response.ok) {
        let errText = "Failed to compile interview questions.";
        if (isJson) {
          try {
            const errJSON = await response.json();
            errText = errJSON.error || errText;
          } catch {}
        }
        throw new Error(errText);
      }

      if (!isJson) {
        throw new Error("Received invalid non-JSON response from server. Please try again.");
      }

      const resJSON = await response.json();
      if (resJSON.success && resJSON.data) {
        setInterviewPrepResult(resJSON.data);
      } else {
        throw new Error(resJSON.error || "An unexpected error occurred.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "An unexpected error during session processing appeared.");
    } finally {
      setIsLoading(false);
    }
  };

  // Helper helper to filter questions
  const getQuestionsByCat = (cat: "Technical" | "Project-Based" | "HR"): PreparedQuestion[] => {
    if (!interviewPrepResult?.questions) return [];
    return interviewPrepResult.questions.filter(
      (q: any) => q.category?.toLowerCase() === cat.toLowerCase()
    );
  };

  const getReadinessBadgeClass = (score?: string) => {
    switch (score) {
      case "Strong":
        return "bg-emerald-50 border-emerald-200 text-emerald-700 shadow-emerald-50/50";
      case "Intermediate":
        return "bg-amber-50 border-amber-200 text-amber-700 shadow-amber-50/50";
      default:
        return "bg-blue-50 border-blue-200 text-blue-700 shadow-blue-50/50";
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4" id="interview-prep-component">
      {/* Overview Cards */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-xs mb-8" id="interview-prep-hero">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6" id="interview-prep-hero-header">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-150 text-indigo-700 text-3xs font-black uppercase tracking-wider">
              <BrainCircuit className="w-3.5 h-3.5" />
              Interview Advisor
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">
              AI Interview Preparation
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xl">
              Equip yourself with realistic role-based mock questions designed directly around your parsed engineering skills, job descriptions, and personal roadmaps.
            </p>
          </div>
          
          <div className="flex-shrink-0 flex flex-wrap gap-2 md:flex-col" id="session-sources-indicator">
            <span className="text-4xs font-bold text-slate-400 uppercase tracking-widest text-left block mb-1">
              Activated Grounding Context
            </span>
            <div className="flex flex-wrap md:flex-col gap-1.5">
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-2xs font-semibold border ${
                analysisResult ? "bg-emerald-50/60 border-emerald-150 text-emerald-700" : "bg-slate-50 text-slate-300 border-slate-100 line-through"
              }`}>
                <FileCheck className="w-3 h-3" />
                Resume Audit
              </span>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-2xs font-semibold border ${
                jobMatchResult ? "bg-emerald-50/60 border-emerald-150 text-emerald-700" : "bg-slate-50 text-slate-300 border-slate-100 line-through"
              }`}>
                <Briefcase className="w-3 h-3" />
                Job Matching
              </span>
              <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-2xs font-semibold border ${
                roadmapData ? "bg-emerald-50/60 border-emerald-150 text-emerald-700" : "bg-slate-50 text-slate-300 border-slate-100 line-through"
              }`}>
                <Layers className="w-3 h-3" />
                Career Roadmap
              </span>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="mt-8 pt-6 border-t border-slate-50" id="interview-prep-action-panel">
          {errorMsg && (
            <div className="mb-4 p-4 rounded-xl bg-rose-50 border border-rose-155 text-rose-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {!hasInputs ? (
            <div className="bg-slate-50 rounded-2xl p-6 text-center text-slate-500 border border-slate-100" id="interview-prep-no-data">
              <HelpCircle className="w-10 h-10 mx-auto text-slate-300 mb-3" />
              <h3 className="font-bold text-slate-700 mb-1">No Session Content Detected</h3>
              <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                We design mock tests based on either an uploaded Resume or a verified Job Description. Please conduct a quick Resume Audit or Job Match comparison first to activate.
              </p>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4" id="generate-button-wrapper">
              <div className="text-left">
                <span className="block text-slate-700 font-bold text-sm">
                  Grounding state is ready for generation
                </span>
                <span className="block text-xs text-slate-400">
                  Ready to compile exactly 5 Technical, 3 Project, and 2 HR questions (10 total).
                </span>
              </div>
              <button
                onClick={handleGenerateQuestions}
                disabled={isLoading}
                className="w-full sm:w-auto px-6 py-3 rounded-xl font-black text-sm tracking-tight text-white bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 transition duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-indigo-100 disabled:opacity-50 disabled:cursor-not-allowed"
                id="btn-generate-interview-questions"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating Preparations...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Generate Interview Questions
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Generated Content Results */}
      {interviewPrepResult && (
        <div className="space-y-8 animate-fade-in" id="interview-prep-results">
          
          {/* Readiness Score Card */}
          <div className="bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-xs" id="readiness-score-box">
            <div className="flex items-start gap-4">
              <div className={`p-4 rounded-2xl border-2 text-center flex-shrink-0 min-w-[120px] shadow-xs ${getReadinessBadgeClass(interviewPrepResult.readinessScore)}`}>
                <Award className="w-6 h-6 mx-auto mb-1 animate-pulse" />
                <span className="block text-3xs font-extrabold uppercase tracking-widest leading-none">Readiness</span>
                <span className="block text-lg font-black tracking-tight mt-1">{interviewPrepResult.readinessScore}</span>
              </div>
              <div className="space-y-1.5">
                <h3 className="font-extrabold text-slate-800 text-sm md:text-base">
                  Interview Readiness Overview
                </h3>
                <p className="text-slate-500 text-xs md:text-sm leading-relaxed">
                  {interviewPrepResult.readinessExplanation}
                </p>
                <div className="flex items-center gap-1.5 text-3xs text-slate-400">
                  <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                  Calculated from live profile content in current active session.
                </div>
              </div>
            </div>
          </div>

          {/* Section 1: Technical Questions */}
          <div className="space-y-4" id="tech-questions-section">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-6 rounded bg-indigo-600" />
              <h2 className="text-base font-black text-slate-900 tracking-tight uppercase">
                Technical Mock Questions (5)
              </h2>
            </div>
            
            <div className="grid grid-cols-1 gap-4">
              {getQuestionsByCat("Technical").map((q, idx) => (
                <div key={idx} className="bg-white border border-slate-100 hover:border-slate-150 p-5 rounded-2xl transition duration-150 shadow-3xs" id={`tech-q-${idx}`}>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <div className="space-y-2 flex-grow">
                      <div>
                        {q.subcategory && (
                          <span className="inline-block px-2 py-0.5 rounded text-4xs font-extrabold bg-indigo-50/50 text-indigo-700 border border-indigo-100/50 uppercase tracking-wider mb-1.5">
                            {q.subcategory}
                          </span>
                        )}
                        <h4 className="font-extrabold text-slate-800 text-sm leading-snug">
                          {q.question}
                        </h4>
                      </div>
                      <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100/50 text-slate-500">
                        <span className="block text-4xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                          What is Evaluated
                        </span>
                        <p className="text-xs leading-normal">
                          {q.whatInterviewerEvaluates}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Project-Based Questions */}
          <div className="space-y-4" id="project-questions-section">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-6 rounded bg-violet-600" />
              <h2 className="text-base font-black text-slate-900 tracking-tight uppercase">
                Project-Based Mock Questions (3)
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {getQuestionsByCat("Project-Based").map((q, idx) => (
                <div key={idx} className="bg-white border border-slate-100 hover:border-slate-150 p-5 rounded-2xl transition duration-150 shadow-3xs" id={`project-q-${idx}`}>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-violet-50 text-violet-700 text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <div className="space-y-2 flex-grow">
                      <div>
                        {q.subcategory && (
                          <span className="inline-block px-2 py-0.5 rounded text-4xs font-extrabold bg-violet-50/50 text-violet-700 border border-violet-100/50 uppercase tracking-wider mb-1.5">
                            {q.subcategory}
                          </span>
                        )}
                        <h4 className="font-extrabold text-slate-800 text-sm leading-snug">
                          {q.question}
                        </h4>
                      </div>
                      <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100/50 text-slate-500">
                        <span className="block text-4xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                          What is Evaluated
                        </span>
                        <p className="text-xs leading-normal">
                          {q.whatInterviewerEvaluates}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: HR Questions */}
          <div className="space-y-4" id="hr-questions-section">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-6 rounded bg-rose-600" />
              <h2 className="text-base font-black text-slate-900 tracking-tight uppercase">
                HR / Behavioral Mock Questions (2)
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {getQuestionsByCat("HR").map((q, idx) => (
                <div key={idx} className="bg-white border border-slate-100 hover:border-slate-150 p-5 rounded-2xl transition duration-150 shadow-3xs" id={`hr-q-${idx}`}>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-lg bg-rose-50 text-rose-700 text-xs font-extrabold flex items-center justify-center flex-shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <div className="space-y-2 flex-grow">
                      <div>
                        {q.subcategory && (
                          <span className="inline-block px-2 py-0.5 rounded text-4xs font-extrabold bg-rose-50/50 text-rose-700 border border-rose-100/50 uppercase tracking-wider mb-1.5">
                            {q.subcategory}
                          </span>
                        )}
                        <h4 className="font-extrabold text-slate-800 text-sm leading-snug">
                          {q.question}
                        </h4>
                      </div>
                      <div className="p-3 bg-slate-50/60 rounded-xl border border-slate-100/50 text-slate-500">
                        <span className="block text-4xs font-extrabold text-slate-400 uppercase tracking-wider mb-1">
                          What is Evaluated
                        </span>
                        <p className="text-xs leading-normal">
                          {q.whatInterviewerEvaluates}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
