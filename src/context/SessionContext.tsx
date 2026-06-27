import React, { createContext, useContext, useState, ReactNode } from "react";
import { ResumeAnalysisResult, JobMatchResult } from "../types";

export interface SessionContextType {
  // Resume Analyzer state
  targetRole: string;
  setTargetRole: (role: string) => void;
  uploadedFile: { name: string; size: string; type: string } | null;
  setUploadedFile: (file: { name: string; size: string; type: string } | null) => void;
  rawFile: File | null;
  setRawFile: (file: File | null) => void;
  analysisResult: ResumeAnalysisResult | null;
  setAnalysisResult: (result: ResumeAnalysisResult | null) => void;
  analysisProgress: number;
  setAnalysisProgress: (progress: number) => void;
  analysisStatus: string;
  setAnalysisStatus: (status: string) => void;
  errorMsg: string;
  setErrorMsg: (msg: string) => void;

  // Job Matcher state
  jobMatchResult: JobMatchResult | null;
  setJobMatchResult: (result: JobMatchResult | null) => void;

  // Career Roadmap state
  roadmapData: any | null;
  setRoadmapData: (data: any | null) => void;
  roadmapTargetRole: string;
  setRoadmapTargetRole: (role: string) => void;
  useResumeGrounding: boolean;
  setUseResumeGrounding: (use: boolean) => void;

  // Interview Prep state
  interviewPrepResult: any | null;
  setInterviewPrepResult: (result: any | null) => void;

  // Career Coach state
  coachChatHistory: Array<{ role: "user" | "model"; text: string }>;
  setCoachChatHistory: (history: Array<{ role: "user" | "model"; text: string }>) => void;

  // Global Clean State Reset
  resetAll: () => void;
}

const SessionContext = createContext<SessionContextType | undefined>(undefined);

export function SessionProvider({ children }: { children: ReactNode }) {
  // Resume state
  const [targetRole, setTargetRole] = useState<string>("Software Engineering");
  const [uploadedFile, setUploadedFile] = useState<{ name: string; size: string; type: string } | null>(null);
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [analysisResult, setAnalysisResult] = useState<ResumeAnalysisResult | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState<number>(0);
  const [analysisStatus, setAnalysisStatus] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");

  // Match state
  const [jobMatchResult, setJobMatchResult] = useState<JobMatchResult | null>(null);

  // Roadmap state
  const [roadmapData, setRoadmapData] = useState<any | null>(null);
  const [roadmapTargetRole, setRoadmapTargetRole] = useState<string>("Software Engineer");
  const [useResumeGrounding, setUseResumeGrounding] = useState<boolean>(true);

  // Interview Prep state
  const [interviewPrepResult, setInterviewPrepResult] = useState<any | null>(null);

  // Career Coach state
  const [coachChatHistory, setCoachChatHistory] = useState<Array<{ role: "user" | "model"; text: string }>>([]);

  const resetAll = () => {
    setTargetRole("Software Engineering");
    setUploadedFile(null);
    setRawFile(null);
    setAnalysisResult(null);
    setAnalysisProgress(0);
    setAnalysisStatus("");
    setErrorMsg("");
    setJobMatchResult(null);
    setRoadmapData(null);
    setRoadmapTargetRole("Software Engineer");
    setUseResumeGrounding(true);
    setInterviewPrepResult(null);
    setCoachChatHistory([]);
  };

  return (
    <SessionContext.Provider
      value={{
        targetRole,
        setTargetRole,
        uploadedFile,
        setUploadedFile,
        rawFile,
        setRawFile,
        analysisResult,
        setAnalysisResult,
        analysisProgress,
        setAnalysisProgress,
        analysisStatus,
        setAnalysisStatus,
        errorMsg,
        setErrorMsg,
        jobMatchResult,
        setJobMatchResult,
        roadmapData,
        setRoadmapData,
        roadmapTargetRole,
        setRoadmapTargetRole,
        useResumeGrounding,
        setUseResumeGrounding,
        interviewPrepResult,
        setInterviewPrepResult,
        coachChatHistory,
        setCoachChatHistory,
        resetAll,
      }}
    >
      {children}
    </SessionContext.Provider>
  );
}

export function useSessionData() {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSessionData must be used within a SessionProvider");
  }
  return context;
}
