import { useState } from "react";
import Home from "./components/Home";
import AssessmentForm from "./components/AssessmentForm";
import Dashboard from "./components/Dashboard";
import ResumeAnalyzer from "./components/ResumeAnalyzer";
import CareerRoadmap from "./components/CareerRoadmap";
import InterviewPrep from "./components/InterviewPrep";
import CareerCoach from "./components/CareerCoach";
import { UserProfile, AIAnalysisResult } from "./types";
import { Compass, GraduationCap, Github, Laptop, Info, AlertTriangle } from "lucide-react";

export default function App() {
  const [currentView, setCurrentView] = useState<"home" | "form" | "dashboard" | "resume" | "roadmap" | "interview-prep" | "career-coach">("home");
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [assessmentResult, setAssessmentResult] = useState<AIAnalysisResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleStartAssessment = () => {
    setCurrentView("form");
    setError(null);
  };

  const handleFormSubmit = async (userProfile: UserProfile) => {
    setIsLoading(true);
    setError(null);
    setProfile(userProfile);

    try {
      const url = "/api/analyze";
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ profile: userProfile }),
      });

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
        throw new Error("The AI career advisor service is currently busy or undergoing maintenance. Please try again in a few minutes.");
      }

      if (!contentType.toLowerCase().includes("application/json")) {
        throw new Error("The AI career advisor service is temporarily unavailable. Please try again in a few minutes.");
      }

      if (!response.ok) {
        let errorMsgFromResponse = "Failed to process career profile analysis.";
        try {
          const errorData = JSON.parse(rawBody);
          errorMsgFromResponse = errorData.error || errorMsgFromResponse;
        } catch {
          errorMsgFromResponse = `Server responded with status ${status}`;
        }
        throw new Error(errorMsgFromResponse);
      }

      let parsedResult: any;
      try {
        parsedResult = JSON.parse(rawBody);
      } catch (jsonErr) {
        throw new Error("Failed to parse backend JSON response.");
      }

      if (parsedResult && parsedResult.success === false) {
        throw new Error(parsedResult.error || "The AI advisor service is currently busy. Please try again in a few minutes.");
      }

      setAssessmentResult(parsedResult);
      setCurrentView("dashboard");
    } catch (err: any) {
      console.error("Failed to analyze career profile:", err);
      setError(
        err.message || 
        "Something went wrong while communicating with the AI Mentor. Please verify that the GEMINI_API_KEY has been set up securely in your environment secrets."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setProfile(null);
    setAssessmentResult(null);
    setCurrentView("home");
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 flex flex-col font-sans" id="app-root-container">
      {/* Top Professional Navigation Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100 shadow-3xs" id="main-header">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between" id="header-inner">
          <div 
            onClick={handleReset} 
            className="flex items-center gap-2.5 cursor-pointer hover:opacity-90 select-none group"
            id="brand-logo"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-md shadow-indigo-100 group-hover:scale-105 transition-transform">
              <Compass className="w-5.5 h-5.5" />
            </div>
            <div>
              <span className="block font-black text-slate-900 tracking-tight leading-none text-base md:text-lg">
                NEXTPATH
              </span>
              <span className="block text-3xs font-extrabold uppercase tracking-widest text-indigo-600 mt-0.5 leading-none">
                AI Career Mentor
              </span>
            </div>
          </div>
          
          <nav className="flex items-center gap-4 md:gap-6" id="header-links">
            <button
              onClick={handleReset}
              className={`text-slate-600 hover:text-slate-900 font-bold text-sm tracking-tight transition ${
                currentView === "home" ? "text-indigo-650 font-extrabold border-b-2 border-indigo-600 pb-0.5" : ""
              }`}
              id="h-link-home"
            >
              Home
            </button>
            <button
              onClick={() => {
                setError(null);
                setCurrentView("resume");
              }}
              className={`text-slate-600 hover:text-indigo-600 font-bold text-sm tracking-tight transition ${
                currentView === "resume" ? "text-indigo-655 font-extrabold border-b-2 border-indigo-600 pb-0.5" : ""
              }`}
              id="h-link-resume-nav"
            >
              Resume Analyzer
            </button>
            <button
              onClick={() => {
                setError(null);
                setCurrentView("roadmap");
              }}
              className={`text-slate-600 hover:text-indigo-600 font-bold text-sm tracking-tight transition ${
                currentView === "roadmap" ? "text-indigo-655 font-extrabold border-b-2 border-indigo-600 pb-0.5" : ""
              }`}
              id="h-link-roadmap-nav"
            >
              Career Roadmap
            </button>
            <button
              onClick={() => {
                setError(null);
                setCurrentView("interview-prep");
              }}
              className={`text-slate-600 hover:text-indigo-600 font-bold text-sm tracking-tight transition ${
                currentView === "interview-prep" ? "text-indigo-655 font-extrabold border-b-2 border-indigo-600 pb-0.5" : ""
              }`}
              id="h-link-interview-prep"
            >
              Interview Prep
            </button>
            <button
              onClick={() => {
                setError(null);
                setCurrentView("career-coach");
              }}
              className={`text-slate-600 hover:text-indigo-600 font-bold text-sm tracking-tight transition ${
                currentView === "career-coach" ? "text-indigo-655 font-extrabold border-b-2 border-indigo-600 pb-0.5" : ""
              }`}
              id="h-link-career-coach"
            >
              Career Coach
            </button>
            <button
              onClick={() => {
                setError(null);
                setCurrentView("form");
              }}
              className="bg-indigo-50 border border-indigo-100 hover:bg-indigo-100/70 text-indigo-700 font-bold text-xs px-4 py-2 rounded-lg transition-all"
              id="h-link-get-started"
            >
              Get Roadmapped
            </button>
          </nav>
        </div>
      </header>

      {/* Main Container Area */}
      <main className="flex-grow py-8" id="main-content-area">
        {/* Error Alert Display Block if API fails */}
        {error && (
          <div className="max-w-4xl mx-auto px-4 mb-8" id="error-alert-wrapper">
            <div className="bg-amber-50 border-2 border-amber-200 p-6 rounded-2xl flex flex-col md:flex-row gap-4 items-start" id="error-alert-box">
              <div className="p-3 bg-amber-100 rounded-xl text-amber-800 animate-bounce flex-shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-base font-extrabold text-amber-950 mb-1">AI Mentor Offline / Key Issue</h4>
                <p className="text-amber-900 text-sm leading-relaxed mb-4">
                  {error}
                </p>
                <div className="flex flex-col gap-2 bg-amber-100/50 p-4 rounded-xl text-xs md:text-sm text-slate-700 border border-amber-200/50">
                  <span className="font-bold block text-slate-800 mb-1">💡 Troubleshooting checklist:</span>
                  1. Double-check that your AI Studio **Settings &gt; Secrets** panel lists **GEMINI_API_KEY**.
                  <br />
                  2. Ensure your sandbox server is active. Try starting the assessment again.
                </div>
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={() => setError(null)}
                    className="px-4 py-2 bg-amber-200 hover:bg-amber-300 text-slate-900 text-xs font-bold rounded-lg transition"
                    id="btn-dismiss-error"
                  >
                    Dismiss Warning
                  </button>
                  <button
                    onClick={handleReset}
                    className="px-4 py-2 border border-slate-350 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-lg transition"
                    id="btn-error-go-home"
                  >
                    Back to Home
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View Router */}
        {currentView === "home" && (
          <Home 
            onStartAssessment={handleStartAssessment} 
            onStartResume={() => {
              setError(null);
              setCurrentView("resume");
            }}
          />
        )}

        {currentView === "resume" && (
          <ResumeAnalyzer />
        )}

        {currentView === "roadmap" && (
          <CareerRoadmap onNavigateToResume={() => {
            setError(null);
            setCurrentView("resume");
          }} />
        )}

        {currentView === "interview-prep" && (
          <InterviewPrep />
        )}

        {currentView === "career-coach" && (
          <CareerCoach />
        )}

        {currentView === "form" && (
          <AssessmentForm onSubmit={handleFormSubmit} isLoading={isLoading} />
        )}

        {currentView === "dashboard" && assessmentResult && profile && (
          <Dashboard result={assessmentResult} profile={profile} onReset={handleReset} />
        )}
      </main>

      {/* Styled Footer */}
      <footer className="bg-white border-t border-slate-100 py-8 text-center text-xs text-slate-400" id="main-footer">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4" id="footer-inner">
          <div className="flex items-center gap-2" id="footer-branding">
            <GraduationCap className="w-4 h-4 text-slate-400" />
            <span className="font-semibold text-slate-500">NextPath AI Career Mentor</span>
            <span className="text-slate-300">|</span>
            <span>Empowering Freshers & Engineering Students</span>
          </div>
          <div className="text-slate-400" id="footer-rights">
            &copy; {new Date().getFullYear()} NextPath. Curated for recruitment and skill building guidelines.
          </div>
        </div>
      </footer>
    </div>
  );
}
