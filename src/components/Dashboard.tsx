import { useState } from "react";
import { AIAnalysisResult, UserProfile } from "../types";
import { motion } from "motion/react";
import { 
  Award, 
  CheckCircle, 
  AlertCircle, 
  Compass, 
  BookOpen, 
  Code, 
  Briefcase, 
  TrendingUp, 
  RotateCcw, 
  Check, 
  Terminal, 
  ChevronRight,
  ExternalLink,
  Laptop
} from "lucide-react";

interface DashboardProps {
  result: AIAnalysisResult;
  profile: UserProfile;
  onReset: () => void;
}

export default function Dashboard({ result, profile, onReset }: DashboardProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "paths" | "roadmap" | "projects" | "strategy">("overview");
  
  // Track completed topics on the roadmap interactively
  const [completedTopicIds, setCompletedTopicIds] = useState<string[]>([]);

  const toggleTopicCompletion = (key: string) => {
    setCompletedTopicIds((prev) =>
      prev.includes(key) ? prev.filter((id) => id !== key) : [...prev, key]
    );
  };

  // Helper function to color code difficulty badges
  const getDifficultyColor = (diff: 'Beginner' | 'Intermediate' | 'Advanced') => {
    switch (diff) {
      case 'Beginner':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      case 'Intermediate':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'Advanced':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  // Helper for demand levels
  const getDemandColor = (demand: string) => {
    switch (demand) {
      case 'Very High':
        return 'text-pink-700 bg-pink-50 border-pink-200';
      case 'High':
        return 'text-indigo-700 bg-indigo-50 border-indigo-200';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  // Calculate total roadmap topics vs completed ones for progress indicator
  const totalRoadmapTopics = result.roadmap.reduce((acc, phase) => acc + phase.topics.length, 0);
  const completedRoadmapTopics = completedTopicIds.length;
  const roadmapProgressPercentage = Math.round((completedRoadmapTopics / (totalRoadmapTopics || 1)) * 100);

  return (
    <div className="max-w-6xl mx-auto py-4 px-4 space-y-6" id="results-bento-dashboard">
      {/* Bento Layout Header */}
      <div className="grid grid-cols-12 gap-4" id="bento-header-grid">
        {/* Candidate Detail Card */}
        <div className="col-span-12 md:col-span-8 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between" id="bento-header-info">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 rounded-md text-indigo-700 text-3xs font-extrabold tracking-widest uppercase">
                AI Diagnostic Assessment
              </span>
              <span className="px-2 py-1 bg-amber-50 border border-amber-100 rounded text-amber-700 text-[10px] font-bold uppercase tracking-wider">
                Active synced
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900" id="candidate-heading">
              {profile.fullName}'s Professional Plan
            </h2>
            <p className="text-slate-500 text-xs md:text-sm mt-1">
              {profile.degree} · <span className="font-semibold text-indigo-650">{profile.yearOfStudy}</span> · {profile.branch || "General Tech Speciality"}
            </p>
          </div>
          <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap gap-2">
            {profile.skills.split(",").slice(0, 6).map((skill, idx) => (
              <span key={idx} className="px-2.5 py-1 bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                {skill.trim()}
              </span>
            ))}
            {profile.skills.split(",").length > 6 && (
              <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] font-bold rounded-lg">
                +{profile.skills.split(",").length - 6} more
              </span>
            )}
          </div>
        </div>

        {/* Action / Reset Card */}
        <div className="col-span-12 md:col-span-4 bg-slate-900 rounded-2xl border border-slate-800 p-6 text-white shadow-sm flex flex-col justify-between" id="bento-header-action">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-1">Target Internships</span>
            <div className="space-y-2 mt-2">
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-200">Recommended Tracks</span>
                <span className="text-green-400 font-semibold">High Match</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="font-bold text-slate-200">Market Demand Level</span>
                <span className="text-blue-400 font-semibold">Very High</span>
              </div>
            </div>
          </div>
          <button
            onClick={onReset}
            className="w-full mt-4 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold tracking-wide rounded-xl transition duration-150 flex items-center justify-center gap-1.5 shadow-sm shadow-indigo-900"
            id="btn-re-evaluate"
          >
            <RotateCcw className="w-4 h-4" />
            RE-RUN PROFILE DISCOVERY
          </button>
        </div>
      </div>

      {/* Bento Main Metrics Grid */}
      <div className="grid grid-cols-12 gap-4" id="bento-metrics-row">
        {/* Profile Readiness (Bento Block: Column-span 4) */}
        <div className="col-span-12 md:col-span-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between" id="bento-readiness-block">
          <div>
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">Profile Readiness</h3>
            <div className="flex items-baseline gap-1.5">
              <span className="text-4xl font-extrabold text-slate-800 tracking-tight">{result.careerReadiness}%</span>
              <span className="text-[10px] text-slate-400 font-semibold mb-1">Target: 85%+</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${result.careerReadiness}%` }} />
            </div>
            <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
              Based on active skills gaps in software domains relative to modern freshers demands.
            </p>
          </div>
        </div>

        {/* AI Insight Box (Bento Block: Column-span 8) */}
        <div className="col-span-12 md:col-span-8 bg-indigo-900 rounded-2xl shadow-md p-6 text-white flex flex-col justify-between" id="bento-insight-block">
          <div>
            <div className="flex items-center gap-1.5 text-indigo-300 mb-2">
              <TrendingUp className="w-4 h-4" />
              <span className="text-[10px] font-bold uppercase tracking-widest">AI Career Insight & Synthesis</span>
            </div>
            <p className="text-xs sm:text-sm leading-relaxed text-indigo-100 font-normal">
              {result.analysisSummary}
            </p>
          </div>
          <p className="text-[10px] text-indigo-300 italic mt-4 pt-3 border-t border-indigo-805/40">
            Guidance Engine v1.1. Designed specifically for engineering student cohorts.
          </p>
        </div>
      </div>

      {/* Navigation tabs for Bento sections */}
      <div className="flex flex-wrap gap-1.5 p-1 bg-slate-200/60 rounded-xl border border-slate-300/40" id="bento-navigation-tabs">
        <button
          onClick={() => setActiveTab("overview")}
          className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold tracking-tight whitespace-nowrap transition-all duration-150 flex items-center justify-center gap-1.5 ${
            activeTab === "overview" ? "bg-white text-indigo-700 shadow-xs border border-slate-200" : "text-slate-600 hover:text-slate-900"
          }`}
          id="btn-tab-overview"
        >
          <Award className="w-3.5 h-3.5" />
          Strengths & Gaps
        </button>
        <button
          onClick={() => setActiveTab("paths")}
          className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold tracking-tight whitespace-nowrap transition-all duration-150 flex items-center justify-center gap-1.5 ${
            activeTab === "paths" ? "bg-white text-indigo-700 shadow-xs border border-slate-200" : "text-slate-600 hover:text-slate-900"
          }`}
          id="btn-tab-paths"
        >
          <Compass className="w-3.5 h-3.5" />
          Career Match Score
        </button>
        <button
          onClick={() => setActiveTab("roadmap")}
          className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold tracking-tight whitespace-nowrap transition-all duration-150 flex items-center justify-center gap-1.5 ${
            activeTab === "roadmap" ? "bg-white text-indigo-700 shadow-xs border border-slate-200" : "text-slate-600 hover:text-slate-900"
          }`}
          id="btn-tab-roadmap"
        >
          <BookOpen className="w-3.5 h-3.5" />
          Roadmap Checklist ({roadmapProgressPercentage}%)
        </button>
        <button
          onClick={() => setActiveTab("projects")}
          className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold tracking-tight whitespace-nowrap transition-all duration-150 flex items-center justify-center gap-1.5 ${
            activeTab === "projects" ? "bg-white text-indigo-700 shadow-xs border border-slate-200" : "text-slate-600 hover:text-slate-900"
          }`}
          id="btn-tab-projects"
        >
          <Code className="w-3.5 h-3.5" />
          Proposed Projects
        </button>
        <button
          onClick={() => setActiveTab("strategy")}
          className={`flex-1 py-3 px-4 rounded-lg text-xs font-bold tracking-tight whitespace-nowrap transition-all duration-150 flex items-center justify-center gap-1.5 ${
            activeTab === "strategy" ? "bg-white text-indigo-700 shadow-xs border border-slate-200" : "text-slate-600 hover:text-slate-900"
          }`}
          id="btn-tab-strategy"
        >
          <Briefcase className="w-3.5 h-3.5" />
          Intern Playbook
        </button>
      </div>

      {/* Bento Tab Space */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 md:p-8 min-h-[420px] shadow-xs" id="bento-tab-content-area">
        
        {/* TAB 1: OVERVIEW */}
        {activeTab === "overview" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }} 
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
            id="overview-bento-subgrid"
          >
            {/* Strengths Bento Widget */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col justify-between" id="strengths-bento-widget">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  Technical Assets
                </h3>
                <ul className="space-y-3" id="bento-strengths-list">
                  {result.strengths.map((str, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start text-xs text-slate-700 leading-relaxed" id={`bento-strength-${idx}`}>
                      <span className="mt-0.5 p-0.5 bg-emerald-100 text-emerald-700 rounded-md flex-shrink-0">
                        <Check className="w-3 h-3 stroke-[2.5]" />
                      </span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Gaps Bento Widget */}
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col justify-between" id="gaps-bento-widget">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  Identified Skill Gaps
                </h3>
                <ul className="space-y-3" id="bento-gaps-list">
                  {result.skillGaps.map((gap, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start text-xs text-slate-700 leading-relaxed" id={`bento-gap-${idx}`}>
                      <span className="mt-0.5 p-0.5 bg-amber-100 text-amber-850 rounded-md flex-shrink-0">
                        <ChevronRight className="w-3 h-3 stroke-[2.5]" />
                      </span>
                      <span>{gap}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 2: RECOMMENDED PATHS */}
        {activeTab === "paths" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
            id="paths-bento-subgrid"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4" id="paths-bento-cards">
              {result.recommendedPaths.map((path, idx) => (
                <div key={idx} className="bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between" id={`bento-path-${idx}`}>
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h4 className="text-sm font-bold text-slate-900">{path.pathName}</h4>
                      <span className={`px-2 py-0.5 text-[8px] font-bold rounded uppercase tracking-wider ${getDemandColor(path.demandLevel)}`}>
                        {path.demandLevel} Demand
                      </span>
                    </div>
                    <p className="text-slate-500 text-[11px] leading-relaxed mb-4">
                      {path.whyMatch}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-slate-200/50">
                    <div className="flex justify-between text-[10px] font-bold text-indigo-750 mb-1">
                      <span>Match Compatibility</span>
                      <span>{path.matchScore}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${path.matchScore}%` }} />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB 3: LEARNING ROADMAP TRACKER */}
        {activeTab === "roadmap" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
            id="roadmap-bento-subgrid"
          >
            {/* Roadmap progress indicator card */}
            <div className="p-4 bg-slate-900 text-white rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3" id="bento-roadmap-progress-banner">
              <div>
                <p className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Checked Roadmap Progress</p>
                <p className="text-slate-200 text-xs mt-0.5">Toggle each box to complete topics as you master them.</p>
              </div>
              <div className="w-full sm:w-1/3">
                <div className="flex justify-between text-[10px] text-slate-300 font-bold mb-1">
                  <span>Topics Marked Finished</span>
                  <span>{completedRoadmapTopics} / {totalRoadmapTopics}</span>
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-400 h-full transition-all duration-300" style={{ width: `${roadmapProgressPercentage}%` }} />
                </div>
              </div>
            </div>

            {/* Timelines list */}
            <div className="relative border-l-2 border-indigo-100 ml-4 pl-6 md:pl-8 space-y-10 py-2" id="bento-roadmap-timeline">
              {result.roadmap.map((phase, pIdx) => (
                <div key={pIdx} className="relative" id={`bento-phase-${pIdx}`}>
                  {/* Circle dot marker */}
                  <div className="absolute -left-10 md:-left-12 top-1 w-6 h-6 rounded-full bg-white border-2 border-indigo-600 flex items-center justify-center font-bold text-[10px] text-indigo-700 shadow-xs">
                    {pIdx + 1}
                  </div>

                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 px-2 py-0.5 rounded-md">{phase.duration}</span>
                  <h4 className="text-sm font-bold text-slate-800 mt-1.5">{phase.phase}</h4>

                  {/* Skills Grid */}
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {phase.topics.map((topic, tIdx) => {
                      const uid = `${pIdx}-${tIdx}`;
                      const isComplete = completedTopicIds.includes(uid);
                      return (
                        <div 
                          key={tIdx} 
                          onClick={() => toggleTopicCompletion(uid)}
                          className={`p-3 rounded-lg border transition-all cursor-pointer flex items-center gap-2.5 select-none ${
                            isComplete 
                              ? "bg-emerald-50/50 border-emerald-200 text-slate-700" 
                              : "bg-slate-50 hover:bg-slate-100/50 border-slate-200 text-slate-705"
                          }`}
                          id={`bento-topic-${pIdx}-${tIdx}`}
                        >
                          <div className={`w-4 h-4 rounded border flex items-center justify-center flex-shrink-0 transition-all ${
                            isComplete ? "bg-emerald-600 border-emerald-600 text-white" : "border-slate-350 bg-white"
                          }`}>
                            {isComplete && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                          </div>
                          <span className={`text-xs ${isComplete ? "line-through text-slate-400" : "font-medium"}`}>{topic}</span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Resource pills */}
                  <div className="mt-3 p-3 bg-slate-100/50 rounded-lg border border-slate-200/50 flex flex-wrap gap-1.5 items-center">
                    <span className="text-[9px] font-bold uppercase tracking-wider text-slate-400 mr-2">Top resources:</span>
                    {phase.resources.map((res, rIdx) => (
                      <span key={rIdx} className="px-2 py-0.5 text-[10px] font-semibold bg-white border border-slate-200 rounded text-slate-600">
                        {res}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB 4: SUGGESTED RESUME-WORTHY PROJECTS */}
        {activeTab === "projects" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
            id="projects-bento-subgrid"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6" id="bento-projects-grid">
              {result.recommendedProjects.map((proj, idx) => (
                <div key={idx} className="bg-slate-50 rounded-xl border border-slate-200 p-5 flex flex-col justify-between" id={`bento-project-${idx}`}>
                  <div>
                    <div className="flex justify-between items-start gap-2 mb-2">
                      <h4 className="text-sm font-bold text-slate-900">{proj.title}</h4>
                      <span className={`px-2 py-0.5 text-[8px] font-bold rounded border uppercase ${getDifficultyColor(proj.difficulty)}`}>
                        {proj.difficulty}
                      </span>
                    </div>
                    <p className="text-slate-500 text-xs leading-relaxed mb-4">
                      {proj.description}
                    </p>
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {proj.techStack.map((tech, tIdx) => (
                        <span key={tIdx} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[9px] font-semibold text-slate-600 uppercase">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="p-3 bg-indigo-50 border border-indigo-150 rounded-lg">
                    <span className="block text-[8px] font-extrabold text-indigo-700 uppercase tracking-widest mb-1">CV Impact Formulation</span>
                    <p className="text-slate-700 text-xs italic leading-relaxed">
                      "{proj.resumeHighlight}"
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* TAB 5: STRATEGY & APPLICATIONS */}
        {activeTab === "strategy" && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-12 gap-6"
            id="strategy-bento-subgrid"
          >
            {/* Playbook - Column spans 7 */}
            <div className="md:col-span-7 bg-slate-50 p-5 rounded-xl border border-slate-200 flex flex-col justify-between" id="bento-playbook-widget">
              <div>
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                  <Briefcase className="w-4 h-4 text-indigo-600" />
                  Application Steps
                </h3>
                <ol className="space-y-4" id="bento-playbook-list">
                  {result.internshipStrategy.actionPlan.map((step, idx) => (
                    <li key={idx} className="flex gap-2.5 items-start text-xs text-slate-700 leading-relaxed">
                      <span className="flex items-center justify-center w-5 h-5 rounded bg-white border border-slate-200 text-[10px] font-bold text-slate-650 flex-shrink-0">
                        {idx + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Preparation Details - Column spans 5 */}
            <div className="md:col-span-5 space-y-4" id="bento-prep-stack">
              {/* Interview Focus topics */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200" id="bento-interview-widget">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-2">Technical Interview Pillars</span>
                <div className="flex flex-wrap gap-1.5">
                  {result.internshipStrategy.interviewPrep.map((topic, idx) => (
                    <span key={idx} className="px-2 py-0.5 text-[10px] font-bold bg-white rounded border border-slate-200 text-slate-700">
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              {/* CV details advice */}
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 animate-fade-in" id="bento-cv-advice-widget">
                <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">Resume Polish Tips</span>
                <ul className="space-y-2">
                  {result.internshipStrategy.resumeTips.map((tip, idx) => (
                    <li key={idx} className="text-xs text-slate-600 leading-relaxed flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 bg-amber-400 rounded-full mt-1.5 flex-shrink-0" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended credentials */}
              <div className="bg-indigo-900 text-white p-5 rounded-xl border border-indigo-950" id="bento-certs-widget">
                <span className="text-[10.5px] font-extrabold text-indigo-300 uppercase tracking-widest block mb-2">High-Yield Certifications</span>
                <div className="flex flex-wrap gap-1.5">
                  {result.internshipStrategy.suggestedCertifications.map((cert, idx) => (
                    <span key={idx} className="px-2.5 py-0.5 text-[10.5px] font-bold bg-indigo-800 border border-indigo-705 rounded text-white italic">
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

      </div>
    </div>
  );
}
