export interface UserProfile {
  fullName: string;
  degree: string;
  branch: string;
  yearOfStudy: string;
  skills: string; // Comma separated list
  projects: string; // Description of existing projects
  certifications: string; // Comma separated list of existing certs
  interests: string[]; // Select multiple from predefined list
  careerGoals: string; // Specific goals/aspirations
}

export interface RecommendedPath {
  pathName: string;
  matchScore: number; // 0 to 100
  whyMatch: string;
  demandLevel: 'High' | 'Medium' | 'Very High';
}

export interface RoadmapPhase {
  phase: string; // e.g. "Phase 1: Foundations"
  duration: string; // e.g. "Weeks 1-4" Or "Months 1-2"
  topics: string[];
  resources: string[]; // Recommendations of platform or types of materials
}

export interface RecommendedProject {
  title: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  techStack: string[];
  resumeHighlight: string; // Why this makes a CV stand out
}

export interface InternshipStrategy {
  actionPlan: string[];
  resumeTips: string[];
  interviewPrep: string[];
  suggestedCertifications: string[];
}

export interface AIAnalysisResult {
  careerReadiness: number; // 0 to 100
  analysisSummary: string;
  strengths: string[];
  skillGaps: string[];
  recommendedPaths: RecommendedPath[];
  roadmap: RoadmapPhase[];
  recommendedProjects: RecommendedProject[];
  internshipStrategy: InternshipStrategy;
}

export interface ResumeAnalysisResult {
  fileName: string;
  fileSize: string;
  targetRole: string;
  resumeScore: number;
  atsScore: number;
  strengths: string[];
  weaknesses: string[];
  missingSkills: string[];
  suggestedProjects: RecommendedProject[];
  suggestedCertifications: string[];
  formattingRating: 'Good' | 'Needs Improvement' | 'Excellent';
  wordCount: number;
}

export interface JobMatchResult {
  overallMatchScore: number;
  atsMatchScore: number;
  skillMatchPercentage: number;
  experienceMatchRating: string;
  educationMatchRating: string;
  strengths: string[];
  missingSkills: string[];
  missingKeywords: string[];
  recommendedImprovements: string[];
  interviewFocusAreas: string[];
  hiringReadiness: 'Strong Match' | 'Moderate Match' | 'Weak Match';
}


