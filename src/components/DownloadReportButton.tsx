import { useState } from "react";
import { jsPDF } from "jspdf";
import { FileDown, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useSessionData } from "../context/SessionContext";

interface DownloadReportButtonProps {
  context: "resume" | "match" | "roadmap" | "general";
}

export default function DownloadReportButton({ context }: DownloadReportButtonProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const {
    analysisResult: resumeData,
    jobMatchResult: matchData,
    roadmapData,
  } = useSessionData();

  const hasData = !!(resumeData || matchData || roadmapData);

  const handleDownloadReport = async () => {
    if (!hasData) return;
    setIsGenerating(true);

    try {
      // 1. Initialize Document
      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      let y = 32; // initial height below page margins

      // Helpers for text flow and page breaking
      const drawTextLine = (
        text: string,
        x: number,
        fontSize: number,
        style: "normal" | "bold" | "italic" = "normal",
        color: [number, number, number] = [51, 65, 85],
        spacing: number = 5
      ): void => {
        doc.setFont("helvetica", style);
        doc.setFontSize(fontSize);
        doc.setTextColor(color[0], color[1], color[2]);

        const lines = doc.splitTextToSize(text, 180);
        for (let i = 0; i < lines.length; i++) {
          if (y > 270) {
            doc.addPage();
            y = 25;
          }
          doc.text(lines[i], x, y);
          y += spacing;
        }
      };

      const drawSectionHeader = (title: string): void => {
        if (y > 250) {
          doc.addPage();
          y = 25;
        }
        
        // Solid left vertical indicator
        doc.setFillColor(79, 70, 229); // indigo-600
        doc.rect(15, y - 4, 3, 6, "F");

        doc.setFont("helvetica", "bold");
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42); // slate-900
        doc.text(title.toUpperCase(), 21, y);

        // Right side horizontal line spacer
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(0.25);
        const textWidth = doc.getTextWidth(title.toUpperCase());
        doc.line(21 + textWidth + 4, y - 1, 195, y - 1);

        y += 8;
      };

      const drawBulletsList = (items: string[], emptyText: string = "No information generated."): void => {
        if (!items || items.length === 0) {
          drawTextLine(emptyText, 20, 8.5, "italic", [148, 163, 184], 4.5);
          y += 2;
          return;
        }

        items.forEach((item) => {
          doc.setFont("helvetica", "bold");
          doc.setFontSize(9);
          doc.setTextColor(79, 70, 229);
          
          if (y > 270) {
            doc.addPage();
            y = 25;
          }
          doc.text("*", 20, y + 0.5); // clean bullet symbol

          drawTextLine(item, 24, 8.5, "normal", [51, 65, 85], 4.5);
        });
        y += 2;
      };

      const drawMetricsCard = (
        title: string,
        score: string | number,
        desc: string,
        x: number,
        w: number,
        h: number
      ) => {
        // Background card fill
        doc.setFillColor(248, 250, 252); // slate-50
        doc.rect(x, y, w, h, "F");

        // Rounded borders or clean thin bounds
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(0.2);
        doc.rect(x, y, w, h, "D");

        // Render Title
        doc.setFont("helvetica", "bold");
        doc.setFontSize(6.5);
        doc.setTextColor(100, 116, 139); // slate-500
        doc.text(title.toUpperCase(), x + 4, y + 5);

        // Render Score Value
        doc.setFont("helvetica", "bold");
        doc.setFontSize(15);
        doc.setTextColor(79, 70, 229);
        doc.text(String(score), x + 4, y + 11.5);

        // Render Description
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text(desc, x + 4, y + 15.5);
      };

      // --- COVER HEADER BLOCK ---
      doc.setFillColor(30, 27, 75); // ultra-dark indigo slate
      doc.rect(15, y - 12, 180, 22, "F");

      doc.setFont("helvetica", "bold");
      doc.setFontSize(13);
      doc.setTextColor(255, 255, 255);
      doc.text("NEXTPATH AI CAREER MENTOR REPORT", 20, y - 2);

      const currentDateText = new Date().toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7.5);
      doc.setTextColor(199, 210, 254);
      doc.text(`DATE ISSUED: ${currentDateText}`, 20, y + 5);

      y += 18;

      // --- 1. CANDIDATE RESUME SUMMARY ---
      drawSectionHeader("1. Candidate Resume Summary");
      const targetRoleName = resumeData?.targetRole || matchData?.jobTitle || roadmapData?.careerGoal || "General Engineering Candidate";
      const fileNameStr = resumeData?.fileName || "Active uploaded PDF";
      const wordCountVal = resumeData?.wordCount || "N/A";
      
      drawTextLine(`Target Track: ${targetRoleName}`, 18, 9, "bold", [15, 23, 42], 5);
      drawTextLine(`Analyzed Source File: ${fileNameStr}`, 18, 8.5, "normal", [71, 85, 105], 4.5);
      drawTextLine(`Processed CV Word Count: ${wordCountVal}`, 18, 8.5, "normal", [71, 85, 105], 4.5);
      y += 4;

      // --- 2. RESUME ANALYSIS ---
      drawSectionHeader("2. Resume Diagnostic Audit");
      if (resumeData) {
        // Draw score cards
        drawMetricsCard("Resume Score", `${resumeData.resumeScore}/100`, `Visual and layout audit`, 15, 58, 19);
        drawMetricsCard("ATS Scanner Rank", `${resumeData.atsScore}%`, `Algorithmic crawl test`, 76, 58, 19);
        drawMetricsCard("Format Rating", String(resumeData.formattingRating).toUpperCase(), `Recruiter presentation`, 137, 58, 19);
        y += 24;

        // Strengths & Flaws
        drawTextLine("Core Strengths & Highlights", 18, 8.5, "bold", [15, 23, 42], 4);
        drawBulletsList(resumeData.strengths);

        drawTextLine("Identified Flaws & Structural Gaps", 18, 8.5, "bold", [15, 23, 42], 4);
        drawBulletsList(resumeData.weaknesses);

        // Missing Skills
        drawTextLine("Recommended ATS Tool Tags", 18, 8.5, "bold", [15, 23, 42], 4);
        const mappedSkills = resumeData.missingSkills ? resumeData.missingSkills.join(", ") : "None";
        drawTextLine(mappedSkills, 20, 8.5, "normal", [51, 65, 85], 4.5);
        y += 5;
      } else {
        drawTextLine("No baseline Resume Audit generated yet in this session.", 18, 8.5, "italic", [148, 163, 184], 4.5);
        y += 3;
      }
      y += 3;

      // --- 3. JOB MATCH ANALYSIS ---
      drawSectionHeader("3. Job Match Comparative Alignment");
      if (matchData) {
        // Draw match scores cards
        drawMetricsCard("Core Overall Match", `${matchData.overallMatchScore || 70}/100`, `CV overlap to descriptor`, 15, 58, 19);
        drawMetricsCard("ATS Target Match", `${matchData.atsMatchScore || matchData.atsScore || 75}%`, `Spider crawlers check`, 76, 58, 19);
        drawMetricsCard("Skills Fit Rate", `${matchData.skillMatchPercentage || 65}%`, `Specific tool compatibility`, 137, 58, 19);
        y += 24;

        // Match strengths / Gaps
        drawTextLine("Matched Overlapping Strengths", 18, 8.5, "bold", [15, 23, 42], 4);
        drawBulletsList(matchData.strengths);

        drawTextLine("Missing Keywords and Technologies", 18, 8.5, "bold", [15, 23, 42], 4);
        const missingWordsList = [...(matchData.missingSkills || []), ...(matchData.missingKeywords || [])];
        if (missingWordsList.length > 0) {
          drawBulletsList(missingWordsList);
        } else {
          drawTextLine("Perfect match coverage. No missing key tools diagnosed.", 20, 8.5, "normal", [51, 65, 85], 4.5);
          y += 3;
        }

        drawTextLine("Bespoke tailoring recommendations", 18, 8.5, "bold", [15, 23, 42], 4);
        drawBulletsList(matchData.recommendedImprovements);
      } else {
        drawTextLine("No specific Job Decription matched yet in this session.", 18, 8.5, "italic", [148, 163, 184], 4.5);
        y += 3;
      }
      y += 3;

      // --- 4. 5-MONTH CAREER ROADMAP & BOOSTER PROJECTS ---
      drawSectionHeader("4. 5-Month Custom Learning Curriculum");
      if (roadmapData) {
        // Readiness Score
        drawMetricsCard("Current readiness", `${roadmapData.currentReadinessScore}%`, `Estimated starting score`, 15, 58, 19);
        drawMetricsCard("Career track destination", roadmapData.careerGoal ? roadmapData.careerGoal.substring(0, 15) : "Software", `Target industry role`, 76, 119, 19);
        y += 24;

        // Roadmap Months
        drawTextLine("Cronological Custom Milestones", 18, 9, "bold", [15, 23, 42], 4.5);
        
        // Month 1 Plan
        if (roadmapData.learningRoadmap?.month1) {
          drawTextLine("Month 1: Accelerated Core Skill Building", 18, 8.5, "bold", [79, 70, 229], 4.5);
          const skills1 = roadmapData.learningRoadmap.month1.skillsToLearn ? roadmapData.learningRoadmap.month1.skillsToLearn.join(", ") : "Programming Concepts";
          drawTextLine(`* Skills to Learn: ${skills1}`, 20, 8, "normal", [51, 65, 85], 4);
          drawTextLine(`* Daily practice track: ${roadmapData.learningRoadmap.month1.practiceActivity}`, 20, 8, "normal", [71, 85, 105], 4);
          y += 2.5;
        }

        // Month 2 Plan
        if (roadmapData.learningRoadmap?.month2) {
          drawTextLine("Month 2: Advanced Integrations & Tooling", 18, 8.5, "bold", [79, 70, 229], 4.5);
          const skills2 = roadmapData.learningRoadmap.month2.skillsToLearn ? roadmapData.learningRoadmap.month2.skillsToLearn.join(", ") : "Advanced Systems";
          drawTextLine(`* Skills to Learn: ${skills2}`, 20, 8, "normal", [51, 65, 85], 4);
          drawTextLine(`* Daily practice track: ${roadmapData.learningRoadmap.month2.practiceActivity}`, 20, 8, "normal", [71, 85, 105], 4);
          y += 2.5;
        }

        // Month 3 Mini Project Plan
        if (roadmapData.learningRoadmap?.month3?.miniProject) {
          drawTextLine("Month 3: Mini Project Integration", 18, 8.5, "bold", [79, 70, 229], 4.5);
          drawTextLine(`* Mini Project Title: ${roadmapData.learningRoadmap.month3.miniProject.title}`, 20, 8, "bold", [15, 23, 42], 4);
          drawTextLine(`* Project Guidelines: ${roadmapData.learningRoadmap.month3.miniProject.description}`, 20, 8, "normal", [51, 65, 85], 4);
          y += 2.5;
        }

        // Month 4 Intermediate Project Plan
        if (roadmapData.learningRoadmap?.month4?.intermediateProject) {
          drawTextLine("Month 4: Professional Intermediate Architecture Portfolio", 18, 8.5, "bold", [79, 70, 229], 4.5);
          drawTextLine(`* Portfolio Project: ${roadmapData.learningRoadmap.month4.intermediateProject.title}`, 20, 8, "bold", [15, 23, 42], 4);
          drawTextLine(`* Project Scope: ${roadmapData.learningRoadmap.month4.intermediateProject.description}`, 20, 8, "normal", [51, 65, 85], 4);
          y += 2.5;
        }

        // Month 5 Interview Prep
        if (roadmapData.learningRoadmap?.month5) {
          drawTextLine("Month 5: Hiring Sweep & Interview Strategies", 18, 8.5, "bold", [79, 70, 229], 4.5);
          drawTextLine(`* Technical Prep Plan: ${roadmapData.learningRoadmap.month5.interviewPrep}`, 20, 8, "normal", [51, 65, 85], 4.5);
          y += 2.5;
        }

        // Top Strengths & Skill Gaps
        drawTextLine("Track Core Personal Strengths", 18, 8.5, "bold", [15, 23, 42], 4);
        drawBulletsList(roadmapData.topStrengths || []);

        drawTextLine("Urgent Learning Gaps Identified", 18, 8.5, "bold", [15, 23, 42], 4);
        drawBulletsList(roadmapData.topSkillGaps || []);

      } else {
        drawTextLine("No comprehensive 5-Month Career Roadmap compiled yet in this session.", 18, 8.5, "italic", [148, 163, 184], 4.5);
        y += 3;
      }
      y += 3;

      // --- 5. INDUSTRY RECOMMENDATIONS ---
      drawSectionHeader("5. Proposed Certification Tracks");
      const certsList = [
        ...(resumeData?.suggestedCertifications || []),
        ...(roadmapData?.recommendedCertifications || [])
      ];
      const uniqueCerts = Array.from(new Set(certsList));
      if (uniqueCerts.length > 0) {
        drawBulletsList(uniqueCerts);
      } else {
        drawBulletsList(["AWS Certified Cloud Practitioner", "Docker Certified Associate", "CompTIA Security+"]);
      }

      // --- OVERALL METADATA FOOTER PROCESSOR ---
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);

        // Header Border Accent Line
        doc.setDrawColor(79, 70, 229); // primary indigo
        doc.setLineWidth(0.4);
        doc.line(15, 12, 195, 12);

        // Header Title Text
        doc.setFont("helvetica", "bold");
        doc.setFontSize(7.5);
        doc.text("NEXTPATH AI CAREER CO-PILOT", 15, 9);

        // Header Today date indication
        const todayDateStr = new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        });
        doc.setFont("helvetica", "normal");
        doc.setTextColor(100, 116, 139);
        doc.text(`SESSION REPORT ID: NP-${Math.floor(100000 + Math.random() * 900000)} | ${todayDateStr}`, 115, 9);

        // Footer Border Accent Line
        doc.setDrawColor(226, 232, 240); // slate-200
        doc.setLineWidth(0.2);
        doc.line(15, 282, 195, 282);

        // Footer Page numbering
        doc.setFont("helvetica", "normal");
        doc.setFontSize(7);
        doc.setTextColor(148, 163, 184);
        doc.text("CONFIDENTIAL | GENERATED SECURELY VIA CLIENT NEXTPATH BROWSER ENGINE.", 15, 287);
        doc.text(`Page ${i} of ${totalPages}`, 182, 287);
      }

      // Save file with automated descriptive timestamp
      const fileSuffix = targetRoleName ? targetRoleName.toLowerCase().replace(/\s+/g, "-") : "report";
      doc.save(`nextpath-career-${fileSuffix}.pdf`);
    } catch (pdfErr) {
      console.error("PDF generation compilation issue:", pdfErr);
    } finally {
      setIsGenerating(false);
    }
  };

  if (!hasData) {
    return (
      <div className="bg-amber-50/50 border border-amber-100/70 p-4 rounded-xl flex items-center gap-3 max-w-lg mx-auto" id="download-report-missing-alert">
        <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
        <p className="text-amber-850 font-medium text-[11px] leading-relaxed">
          Generate analysis before exporting a report. Upload your resume or match against a job description first.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 bg-slate-50 border border-slate-200/80 rounded-2xl max-w-sm mx-auto" id="download-report-box">
      <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 mb-1">
        Consolidated Exporter
      </span>
      <h5 className="text-[12px] font-bold text-slate-800 text-center mb-3">
        Download professional multi-page career portfolio
      </h5>
      <button
        onClick={handleDownloadReport}
        disabled={isGenerating}
        className={`px-5 py-3 rounded-xl font-extrabold text-xs tracking-tight flex items-center justify-center gap-2 transition duration-200 shadow-sm border-2 ${
          isGenerating 
            ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed" 
            : "bg-white hover:bg-slate-50 active:bg-slate-100 border-indigo-600 hover:border-indigo-700 text-slate-900 hover:text-black cursor-pointer"
        }`}
        id="btn-download-career-report"
      >
        {isGenerating ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Generating PDF...
          </>
        ) : (
          <>
            <FileDown className="w-3.5 h-3.5" />
            Download Career Report
          </>
        )}
      </button>
    </div>
  );
}
