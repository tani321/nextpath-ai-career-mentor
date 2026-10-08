import { useState, useRef, useEffect } from "react";
import { 
  MessageSquare, 
  Send, 
  Sparkles, 
  User, 
  Loader2, 
  HelpCircle, 
  Trash2,
  Compass,
  ArrowRight
} from "lucide-react";
import { useSessionData } from "../context/SessionContext";

export default function CareerCoach() {
  const {
    analysisResult,
    jobMatchResult,
    roadmapData,
    interviewPrepResult,
    coachChatHistory,
    setCoachChatHistory
  } = useSessionData();

  const [inputVal, setInputVal] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [coachChatHistory, isLoading]);

  // Check if at least one piece of data exists
  const hasInputs = !!(analysisResult || jobMatchResult || roadmapData || interviewPrepResult);

  // Sample quick questions
  const SUGGESTED_PROMPTS = [
    "How can I improve my ATS score?",
    "What skills should I learn next?",
    "Am I internship ready?",
    "Which certification should I pursue first?",
    "What project should I build next?",
    "How can I improve my resume?",
    "What should I study this month?"
  ];

  const handleSendMessage = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    setErrorMsg("");
    const userMessage = { role: "user" as const, text: textToSend };
    const newHistory = [...coachChatHistory, userMessage];
    
    // Optimistic update
    setCoachChatHistory(newHistory);
    setInputVal("");
    setIsLoading(true);

    // Context preparation
    const contextData = {
      resumeScore: analysisResult?.resumeScore ?? null,
      atsScore: analysisResult?.atsCompatibilityScore ?? "N/A",
      matchScore: jobMatchResult?.matchScore ?? null,
      readinessScore: interviewPrepResult?.readinessScore ?? "N/A",
      strengths: analysisResult?.strengths ?? [],
      weaknesses: analysisResult?.weaknesses ?? [],
      skillGaps: analysisResult?.missingSkills ?? jobMatchResult?.missingSkillsFromJD ?? [],
      certifications: analysisResult?.certificationsSuggested ?? [],
      roadmapSummary: roadmapData?.careerGoal ?? null
    };

    try {
      const response = await fetch("/api/career-coach-chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: newHistory,
          contextData
        })
      });

      if (!response.ok) {
        let errTxt = "Could not reach career coach advisor.";
        try {
          const errJSON = await response.json();
          errTxt = errJSON.error || errTxt;
        } catch {}
        throw new Error(errTxt);
      }

      const resJSON = await response.json();
      if (resJSON.success && resJSON.text) {
        setCoachChatHistory([...newHistory, { role: "model" as const, text: resJSON.text }]);
      } else {
        throw new Error(resJSON.error || "An unexpected chat response error occurred.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || "Apologies, an unexpected network exception occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setCoachChatHistory([]);
    setErrorMsg("");
  };

  return (
    <div className="max-w-4xl mx-auto px-4" id="career-coach-component">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl border border-slate-100 p-6 md:p-8 shadow-xs mb-8" id="career-coach-hero">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-150 text-indigo-700 text-3xs font-black uppercase tracking-wider">
              <Compass className="w-3.5 h-3.5" />
              NextPath Advisor
            </div>
            <h1 className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight">
              Personalized AI Career Coach
            </h1>
            <p className="text-slate-500 text-sm leading-relaxed max-w-xl">
              Ask customized questions about your skill levels, next actions, resume polish parameters, and study schedules based entirely on your analyzed profile.
            </p>
          </div>

          {hasInputs && coachChatHistory.length > 0 && (
            <button
              onClick={handleClearHistory}
              className="flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-100 hover:border-rose-100 transition duration-150 cursor-pointer"
              title="Clear active chat history"
              id="btn-clear-chat"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear Chat
            </button>
          )}
        </div>
      </div>

      {/* Main Container */}
      {!hasInputs ? (
        <div className="bg-white rounded-3xl border border-slate-100 p-8 text-center text-slate-500 shadow-xs" id="career-coach-locked">
          <HelpCircle className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <h3 className="font-extrabold text-slate-800 text-lg mb-2">
            Career Coach is Currently Locked
          </h3>
          <p className="text-sm text-slate-400 max-w-md mx-auto leading-relaxed mb-6">
            Please generate Resume Analysis, Job Match, or Career Roadmap results before using Career Coach.
          </p>
          <div className="text-4xs font-bold uppercase tracking-widest text-slate-300">
            Guarantees strict data privacy & session-only memory
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6" id="career-coach-chat-arena">
          
          {/* Left Sidebar: Context / suggestions */}
          <div className="md:col-span-1 space-y-4" id="chat-sidebar">
            <div className="bg-white border border-slate-100 p-5 rounded-2xl shadow-3xs space-y-4">
              <span className="block text-4xs font-extrabold text-slate-400 uppercase tracking-widest">
                Suggested Inquiries
              </span>
              <div className="flex flex-col gap-2">
                {SUGGESTED_PROMPTS.map((prompt, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(prompt)}
                    disabled={isLoading}
                    className="group w-full text-left p-2.5 rounded-xl text-3xs font-bold text-slate-600 hover:text-indigo-700 bg-slate-50/50 hover:bg-indigo-50/40 border border-slate-100 hover:border-indigo-100 leading-normal transition-all duration-150 cursor-pointer flex items-start gap-1.5 disabled:opacity-40"
                    id={`suggested-prompt-${idx}`}
                  >
                    <ArrowRight className="w-3 h-3 text-slate-400 group-hover:text-indigo-500 transition-transform group-hover:translate-x-0.5 mt-0.5 flex-shrink-0" />
                    <span>{prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Right Area: Chat Console */}
          <div className="md:col-span-3 flex flex-col h-[520px] bg-white border border-slate-100 rounded-3xl shadow-3xs overflow-hidden" id="chat-console">
            
            {/* Messages Stream */}
            <div className="flex-grow p-6 overflow-y-auto space-y-4 bg-slate-50/30 scrollbar-thin" id="messages-container">
              
              {/* Introduction bubble */}
              {coachChatHistory.length === 0 && (
                <div className="flex gap-3 max-w-[85%] animate-fade-in" id="intro-bubble">
                  <div className="w-8 h-8 rounded-full bg-indigo-55 bg-indigo-600 flex items-center justify-center text-white flex-shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div className="bg-white border border-slate-100 p-4 rounded-2xl rounded-tl-none shadow-3xs space-y-2">
                    <p className="font-extrabold text-slate-850 text-xs text-slate-800">
                      NextPath Career Coach
                    </p>
                    <p className="text-slate-650 text-xs leading-relaxed text-slate-600">
                      Hello! I am your session career mentor. Based on your parsed resume, matched job roles, or custom timeline roadmap, ask me any target coaching question. 
                    </p>
                    <p className="text-slate-450 text-3xs text-slate-400">
                      I work entirely in-memory—no files or profiles are ever saved to the cloud.
                    </p>
                  </div>
                </div>
              )}

              {/* Chat Stream */}
              {coachChatHistory.map((m, idx) => {
                const isUser = m.role === "user";
                return (
                  <div 
                    key={idx} 
                    className={`flex gap-3 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : ""} animate-fade-in`}
                    id={`chat-bubble-${idx}`}
                  >
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isUser ? "bg-indigo-100 text-indigo-700" : "bg-indigo-600 text-white"
                    }`}>
                      {isUser ? <User className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                    </div>
                    <div className={`p-4 rounded-2xl shadow-3xs space-y-1 ${
                      isUser 
                        ? "bg-indigo-600 text-white rounded-tr-none" 
                        : "bg-white border border-slate-100 text-slate-700 rounded-tl-none"
                    }`}>
                      <span className={`block text-4xs font-black uppercase tracking-wider ${
                        isUser ? "text-indigo-200" : "text-slate-400"
                      }`}>
                        {isUser ? "You" : "Coach"}
                      </span>
                      <p className="text-xs leading-relaxed whitespace-pre-wrap font-medium">
                        {m.text}
                      </p>
                    </div>
                  </div>
                );
              })}

              {/* Loading Response */}
              {isLoading && (
                <div className="flex gap-3 max-w-[80%]" id="chat-loading-indicator">
                  <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center flex-shrink-0">
                    <Sparkles className="w-4 h-4 animate-spin" />
                  </div>
                  <div className="bg-slate-100/60 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin text-slate-500" />
                    <span className="text-xs font-bold text-slate-500">
                      Coaching advisor is typing...
                    </span>
                  </div>
                </div>
              )}

              {/* Error Alert inside stream */}
              {errorMsg && (
                <div className="p-3 bg-rose-50 border border-rose-150 text-rose-800 text-xs rounded-xl flex items-center gap-2" id="chat-stream-error">
                  <HelpCircle className="w-4 h-4 text-rose-500" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Input Footer */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendMessage(inputVal);
              }}
              className="p-4 bg-slate-50/60 border-t border-slate-100 flex gap-2.5 items-center"
              id="coach-input-form"
            >
              <input
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                disabled={isLoading}
                placeholder={isLoading ? "Please wait..." : "Ask your career coach a question..."}
                className="flex-grow bg-white border border-slate-200 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-100 rounded-xl px-4 py-3 text-xs md:text-sm text-slate-700 outline-none placeholder-slate-400 transition"
                id="coach-chat-input-box"
              />
              <button
                type="submit"
                disabled={isLoading || !inputVal.trim()}
                className="p-3 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white rounded-xl transition duration-150 disabled:opacity-40 disabled:cursor-not-allowed flex-shrink-0 flex items-center justify-center shadow-md shadow-indigo-100 cursor-pointer"
                title="Send query"
                id="btn-send-coach-msg"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}
