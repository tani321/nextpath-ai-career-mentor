import { useState, ChangeEvent, FormEvent } from "react";
import { UserProfile } from "../types";
import { Sparkles, HelpCircle, User, Award, BookOpen, Layers, CheckCircle } from "lucide-react";

interface AssessmentFormProps {
  onSubmit: (profile: UserProfile) => void;
  isLoading: boolean;
}

const INTERESTS_LIST = [
  "Software Engineering",
  "Data Analytics",
  "Artificial Intelligence",
  "Cloud Computing",
  "Cybersecurity",
  "Mobile Apps Development",
  "DevOps & Systems",
  "UI/UX Interface Engineering",
  "Internet of Things (IoT)",
  "Blockchain & Web3",
];

const PREFILL_PRESETS = [
  {
    name: "AI & ML Enthusiast (3rd Year CS)",
    profile: {
      fullName: "Ananya Sharma",
      degree: "B.Tech Computer Science",
      branch: "Computer Science & Engineering",
      yearOfStudy: "3rd Year",
      skills: "Python, PyTorch, Pandas, Scikit-learn, SQL, NumPy, Git, Docker",
      projects: "Trained an LSTM network to predict regional rainfall with 89% accuracy; Developed a speech-to-text summary microservice using Whisper API and FastAPI.",
      certifications: "DeepLearning.AI Machine Learning Specialization",
      interests: ["Artificial Intelligence", "Data Analytics"],
      careerGoals: "Wants to secure a Machine Learning Engineer internship or work as a Core Data Analyst."
    }
  },
  {
    name: "Full-Stack & DevOps (4th Year IT)",
    profile: {
      fullName: "Rohan Das",
      degree: "B.E. Information Technology",
      branch: "Information Technology",
      yearOfStudy: "4th Year",
      skills: "TypeScript, React, Next.js, Node.js, Express, MongoDB, AWS S3, Docker, TailwindCSS",
      projects: "Built a fully functional real-time bidding dashboard app utilizing Socket.io and Redis; Created a monorepo deployment pipeline using GitHub Actions.",
      certifications: "AWS Certified Cloud Practitioner",
      interests: ["Software Engineering", "Cloud Computing", "DevOps & Systems"],
      careerGoals: "Seeking a Graduate Software Engineer role at a cloud-native enterprise."
    }
  },
  {
    name: "Cybersecurity Starter (2nd Year ECE)",
    profile: {
      fullName: "Kabir Mehta",
      degree: "B.Tech Electronics & Comm",
      branch: "Electronics & Communication",
      yearOfStudy: "2nd Year",
      skills: "Linux Shell Scripting, Python, Wireshark, Metasploit, Cryptography foundations, Network protocol basics",
      projects: "Coded a custom multi-threaded ports scanner in Python; Set up a secure local home firewall sandbox using pfSense and documented log alerts.",
      certifications: "CompTIA Security+ (Studying)",
      interests: ["Cybersecurity", "Cloud Computing"],
      careerGoals: "Aspires to landing an Entry-level SecOps Analyst or Junior Security Engineer role."
    }
  }
];

export default function AssessmentForm({ onSubmit, isLoading }: AssessmentFormProps) {
  const [profile, setProfile] = useState<UserProfile>({
    fullName: "",
    degree: "",
    branch: "",
    yearOfStudy: "3rd Year",
    skills: "",
    projects: "",
    certifications: "",
    interests: [],
    careerGoals: "",
  });

  const [activeStep, setActiveStep] = useState<1 | 2>(1);
  const [errorMsg, setErrorMsg] = useState("");

  const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setProfile((prev) => ({ ...prev, [name]: value }));
  };

  const handleInterestToggle = (interest: string) => {
    setProfile((prev) => {
      const interests = prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest];
      return { ...prev, interests };
    });
  };

  const loadPreset = (presetProfile: UserProfile) => {
    setProfile(presetProfile);
    setErrorMsg("");
  };

  const handleNextStep = () => {
    if (!profile.fullName.trim() || !profile.degree.trim()) {
      setErrorMsg("Please enter both your full name and degree to proceed.");
      return;
    }
    setErrorMsg("");
    setActiveStep(2);
  };

  const handleBackStep = () => {
    setActiveStep(1);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (profile.interests.length === 0) {
      setErrorMsg("Please select at least one engineering technical interest.");
      return;
    }
    setErrorMsg("");
    onSubmit(profile);
  };

  return (
    <div className="max-w-4xl mx-auto py-6 px-4" id="assessment-form-container">
      {/* Preset Pickers Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-violet-50 p-6 rounded-2xl border border-indigo-100 mb-8" id="presets-panel">
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="w-5 h-5 text-indigo-700 animate-pulse" />
          <h3 className="text-md font-bold text-indigo-950">Quick-Start With Real Engineering Mock Profiles</h3>
        </div>
        <p className="text-slate-600 text-xs md:text-sm mb-4 leading-relaxed">
          Don't want to type everything manually? Load a prepared realistic engineering profile based on popular tracks to witness how the AI Mentor analyzes:
        </p>
        <div className="flex flex-wrap gap-3" id="presets-button-row">
          {PREFILL_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => loadPreset(preset.profile as UserProfile)}
              className="px-4 py-2 text-xs md:text-sm font-semibold rounded-xl border border-indigo-200 bg-white hover:bg-indigo-50 hover:border-indigo-300 text-indigo-700 shadow-sm transition-all flex items-center gap-1.5"
              id={`preset-btn-${preset.name.replace(/\s+/g, '-').toLowerCase()}`}
            >
              <CheckCircle className="w-3.5 h-3.5 text-indigo-500" />
              {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* Main Multi-step Form */}
      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden" id="career-form">
        {/* Step tab header bar */}
        <div className="grid grid-cols-2 border-b border-slate-100 text-center" id="form-steps-nav">
          <button
            type="button"
            onClick={() => setActiveStep(1)}
            className={`py-4 px-6 font-bold text-sm tracking-tight flex items-center justify-center gap-2 border-b-2 transition-all ${
              activeStep === 1 ? "border-indigo-600 text-indigo-600 bg-indigo-50/20" : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
            id="tab-step-1"
          >
            <User className="w-4 h-4" />
            1. Education & Academic Background
          </button>
          <button
            type="button"
            onClick={handleNextStep}
            className={`py-4 px-6 font-bold text-sm tracking-tight flex items-center justify-center gap-2 border-b-2 transition-all ${
              activeStep === 2 ? "border-indigo-600 text-indigo-600 bg-indigo-50/20" : "border-transparent text-slate-500 hover:text-slate-700"
            }`}
            id="tab-step-2"
          >
            <Award className="w-4 h-4" />
            2. Skills, Projects & Goals
          </button>
        </div>

        {/* Form Body spacing */}
        <div className="p-8" id="form-body">
          {errorMsg && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium mb-6 animate-shake" id="form-error-alert">
              {errorMsg}
            </div>
          )}

          {/* STEP 1: Academic Background */}
          {activeStep === 1 && (
            <div className="space-y-6" id="form-step-1-content">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Full Name</label>
                  <input
                    type="text"
                    required
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleInputChange}
                    placeholder="e.g. John Doe"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 placeholder:text-slate-400"
                    id="input-full-name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Degree Program</label>
                  <input
                    type="text"
                    required
                    name="degree"
                    value={profile.degree}
                    onChange={handleInputChange}
                    placeholder="e.g. B.Tech Computer Science, B.E. Electronics"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 placeholder:text-slate-400"
                    id="input-degree"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Discipline / Branch Speciality</label>
                  <input
                    type="text"
                    name="branch"
                    value={profile.branch}
                    onChange={handleInputChange}
                    placeholder="e.g. Computer Science, Information Technology"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 placeholder:text-slate-400"
                    id="input-branch"
                  />
                </div>

                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Current Academic Year</label>
                  <select
                    name="yearOfStudy"
                    value={profile.yearOfStudy}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900"
                    id="select-year-of-study"
                  >
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="Recent Graduate">Recent Graduate</option>
                  </select>
                </div>
              </div>

              {/* Technical Interests - Multi pills selection */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  Primary Technical Interests
                  <span className="text-xs text-slate-500 font-normal">(Select multiple)</span>
                </label>
                <div className="flex flex-wrap gap-2.5 mt-2" id="interests-pill-box">
                  {INTERESTS_LIST.map((interest) => {
                    const isSelected = profile.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        type="button"
                        onClick={() => handleInterestToggle(interest)}
                        className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all ${
                          isSelected
                            ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                            : "bg-slate-50 text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-100/50"
                        }`}
                        id={`interest-pill-${interest.replace(/\s+/g, '-').toLowerCase()}`}
                      >
                        {interest}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Action Buttons Step 1 */}
              <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end" id="btn-group-step-1">
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-sm flex items-center gap-1"
                  id="btn-next-step"
                >
                  Continue to Skills & Projects
                  <Sparkles className="w-4 h-4 ml-1" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Skills, Projects, and Goals */}
          {activeStep === 2 && (
            <div className="space-y-6" id="form-step-2-content">
              {/* Technical Skills Text area */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  Technical Skills & Tools
                  <span className="text-xs text-slate-500 font-normal">(Comma separated for best analysis)</span>
                </label>
                <textarea
                  name="skills"
                  value={profile.skills}
                  onChange={handleInputChange}
                  rows={3}
                  placeholder="e.g. Java, C++, Python, Spring Boot, MySQL, Git, AWS Lambda, HTML/CSS"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 placeholder:text-slate-400 text-sm leading-relaxed"
                  id="input-skills-textarea"
                />
              </div>

              {/* Existing Projects / Academic undertakings */}
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                  Past Key Projects / Internship Details
                  <span className="text-xs text-slate-500 font-normal">(Detailing tech, challenges or features delivers far better scores)</span>
                </label>
                <textarea
                  name="projects"
                  value={profile.projects}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="e.g. Developed an e-commerce backend system with NodeJS which utilizes JWT tokens; Built a smart automated parking system using Arduino & Ultrasonic sensors."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 placeholder:text-slate-400 text-sm leading-relaxed"
                  id="input-projects-textarea"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Certifications field */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Completed Certifications</label>
                  <input
                    type="text"
                    name="certifications"
                    value={profile.certifications}
                    onChange={handleInputChange}
                    placeholder="e.g. AWS Cloud Practitioner, Cisco CCNA, Coursera Python"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 placeholder:text-slate-400"
                    id="input-certifications"
                  />
                </div>

                {/* Specific career goals */}
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Job Roles Sought / Long-Term Career Goals</label>
                  <input
                    type="text"
                    name="careerGoals"
                    value={profile.careerGoals}
                    onChange={handleInputChange}
                    placeholder="e.g. Seeking backend engineering role, want to study AI systems"
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-600 text-slate-900 placeholder:text-slate-400"
                    id="input-goals"
                  />
                </div>
              </div>

              {/* Action Buttons Step 2 */}
              <div className="mt-8 pt-4 border-t border-slate-100 flex items-center justify-between" id="btn-group-step-2">
                <button
                  type="button"
                  onClick={handleBackStep}
                  className="px-6 py-3 border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-800 font-semibold rounded-xl transition-all"
                  id="btn-back-step"
                >
                  Back to Academics
                </button>

                <button
                  type="submit"
                  disabled={isLoading}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold px-8 py-3.5 rounded-xl shadow-lg shadow-indigo-100 transition-all flex items-center gap-2 transform hover:-translate-y-0.5"
                  id="btn-submit-form"
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      AI Analyzing Your Profile...
                    </>
                  ) : (
                    <>
                      Generate Personalized Career Plan
                      <Sparkles className="w-5 h-5 text-indigo-200 hover:text-white" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
