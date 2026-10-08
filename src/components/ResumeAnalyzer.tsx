import { useState, useRef, DragEvent, ChangeEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Code, 
  Award, 
  Sparkles, 
  Terminal, 
  TrendingUp, 
  ChevronRight, 
  HelpCircle,
  FileDown,
  Trash2,
  RefreshCw,
  Info
} from "lucide-react";
import { ResumeAnalysisResult, RecommendedProject } from "../types";
import ResumeJobMatcher from "./ResumeJobMatcher";
import DownloadReportButton from "./DownloadReportButton";
import { useSessionData } from "../context/SessionContext";


// Dynamic Role-based analysis presets to provide a highly interactive simulation
const ROLE_PRESETS: Record<string, Partial<ResumeAnalysisResult>> = {
  "Software Engineering": {
    resumeScore: 78,
    atsScore: 82,
    strengths: [
      "Solid comprehension of Core Java/Python and system routing foundations.",
      "Good integration of React frontend frameworks with relational databases.",
      "Clear usage of version control (Git) in past repository history."
    ],
    weaknesses: [
      "Lack of modern cloud scalability patterns or distributed cache systems (Redis/Memcached).",
      "No evidence of integration testing pipelines, unit testing benchmarks (Jest, JUnit), or automation.",
      "Resume language uses passive verbs instead of strong action-oriented, result-proven highlights (e.g. built versus optimized, scaled)."
    ],
    missingSkills: ["Redis", "GraphQL", "Docker", "Jest", "Microservices Architecture", "CI/CD Pipelines"],
    suggestedCertifications: ["AWS Certified Developer - Associate", "Oracle Certified Professional: Java SE Programmer"],
    suggestedProjects: [
      {
        title: "Distributed Key-Value Store",
        description: "Develop a microservice cache implementing Raft consensus to synchronize key states across independent server processes.",
        difficulty: "Advanced",
        techStack: ["Go", "gRPC", "Docker", "Raft Consensus Protocol"],
        resumeHighlight: "Architected distributed redundant data tier mitigating key-value replication partition lag by 40%."
      },
      {
        title: "Optimized Billing API Gateway",
        description: "Configure an API Gateway supporting rate-limiting via Token Bucket algorithms stored in a Redis backing tier.",
        difficulty: "Intermediate",
        techStack: ["Express.js", "Redis", "TypeScript", "Jest"],
        resumeHighlight: "Implemented non-blocking JWT Gateway routing 5000 requests/sec with active automatic abuse protection."
      }
    ],
    formattingRating: "Good",
    wordCount: 412
  },
  "Data Analytics": {
    resumeScore: 72,
    atsScore: 75,
    strengths: [
      "Clear exposure to descriptive statistical calculation packages (Pandas, Numpy).",
      "Knowledge of SQL joins, indexing basics, and query formulation.",
      "Basic visualizations generated in local environments using Matplotlib."
    ],
    weaknesses: [
      "No experience with industry-standard BI visualization suites such as Tableau, PowerBI or d3.",
      "No exposure to automated data pipeline schedulers (e.g. Apache Airflow, Prefect).",
      "Lack of query performance indexing profiling on production volumes (e.g., EXPLAIN ANALYZE execution trees)."
    ],
    missingSkills: ["Tableau", "PowerBI", "Apache Airflow", "Apache Spark", "Excel Pivot Tables", "dbt (Data Build Tool)", "Query Optimization"],
    suggestedCertifications: ["Google Data Analytics Professional Certificate", "Microsoft Certified: Power BI Data Analyst Associate"],
    suggestedProjects: [
      {
        title: "SaaS Cohort Analytics Pipeline",
        description: "Construct a clean dbt workflow pulling from PostgreSQL to aggregate user retention metrics and display trends inside a Tableau dashboard.",
        difficulty: "Intermediate",
        techStack: ["dbt", "PostgreSQL", "Tableau", "Python"],
        resumeHighlight: "Modeled relational cohorts representing 15,000 users, streamlining retention assessment reports for stakeholders."
      },
      {
        title: "Log Streaming Analytics Processor",
        description: "Set up a real-time data consumer gathering fake website server logs and calculating rolling traffic counts.",
        difficulty: "Advanced",
        techStack: ["Apache Spark", "Python", "Kafka", "Grafana"],
        resumeHighlight: "Optimized sliding-window aggregations to process stream velocities up to 120 messages/sec with minimal memory."
      }
    ],
    formattingRating: "Excellent",
    wordCount: 388
  },
  "Artificial Intelligence / ML": {
    resumeScore: 68,
    atsScore: 71,
    strengths: [
      "Strong foundational mathematical understanding (linear algebra, probability).",
      "Proficient basic Python syntax and classic model testing (supervised classifiers).",
      "Familiar with standard datasets and clean data ingestion loops."
    ],
    weaknesses: [
      "Lack of model hosting/deployment exposure (e.g., containerizing with FastAPI/Docker).",
      "No evidence of dealing with data drift, feedback tracking systems like MLflow, or active logging.",
      "No experience fine-tuning large deep architectures or writing custom neural network layers manually."
    ],
    missingSkills: ["PyTorch", "MLflow", "TensorRT", "FastAPI", "Docker", "Model Quantization", "CUDA Basics"],
    suggestedCertifications: ["DeepLearning.AI TensorFlow Developer", "NVIDIA Deep Learning Institute Certificate"],
    suggestedProjects: [
      {
        title: "Medical Diagnostic Fine-Tuner",
        description: "Fine-tune a lightweight Vision Transformer network to label chest X-rays, serving classification predictions via FastAPI.",
        difficulty: "Advanced",
        techStack: ["PyTorch5", "FastAPI", "HuggingFace Transformers", "Docker"],
        resumeHighlight: "Engineered low-latency image classification microservice reaching 94.2% validation score under high-concurrency requests."
      },
      {
        title: "MLflow Sandbox Pipeline",
        description: "Create an active sensor tracking drift metrics on an exploratory housing classification algorithm with scheduled retraining scripts.",
        difficulty: "Intermediate",
        techStack: ["MLflow", "Scikit-Learn", "Python", "SQLite"],
        resumeHighlight: "Implemented model lifecycle governance, tracking metadata parameters across 20+ automated experiment runs."
      }
    ],
    formattingRating: "Needs Improvement",
    wordCount: 460
  },
  "Cloud Computing / DevOps": {
    resumeScore: 75,
    atsScore: 79,
    strengths: [
      "Familiar with fundamental virtualization and Docker container structures.",
      "Familiar with Linux terminal commands and SSH utilities.",
      "Basic understanding of remote repository deployment hooks."
    ],
    weaknesses: [
      "No proof of declarative infrastructure management (Infrastructure as Code) like Terraform.",
      "Lack of container orchestration frameworks (Kubernetes/K8s).",
      "No structural server logs aggregation or alert monitoring setup (Prometheus, Grafana)."
    ],
    missingSkills: ["Terraform", "Kubernetes", "IAM Governance", "Prometheus", "Grafana", "Ansible", "Helm Charts"],
    suggestedCertifications: ["AWS Certified Solutions Architect - Associate", "CNCF Certified Kubernetes Administrator (CKA)"],
    suggestedProjects: [
      {
        title: "Kubernetes ArgoCD GitOps Playground",
        description: "Design a declarative multi-service repository automatically updating live container targets via Git pull requests using ArgoCD.",
        difficulty: "Advanced",
        techStack: ["Kubernetes", "ArgoCD", "Docker", "GitHub Actions"],
        resumeHighlight: "Created automated GitOps infrastructure lowering human operations overhead by 70% with rollback capabilities."
      },
      {
        title: "Terraform AWS Cluster Orchestrator",
        description: "Utilize Terraform to provision a secure VPC network containing autoscaling instance nodes under an Application Load Balancer.",
        difficulty: "Intermediate",
        techStack: ["Terraform", "AWS VPC", "Bash Scripting", "Nginx"],
        resumeHighlight: "Scripted reproducible multi-subnet infrastructure ensuring seamless automated failovers with high availability triggers."
      }
    ],
    formattingRating: "Good",
    wordCount: 395
  },
  "Cybersecurity": {
    resumeScore: 71,
    atsScore: 73,
    strengths: [
      "Knowledge of OSI network protocols and ports.",
      "Familiarity with standard sandbox environments, Virtual Box networks and Linux utilities.",
      "Basic script-based security testing algorithms."
    ],
    weaknesses: [
      "No active demonstration of SIEM log review setups or security incident tracking datasets.",
      "No exposure to modern secure infrastructure setups or Active Directory management practices.",
      "Lack of systematic, structured compliance (SOC2/ISO) and vulnerability remediation protocols."
    ],
    missingSkills: ["Wireshark", "pfSense Sandbox", "Cryptographic Ciphers", "Splunk SIEM", "OWASP Mitigations", "Linux Hardening"],
    suggestedCertifications: ["CompTIA Security+", "EC-Council Certified Ethical Hacker (CEH)"],
    suggestedProjects: [
      {
        title: "Multi-threaded Network Scapy Sniffer",
        description: "Develop a Python-based utility monitoring local interface traffic to identify abnormal activity (e.g. port scan triggers or generic cleartext breaches).",
        difficulty: "Intermediate",
        techStack: ["Python", "Scapy", "Linux Shell", "SQLite"],
        resumeHighlight: "Crafted automated packet capture triggers cataloging 40,000 events daily to pinpoint active network threats."
      },
      {
        title: "pfSense Security Sandbox & Firewall",
        description: "Establish a virtual network segment parsing threat feeds, blocking generic telemetry targets, and logging alerts in Splunk.",
        difficulty: "Advanced",
        techStack: ["pfSense", "Splunk", "Virtualization Systems", "Snort IDS"],
        resumeHighlight: "Deployed fully isolated local sandboxed network framework analyzing payload patterns for automatic incident reports."
      }
    ],
    formattingRating: "Good",
    wordCount: 420
  }
};

const DEFAULT_ROLES = ["Software Engineering", "Data Analytics", "Artificial Intelligence / ML", "Cloud Computing / DevOps", "Cybersecurity"];

export default function ResumeAnalyzer() {
  const {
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
    errorMsg: errorMsg,
    setErrorMsg: setErrorMsg,
  } = useSessionData();

  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Drag handlers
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
    setErrorMsg("");

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      validateAndProcessFile(files[0]);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setErrorMsg("");
    const files = e.target.files;
    if (files && files.length > 0) {
      validateAndProcessFile(files[0]);
    }
  };

  const validateAndProcessFile = (file: File) => {
    // We expect PDF files as requested by the prompt
    if (file.type !== "application/pdf" && !file.name.endsWith(".pdf")) {
      setErrorMsg("Please upload a valid PDF file. Other resume formats are currently restricted.");
      return;
    }

    setRawFile(file);
    const sizeInKB = Math.round(file.size / 1024);
    const formattedSize = sizeInKB > 1024 ? `${(sizeInKB / 1024).toFixed(1)} MB` : `${sizeInKB} KB`;

    setUploadedFile({
      name: file.name,
      size: formattedSize,
      type: file.type
    });
    setAnalysisResult(null);
  };

  const triggerFileUploadClick = () => {
    fileInputRef.current?.click();
  };

  const removeFile = () => {
    setUploadedFile(null);
    setRawFile(null);
    setAnalysisResult(null);
    setAnalysisProgress(0);
    setErrorMsg("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Convert File to Base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const resultString = reader.result as string;
        // Strip out metadata prefix (e.g. "data:application/pdf;base64,")
        const base64Clean = resultString.split(",")[1];
        resolve(base64Clean);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  // Run dynamic Gemini AI analysis via server route
  const startResumeAnalysis = async (customRole?: string) => {
    const activeFile = rawFile;
    if (!activeFile) {
      setErrorMsg("Please upload your resume file (PDF) to start the analysis.");
      return;
    }

    const activeRole = typeof customRole === "string" ? customRole : targetRole;
    setIsAnalyzing(true);
    setAnalysisProgress(10);
    setAnalysisStatus("Upload Complete");
    setErrorMsg("");

    // Setup animated progress updates during API latency call
    let currentProgress = 10;
    const progressInterval = setInterval(() => {
      if (currentProgress < 95) {
        if (currentProgress < 25) {
          currentProgress += 5;
          setAnalysisStatus("Upload Complete");
        } else if (currentProgress < 50) {
          currentProgress += 4;
          setAnalysisStatus("PDF Parsed");
        } else {
          currentProgress += Math.floor(Math.random() * 3) + 1;
          setAnalysisStatus("AI Analysis Running");
        }
        setAnalysisProgress(Math.min(95, currentProgress));
      }
    }, 250);

    try {
      // 1. Convert to Base64
      const pdfBase64 = await fileToBase64(activeFile);
      
      // 2. POST to server
      const url = "/api/analyze-resume";
      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          pdfBase64: pdfBase64,
          targetRole: activeRole,
          fileName: activeFile.name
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
        throw new Error("The AI analysis service is currently busy or undergoing maintenance. Please try again in a few minutes.");
      }

      if (!contentType.toLowerCase().includes("application/json")) {
        throw new Error("The AI analysis service is temporarily unavailable. Please try again in a few minutes.");
      }

      if (!response.ok) {
        let errorMsgFromResponse = "Failed to process resume analysis request.";
        try {
          const errorData = JSON.parse(rawBody);
          errorMsgFromResponse = errorData.error || errorMsgFromResponse;
        } catch {
          errorMsgFromResponse = `Server responded with status ${status}`;
        }
        throw new Error(errorMsgFromResponse);
      }

      let resultData;
      try {
        resultData = JSON.parse(rawBody);
      } catch (jsonErr) {
        throw new Error("Failed to parse backend JSON response.");
      }

      if (resultData && resultData.success === false) {
        throw new Error(resultData.error || "The AI analysis service is currently busy. Please try again in a few minutes.");
      }

      // Show matching transition to completion
      setAnalysisProgress(100);
      setAnalysisStatus("Results Ready");
      
      setTimeout(() => {
        setAnalysisResult(resultData);
        setIsAnalyzing(false);
      }, 500);

    } catch (err: any) {
      clearInterval(progressInterval);
      console.error("Analysis execution failed on UI client:", err);
      setErrorMsg(err.message || "An unexpected error occurred while communicating with Gemini AI.");
      setIsAnalyzing(false);
    }
  };

  // Score colors
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-emerald-500 bg-emerald-50 border-emerald-100";
    if (score >= 70) return "text-indigo-600 bg-indigo-50 border-indigo-100";
    if (score >= 60) return "text-amber-600 bg-amber-50 border-amber-100";
    return "text-rose-600 bg-rose-50 border-rose-100";
  };

  return (
    <div className="max-w-6xl mx-auto py-6 px-4 space-y-8" id="resume-analyzer-root">
      
      {/* Intro and Target Selection Bento Header */}
      <div className="grid grid-cols-12 gap-4" id="bento-resume-header">
        
        {/* Decorative Tagline Card */}
        <div className="col-span-12 md:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 shadow-xs flex flex-col justify-between" id="resume-intro-card">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 rounded-md text-indigo-700 text-3xs font-extrabold tracking-widest uppercase">
                PORTFOLIO SCANNER
              </span>
              <span className="px-2 py-1 bg-violet-50 border border-violet-100 rounded text-violet-700 text-[10px] font-bold uppercase tracking-wider">
                ATS OPTIMIZED
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-800">
              ATS Resume Audit & Booster
            </h2>
            <p className="text-slate-500 text-xs md:text-sm mt-1 mb-4 leading-relaxed">
              Recruiters spend an average of 6 seconds skimming resumes. Our AI systems automatically audit your PDF layout, spelling, keyword weight, and tool matches against major recruitment fields.
            </p>
          </div>
          <div className="pt-4 border-t border-slate-100 text-[11px] text-slate-400 flex items-center gap-1.5 font-mono">
            <Info className="w-3.5 h-3.5 text-indigo-600" />
            SECURE: NO RESUMES ARE EVER PERSISTED OR STORED ON OUR CLOUD DRIVES.
          </div>
        </div>

        {/* Target Role selection card */}
        <div className="col-span-12 md:col-span-5 bg-slate-900 rounded-2xl border border-slate-800 p-6 text-white shadow-sm flex flex-col justify-between" id="target-role-card">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mb-2">Target Job Sector</span>
            <p className="text-xs text-slate-400 leading-normal mb-3">
              We evaluate your resume against sector-specific technical parameters. Change the target domain below:
            </p>
            <select
              value={targetRole}
              onChange={(e) => {
                const newRole = e.target.value;
                setTargetRole(newRole);
                if (rawFile) {
                  startResumeAnalysis(newRole);
                }
              }}
              className="w-full px-3 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white font-bold text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              id="select-target-role"
            >
              {DEFAULT_ROLES.map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
          </div>

          <div className="text-[10px] text-indigo-300 font-semibold mt-4">
            Analysis dynamically updates based on target role standards.
          </div>
        </div>

      </div>

      {/* Upload Bento Section */}
      <div className="grid grid-cols-12 gap-4" id="resume-upload-bento-row">
        
        {/* File Drag Zone */}
        <div className="col-span-12 md:col-span-8">
          <div
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileUploadClick}
            className={`h-64 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center p-6 text-center transition-all cursor-pointer relative ${
              isDragging 
                ? "border-indigo-600 bg-indigo-50/40 shadow-inner" 
                : "border-slate-300 bg-white hover:border-slate-400 hover:bg-slate-50/50"
            }`}
            id="drag-and-drop-zone"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".pdf"
              className="hidden"
              id="hidden-resume-file-input"
            />

            <Upload className="w-10 h-10 text-indigo-600 mb-3 animate-pulse" />
            <h3 className="font-extrabold text-sm sm:text-base text-slate-800 mb-1">
              Drag and drop your engineering resume here
            </h3>
            <p className="text-slate-400 text-xs mb-3">
              - Mapped to PDF document type constraints -
            </p>
            <button
              type="button"
              className="px-4 py-2 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold rounded-lg transition"
              id="btn-trigger-upload"
            >
              Browse PDF Drive
            </button>
          </div>
        </div>

        {/* Selected File Tracking & Process Button */}
        <div className="col-span-12 md:col-span-4 bg-white border border-slate-200 rounded-2xl p-6 flex flex-col justify-between" id="bento-selected-file-tracking">
          <div>
            <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Selected File</h3>

            {uploadedFile ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3" id="selected-file-pill">
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg flex-shrink-0">
                    <FileText className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-slate-700 truncate" id="uploaded-file-name">
                      {uploadedFile.name}
                    </p>
                    <p className="text-[10px] text-slate-400 font-medium">
                      {uploadedFile.size}
                    </p>
                  </div>
                </div>
                <button
                  onClick={removeFile}
                  className="p-1.5 hover:bg-rose-50 text-slate-400 hover:text-rose-600 rounded-lg transition flex-shrink-0"
                  title="Remove file"
                  id="btn-remove-pushed-file"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="text-center py-8 border border-slate-150 border-dotted rounded-xl text-slate-400 text-xs italic" id="empty-file-callout">
                No resume file staged yet. Feel free to upload a sample CV.
              </div>
            )}

            {errorMsg && (
              <div className="text-xs text-rose-600 bg-rose-50 p-3.5 rounded-lg border border-rose-100 mt-3 font-medium whitespace-pre-wrap flex flex-col gap-2 leading-relaxed" id="analyzer-error-alert">
                <div className="flex items-center gap-1.5 font-bold">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>Resume Analysis Error</span>
                </div>
                <div>{errorMsg}</div>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={!uploadedFile || isAnalyzing}
            onClick={() => startResumeAnalysis()}
            className="w-full mt-6 py-3 bg-indigo-600 disabled:opacity-50 hover:bg-indigo-700 font-extrabold text-white text-xs rounded-xl tracking-wider uppercase transition shadow-sm"
            id="btn-analyze-resume"
          >
            {isAnalyzing ? "Analyzing Core Metrics..." : "ACTIVATE RESUME AUDIT"}
          </button>
        </div>

      </div>

      {/* AI Analysis Scan Simulation Loader */}
      <AnimatePresence>
        {isAnalyzing && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-indigo-950 p-5 rounded-2xl text-white"
            id="scans-simulation-loader"
          >
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                {analysisStatus}
              </span>
              <span className="text-xs font-bold text-indigo-200">{analysisProgress}%</span>
            </div>
            <div className="w-full bg-slate-900 border border-slate-800/80 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-gradient-to-r from-violet-500 to-indigo-500 h-full transition-all duration-300"
                style={{ width: `${analysisProgress}%` }}
              />
            </div>
            <div className="mt-4 grid grid-cols-4 gap-2 text-center text-[10px] font-mono tracking-tight text-indigo-300">
              <div className={`flex flex-col items-center gap-1 ${analysisStatus === "Upload Complete" || analysisStatus === "PDF Parsed" || analysisStatus === "AI Analysis Running" || analysisStatus === "Results Ready" ? "text-white font-bold" : "opacity-45"}`}>
                <span className="text-xs">●</span>
                <span>Upload Complete</span>
              </div>
              <div className={`flex flex-col items-center gap-1 ${analysisStatus === "PDF Parsed" || analysisStatus === "AI Analysis Running" || analysisStatus === "Results Ready" ? "text-white font-bold" : "opacity-45"}`}>
                <span className="text-xs">●</span>
                <span>PDF Parsed</span>
              </div>
              <div className={`flex flex-col items-center gap-1 ${analysisStatus === "AI Analysis Running" || analysisStatus === "Results Ready" ? "text-white font-bold" : "opacity-45"}`}>
                <span className="text-xs">●</span>
                <span>AI Running</span>
              </div>
              <div className={`flex flex-col items-center gap-1 ${analysisStatus === "Results Ready" ? "text-white font-bold" : "opacity-45"}`}>
                <span className="text-xs">●</span>
                <span>Results Ready</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RESULTS DISPLAY BENTO GRID */}
      {analysisResult && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
          id="resume-results-presentation"
        >
          {/* Main overview metrics line */}
          <div className="grid grid-cols-12 gap-4" id="results-metric-cards">
            
            {/* Resume Score gauge */}
            <div className="col-span-12 sm:col-span-6 md:col-span-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between" id="bento-score-resume">
              <div>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Resume Score</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight text-slate-850">
                    {analysisResult.resumeScore}
                  </span>
                  <span className="text-slate-400 text-xs">/100</span>
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-indigo-600 h-full rounded-full" style={{ width: `${analysisResult.resumeScore}%` }} />
                </div>
                <span className="text-[9px] text-indigo-700 font-extrabold block mt-2">
                  Formatting rating: {analysisResult.formattingRating}
                </span>
              </div>
            </div>

            {/* ATS Score check */}
            <div className="col-span-12 sm:col-span-6 md:col-span-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between" id="bento-score-ats">
              <div>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">ATS Scanner Compatibility</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight text-indigo-600">
                    {analysisResult.atsScore}%
                  </span>
                </div>
              </div>
              <div className="mt-4">
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${analysisResult.atsScore}%` }} />
                </div>
                <span className="text-[9px] text-slate-500 block mt-2 font-medium">
                  Matches parsing structures of major platforms.
                </span>
              </div>
            </div>

            {/* Target Role validation */}
            <div className="col-span-12 sm:col-span-6 md:col-span-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between" id="bento-score-target">
              <div>
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Sector Match Target</h3>
                <p className="text-sm font-extrabold text-slate-800 tracking-tight mt-1 truncate">
                  {analysisResult.targetRole}
                </p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Evaluated with {analysisResult.wordCount} words.
                </p>
              </div>
              <div className="pt-3 border-t border-slate-100 text-[10px] text-green-600 font-extrabold uppercase">
                Active Standards loaded
              </div>
            </div>

            {/* General Advice Summary card */}
            <div className="col-span-12 sm:col-span-6 md:col-span-3 bg-indigo-900 rounded-2xl p-5 text-white flex flex-col justify-between" id="bento-score-advice">
              <div>
                <span className="text-[9px] font-bold text-indigo-300 uppercase tracking-widest">Mentor Quick Advice</span>
                <p className="text-xs text-indigo-150 leading-relaxed mt-2 italic font-normal">
                  "Your resume lists relevant raw materials but lacks strong quantitative bullet impacts showing product scale or concurrency benefits."
                </p>
              </div>
            </div>

          </div>

          {/* Detailed results Bento sub-elements */}
          <div className="grid grid-cols-12 gap-4" id="results-bento-breakdowns">
            
            {/* Strengths Widget */}
            <div className="col-span-12 md:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-6" id="bento-breakdown-strengths">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Resume Technical Assets Found ({analysisResult.strengths.length})
              </h3>
              <ul className="space-y-3">
                {analysisResult.strengths.map((item, idx) => (
                  <li key={idx} className="flex gap-2 text-xs md:text-sm text-slate-700 leading-relaxed items-start">
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Weaknesses and layout gaps */}
            <div className="col-span-12 md:col-span-6 bg-slate-50 border border-slate-200 rounded-2xl p-6" id="bento-breakdown-weaknesses">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 text-rose-500" />
                Identified Flaws & Critical Gaps ({analysisResult.weaknesses.length})
              </h3>
              <ul className="space-y-3">
                {analysisResult.weaknesses.map((item, idx) => (
                  <li key={idx} className="flex gap-2 text-xs md:text-sm text-slate-700 leading-relaxed items-start">
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-rose-500 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Missing Skills pills section */}
            <div className="col-span-12 bg-white border border-slate-200 rounded-2xl p-6" id="bento-breakdown-missing-skills">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3">
                Missing Key Tool Keywords Detected
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Recruiters use spiders filtering these exact tags for the <span className="font-bold text-indigo-700">{analysisResult.targetRole}</span> track. Adding them into appropriate project context blocks will boost your ATS results:
              </p>
              <div className="flex flex-wrap gap-2" id="missing-skills-pillbox">
                {analysisResult.missingSkills.map((skill) => (
                  <span 
                    key={skill} 
                    className="px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-50 text-amber-850 border border-amber-100 flex items-center gap-1"
                  >
                    <ChevronRight className="w-3.5 h-3.5 text-amber-600 flex-shrink-0" />
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Suggested Certifications to enhance credibility */}
            <div className="col-span-12 md:col-span-4 bg-slate-900 border border-slate-800 text-white rounded-2xl p-6 flex flex-col justify-between" id="bento-breakdown-certs">
              <div>
                <h3 className="text-[10px] font-bold text-indigo-300 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-indigo-400" />
                  Highly Mapped Certifications
                </h3>
                <p className="text-xs text-slate-300 mt-1 mb-4 leading-relaxed">
                  These verified exam boards carry substantial visual weight inside recruiter screen sweeps:
                </p>
                <div className="space-y-3">
                  {analysisResult.suggestedCertifications.map((cert) => (
                    <div key={cert} className="p-3 bg-slate-850 border border-slate-800 rounded-xl text-xs text-slate-200 flex items-start gap-2">
                      <ChevronRight className="w-4 h-4 text-indigo-400 mt-0.5 flex-shrink-0" />
                      <span className="font-semibold">{cert}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Dynamic customized projects proposals to overcome existing CV gaps */}
            <div className="col-span-12 md:col-span-8 bg-white border border-slate-200 rounded-2xl p-6" id="bento-breakdown-projects">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-indigo-600" />
                Proposed CV Booster Projects
              </h3>
              <p className="text-xs text-slate-500 mt-1 mb-4 leading-relaxed">
                Add these bespoke architectures to bypass trivial tutorial patterns. Use the formatted CV highlights on your resume:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {analysisResult.suggestedProjects.map((proj, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col justify-between" id={`bento-suggested-proj-${idx}`}>
                    <div>
                      <div className="flex justify-between items-start gap-2 mb-1.5">
                        <span className="text-xs font-extrabold text-slate-900">{proj.title}</span>
                        <span className="text-[9px] font-bold bg-indigo-50 text-indigo-700 px-1.5 py-0.5 rounded">
                          {proj.difficulty}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-550 leading-relaxed mb-3">
                        {proj.description}
                      </p>
                    </div>
                    <div className="p-2.5 bg-indigo-50/50 border border-indigo-100 rounded-lg">
                      <span className="block text-[8px] uppercase tracking-wider font-extrabold text-indigo-750 mb-0.5">Bullet highlight</span>
                      <p className="text-[10px] text-slate-700 leading-normal italic font-medium">
                        "{proj.resumeHighlight}"
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>

          <div className="pt-6 border-t border-slate-100 flex justify-center">
            <DownloadReportButton context="resume" />
          </div>

        </motion.div>
      )}

      <ResumeJobMatcher 
        rawFile={rawFile} 
        onFileSelected={(file) => {
          if (file) {
            setRawFile(file);
            const sizeInKB = Math.round(file.size / 1024);
            const formattedSize = sizeInKB > 1024 ? `${(sizeInKB / 1024).toFixed(1)} MB` : `${sizeInKB} KB`;
            setUploadedFile({
              name: file.name,
              size: formattedSize,
              type: file.type
            });
            setAnalysisResult(null);
          } else {
            setRawFile(null);
            setUploadedFile(null);
            setAnalysisResult(null);
            setAnalysisProgress(0);
          }
        }} 
      />

    </div>
  );
}
