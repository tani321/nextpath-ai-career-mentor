import { motion } from "motion/react";
import { GraduationCap, ArrowRight, BookOpen, Briefcase, Award, Compass, Sparkles } from "lucide-react";

interface HomeProps {
  onStartAssessment: () => void;
  onStartResume: () => void;
}

export default function Home({ onStartAssessment, onStartResume }: HomeProps) {
  const features = [
    {
      icon: Compass,
      title: "Career Matchmaking",
      desc: "Cross-references your skillset with the 5 major tech domains: Web/Software Engineering, Data Analytics, AI/ML, Cloud Computing, and Cybersecurity.",
      color: "text-indigo-600 bg-indigo-50 border-indigo-100",
    },
    {
      icon: Sparkles,
      title: "Strength & Gap Discovery",
      desc: "Instant breakdown of your active professional assets and vital tool gaps holding your resume back from automated recruiter filtering (ATS).",
      color: "text-amber-600 bg-amber-50 border-amber-100",
    },
    {
      icon: BookOpen,
      title: "Actionable Roadmaps",
      desc: "A structural phase-by-phase learning timeline detailing precise subjects, sequence, and curated reputable open source resources.",
      color: "text-emerald-600 bg-emerald-50 border-emerald-100",
    },
    {
      icon: Award,
      title: "Resume-Worthy Projects",
      desc: "Stop building trivial generic counter apps. Receive high-caliber, customizable system proposals mapped with instant CV summaries.",
      color: "text-pink-600 bg-pink-50 border-pink-100",
    },
    {
      icon: Briefcase,
      title: "Internship & Prep Strategies",
      desc: "Tailored action plans for your niche, covering targeted resume polishing, specific recognizable certifications, and interview topics.",
      color: "text-sky-600 bg-sky-50 border-sky-100",
    },
  ];

  return (
    <div className="max-w-6xl mx-auto py-8 px-4" id="home-container">
      {/* Hero Section */}
      <div className="text-center md:py-12 py-8 max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full text-indigo-700 text-sm font-medium mb-6"
          id="hero-badge"
        >
          <GraduationCap className="w-4 h-4" />
          <span>Intelligent Career Planner for Student Engineers</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight"
          id="hero-title"
        >
          Navigate Your Tech Career with <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">AI Precision</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto"
          id="hero-description"
        >
          Bridge the massive gap between academic engineering curriculums and high-growth industry demands. Receive expert profile diagnostic assessments, roadmaps, and project frameworks instantly.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center"
          id="hero-cta-wrapper"
        >
          <button
            onClick={onStartAssessment}
            className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-8 py-4 rounded-xl shadow-lg shadow-indigo-100 hover:shadow-indigo-200 transition-all duration-200 group transform hover:-translate-y-0.5 w-full sm:w-auto"
            id="btn-start-assessment"
          >
            Start Free Profile Analysis
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
          <button
            onClick={onStartResume}
            className="inline-flex items-center justify-center gap-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold px-8 py-4 rounded-xl transition-all duration-200 transform hover:-translate-y-0.5 w-full sm:w-auto shadow-xs"
            id="btn-start-resume-home"
          >
            Scan Resume (ATS Audit)
          </button>
        </motion.div>
      </div>

      {/* Quick Dashboard Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 my-12" id="quick-stats-section">
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4" id="stat-card-1">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">5 Major Domains</div>
            <div className="text-slate-500 text-sm">Software, AI/ML, Data, Cloud & Cyber Security</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4" id="stat-card-2">
          <div className="p-3 rounded-xl bg-violet-50 text-violet-600">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">GenAI Diagnostic</div>
            <div className="text-slate-500 text-sm">Deep, tailored assessment using Gemini AI</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4" id="stat-card-3">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <BookOpen className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-900">Roadmap & Projects</div>
            <div className="text-slate-500 text-sm">Custom step-by-step guides & CV bullets</div>
          </div>
        </div>
      </div>

      {/* Feature Grids */}
      <div className="py-8" id="features-section">
        <h2 className="text-2xl font-bold text-slate-950 text-center mb-10" id="features-title">How Your Interactive Mentor Works</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8" id="features-wrapper">
          {features.map((feat, idx) => {
            const IconComponent = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="bg-white p-6 rounded-2xl border border-slate-100 hover:border-indigo-100 shadow-sm hover:shadow-md transition-all duration-300"
                id={`feature-card-${idx}`}
              >
                <div className={`w-12 h-12 rounded-xl mb-4 flex items-center justify-center border ${feat.color}`} id={`feature-icon-wrapper-${idx}`}>
                  <IconComponent className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2" id={`feature-title-${idx}`}>{feat.title}</h3>
                <p className="text-slate-600 text-sm leading-relaxed" id={`feature-desc-${idx}`}>{feat.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Quote / Callout Section */}
      <div className="bg-slate-50 rounded-3xl p-8 md:p-12 mt-12 border border-slate-100 flex flex-col md:flex-row items-center justify-between gap-6" id="cta-footer-callout">
        <div className="max-w-xl">
          <h3 className="text-xl font-bold text-slate-900" id="quote-title">Not sure what to fill inside the form?</h3>
          <p className="text-slate-600 mt-2 text-sm md:text-base leading-relaxed" id="quote-description">
            No worries! Inside the form, you can instantly load complete realistic presets (e.g. computer science student looking for web, fresher graduate looking for AI/ML or cloud) with a single click.
          </p>
        </div>
        <button
          onClick={onStartAssessment}
          className="whitespace-nowrap inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-medium px-6 py-3 rounded-xl transition-all"
          id="btn-footer-cta"
        >
          Check Presets & Analyze
        </button>
      </div>
    </div>
  );
}
