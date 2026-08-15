import React, { useState, useEffect } from "react";
import axios from "axios";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Award,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  FileCheck2,
  GraduationCap,
  HelpCircle,
  History,
  Loader2,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import InterviewPrepPage from "@/pages/InterviewPrepPage";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DOMAINS = [
  "Fullstack Web Development",
  "Frontend React & JavaScript",
  "Backend Node.js & Databases",
  "Data Structures & Algorithms",
  "System Design & Architecture",
  "Python & AI Engineering",
];

const LEVELS = ["Junior / Entry Level", "Mid-Level", "Senior / Lead"];

export default function PracticePage() {
  const [activeTab, setActiveTab] = useState("oa");

  // --- OA Test State ---
  const [oaStage, setOaStage] = useState("config"); // "config" | "testing" | "results"
  const [domain, setDomain] = useState(DOMAINS[0]);
  const [level, setLevel] = useState("Mid-Level");
  const [duration, setDuration] = useState("15");
  const [questionCount, setQuestionCount] = useState("5");

  const [generating, setGenerating] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [userAnswers, setUserAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);

  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  useEffect(() => {
    fetchOaHistory();
  }, []);

  const fetchOaHistory = async () => {
    setLoadingHistory(true);
    try {
      const { data } = await axios.get(`${API}/oa-tests`, { withCredentials: true });
      setHistory(data || []);
    } catch (e) {
      // ignore
    } finally {
      setLoadingHistory(false);
    }
  };

  // Timer countdown hook
  useEffect(() => {
    if (oaStage !== "testing" || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          toast.warning("Time's up! Auto-submitting assessment...");
          handleOaSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [oaStage, timeLeft]);

  const handleStartOa = async () => {
    setGenerating(true);
    try {
      const { data } = await axios.post(
        `${API}/generate-oa-test`,
        {
          domain,
          level,
          duration_minutes: parseInt(duration),
          count: parseInt(questionCount),
        },
        { withCredentials: true }
      );

      if (!data.questions || data.questions.length === 0) {
        toast.error("Failed to generate test questions. Please try again.");
        return;
      }

      setQuestions(data.questions);
      setUserAnswers({});
      setCurrentIdx(0);
      setTimeLeft(parseInt(duration) * 60);
      setOaStage("testing");
      toast.success("OA Assessment started! Best of luck!");
    } catch (e) {
      const msg = e.response?.data?.message || e.message;
      toast.error(msg || "Failed to generate OA test.");
    } finally {
      setGenerating(false);
    }
  };

  const handleSelectOption = (qIdx, optIdx) => {
    setUserAnswers((prev) => ({
      ...prev,
      [qIdx]: optIdx,
    }));
  };

  const handleOaSubmit = async () => {
    setSubmitting(true);
    try {
      const { data } = await axios.post(
        `${API}/submit-oa-test`,
        {
          domain,
          level,
          duration_minutes: parseInt(duration),
          questions,
          user_answers: userAnswers,
        },
        { withCredentials: true }
      );

      setResults(data.results);
      setOaStage("results");
      fetchOaHistory();
      toast.success("OA Test submitted & evaluated!");
    } catch (e) {
      const msg = e.response?.data?.message || e.message;
      toast.error(msg || "Submission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="practice-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6 gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Badge className="rounded-none bg-[#002FA7]/10 text-[#002FA7] border-0 text-xs font-mono">
                PRACTICE & ASSESSMENT HUB
              </Badge>
            </div>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950"
              style={{ fontFamily: "Manrope, sans-serif" }}
            >
              Career Assessment & Prep
            </h1>
            <p className="text-sm text-zinc-500 mt-1">
              Test your technical skills with timed Online Assessments or practice AI mock interviews.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant={activeTab === "oa" ? "default" : "outline"}
              onClick={() => setActiveTab("oa")}
              className={`rounded-none h-10 ${
                activeTab === "oa" ? "bg-[#002FA7] text-white" : "border-zinc-300"
              }`}
            >
              <FileCheck2 className="w-4 h-4 mr-2" /> OA Mock Test
            </Button>
            <Button
              variant={activeTab === "interview" ? "default" : "outline"}
              onClick={() => setActiveTab("interview")}
              className={`rounded-none h-10 ${
                activeTab === "interview" ? "bg-[#002FA7] text-white" : "border-zinc-300"
              }`}
            >
              <GraduationCap className="w-4 h-4 mr-2" /> Interview Prep
            </Button>
          </div>
        </div>

        {/* Tab 1: OA Mock Test */}
        {activeTab === "oa" && (
          <div className="space-y-6">
            {/* STAGE 1: CONFIG */}
            {oaStage === "config" && (
              <div className="grid lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 border border-zinc-200 bg-white p-6">
                  <div className="flex items-center gap-3 pb-4 mb-6 border-b border-zinc-100">
                    <div className="w-10 h-10 bg-[#002FA7]/10 flex items-center justify-center">
                      <Code2 className="w-5 h-5 text-[#002FA7]" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-zinc-950" style={{ fontFamily: "Manrope, sans-serif" }}>
                        Configure Online Assessment (OA)
                      </h2>
                      <p className="text-xs text-zinc-500">
                        Customize domain, experience level, and test duration.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-1.5">
                      <label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">
                        Technical Domain / Skill *
                      </label>
                      <Select value={domain} onValueChange={setDomain}>
                        <SelectTrigger className="rounded-none border-zinc-300 h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="rounded-none">
                          {DOMAINS.map((d) => (
                            <SelectItem key={d} value={d}>
                              {d}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">
                          Experience Level
                        </label>
                        <Select value={level} onValueChange={setLevel}>
                          <SelectTrigger className="rounded-none border-zinc-300 h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-none">
                            {LEVELS.map((l) => (
                              <SelectItem key={l} value={l}>
                                {l}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">
                          Test Duration
                        </label>
                        <Select value={duration} onValueChange={setDuration}>
                          <SelectTrigger className="rounded-none border-zinc-300 h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-none">
                            <SelectItem value="10">10 Minutes</SelectItem>
                            <SelectItem value="15">15 Minutes</SelectItem>
                            <SelectItem value="30">30 Minutes</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">
                          Questions Count
                        </label>
                        <Select value={questionCount} onValueChange={setQuestionCount}>
                          <SelectTrigger className="rounded-none border-zinc-300 h-10">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="rounded-none">
                            <SelectItem value="5">5 Questions</SelectItem>
                            <SelectItem value="10">10 Questions</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-zinc-100">
                      <Button
                        onClick={handleStartOa}
                        disabled={generating}
                        className="w-full rounded-none bg-[#002FA7] hover:bg-[#002480] text-white h-11 font-semibold"
                      >
                        {generating ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating Assessment...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 mr-2" /> Start Timed OA Test
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* History Column */}
                <div className="border border-zinc-200 bg-white">
                  <div className="p-4 border-b border-zinc-200 flex items-center justify-between">
                    <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Past OA Attempts</p>
                    <History className="w-4 h-4 text-zinc-400" />
                  </div>
                  <ScrollArea className="max-h-[360px]">
                    {loadingHistory ? (
                      <div className="p-6 text-center">
                        <Loader2 className="w-4 h-4 animate-spin mx-auto text-zinc-400" />
                      </div>
                    ) : history.length === 0 ? (
                      <div className="p-6 text-center text-xs text-zinc-400">No previous assessments found</div>
                    ) : (
                      <div className="divide-y divide-zinc-200">
                        {history.map((t) => (
                          <div key={t.id} className="p-4 hover:bg-zinc-50 transition-colors">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-semibold text-xs text-zinc-950 truncate max-w-[160px]">
                                {t.domain}
                              </span>
                              <Badge
                                className={`rounded-none text-[10px] font-mono ${
                                  t.percentage >= 70
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : "bg-rose-50 text-rose-700 border-rose-200"
                                }`}
                              >
                                {t.percentage}% Score
                              </Badge>
                            </div>
                            <div className="flex items-center justify-between text-[11px] text-zinc-500 mt-1">
                              <span>
                                {t.score}/{t.questions?.length || 0} Correct
                              </span>
                              <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </ScrollArea>
                </div>
              </div>
            )}

            {/* STAGE 2: TESTING INTERFACE */}
            {oaStage === "testing" && questions.length > 0 && (
              <div className="space-y-6">
                {/* Header Bar */}
                <div className="sticky top-16 z-40 border border-zinc-200 bg-white p-4 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-3">
                    <Badge className="rounded-none bg-zinc-900 text-white font-mono text-xs">
                      Question {currentIdx + 1} of {questions.length}
                    </Badge>
                    <span className="text-sm font-semibold text-zinc-800 hidden sm:inline">{domain}</span>
                  </div>

                  <div className="flex items-center gap-4">
                    {/* Timer */}
                    <div
                      className={`flex items-center gap-1.5 px-3 py-1 font-mono text-sm border font-bold ${
                        timeLeft <= 120 ? "bg-rose-50 border-rose-300 text-rose-600 animate-pulse" : "bg-zinc-100 border-zinc-200 text-zinc-900"
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      {formatTime(timeLeft)}
                    </div>

                    <Button
                      onClick={handleOaSubmit}
                      disabled={submitting}
                      className="rounded-none bg-[#002FA7] hover:bg-[#002480] text-white text-xs h-9"
                    >
                      {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : null}
                      Submit Assessment
                    </Button>
                  </div>
                </div>

                {/* Progress bar */}
                <Progress value={((currentIdx + 1) / questions.length) * 100} className="h-1.5 rounded-none" />

                {/* Main Question Card */}
                <div className="border border-zinc-200 bg-white p-6 sm:p-8">
                  <div className="mb-6">
                    <span className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-400 block mb-2">
                      {questions[currentIdx]?.category || "Technical Question"}
                    </span>
                    <h3 className="text-base sm:text-lg font-medium text-zinc-950 leading-relaxed">
                      {questions[currentIdx]?.question}
                    </h3>

                    {questions[currentIdx]?.codeSnippet && (
                      <pre className="bg-zinc-950 text-zinc-100 p-4 font-mono text-xs overflow-x-auto mt-4 rounded-none border border-zinc-800">
                        <code>{questions[currentIdx]?.codeSnippet}</code>
                      </pre>
                    )}
                  </div>

                  {/* Options */}
                  <div className="space-y-3 mb-8">
                    {(questions[currentIdx]?.options || []).map((opt, oIdx) => {
                      const isSelected = userAnswers[currentIdx] === oIdx;
                      return (
                        <div
                          key={oIdx}
                          onClick={() => handleSelectOption(currentIdx, oIdx)}
                          className={`p-4 border cursor-pointer transition-all flex items-center justify-between ${
                            isSelected
                              ? "border-[#002FA7] bg-[#002FA7]/[0.04] text-zinc-950 font-medium"
                              : "border-zinc-200 hover:border-zinc-400 bg-white text-zinc-700"
                          }`}
                        >
                          <span className="text-sm">{opt}</span>
                          <div
                            className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                              isSelected ? "border-[#002FA7] bg-[#002FA7]" : "border-zinc-300"
                            }`}
                          >
                            {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Controls */}
                  <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                    <Button
                      variant="outline"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((prev) => prev - 1)}
                      className="rounded-none border-zinc-300 h-9"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                    </Button>

                    <div className="flex gap-1">
                      {questions.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setCurrentIdx(i)}
                          className={`w-8 h-8 font-mono text-xs border ${
                            currentIdx === i
                              ? "border-[#002FA7] bg-[#002FA7] text-white"
                              : userAnswers[i] !== undefined
                              ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                              : "border-zinc-200 bg-zinc-50 text-zinc-600"
                          }`}
                        >
                          {i + 1}
                        </button>
                      ))}
                    </div>

                    <Button
                      disabled={currentIdx === questions.length - 1}
                      onClick={() => setCurrentIdx((prev) => prev + 1)}
                      className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] h-9"
                    >
                      Next <ChevronRight className="w-4 h-4 ml-1" />
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* STAGE 3: RESULTS & AI BREAKDOWN */}
            {oaStage === "results" && results && (
              <div className="space-y-6">
                <div className="border border-zinc-200 bg-white p-8">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-6 border-b border-zinc-200 pb-6 mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 bg-[#002FA7]/10 flex items-center justify-center">
                        <Trophy className="w-7 h-7 text-[#002FA7]" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold text-zinc-950" style={{ fontFamily: "Manrope, sans-serif" }}>
                          Assessment Results
                        </h2>
                        <p className="text-xs text-zinc-500">
                          Domain: {domain} ({level})
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      <div className="text-center">
                        <span className="text-3xl font-extrabold text-[#002FA7] font-mono">
                          {results.percentage}%
                        </span>
                        <p className="text-xs text-zinc-400 font-mono">Score</p>
                      </div>
                      <div className="h-8 w-px bg-zinc-200" />
                      <div>
                        <Badge
                          className={`rounded-none text-xs px-3 py-1 font-mono ${
                            results.percentage >= 70
                              ? "bg-emerald-100 text-emerald-800 border-emerald-300"
                              : "bg-rose-100 text-rose-800 border-rose-300"
                          }`}
                        >
                          {results.grade}
                        </Badge>
                        <p className="text-xs text-zinc-400 mt-1">
                          {results.score} of {results.totalQuestions} Correct
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Detailed Breakdown */}
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500 mb-4">
                    Question Breakdown & Explanations
                  </h3>

                  <div className="space-y-4">
                    {(results.breakdown || []).map((item, idx) => (
                      <div
                        key={idx}
                        className={`p-4 border ${
                          item.isCorrect ? "bg-emerald-50/40 border-emerald-200" : "bg-rose-50/40 border-rose-200"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3 mb-2">
                          <span className="font-semibold text-sm text-zinc-900">
                            Q{idx + 1}: {item.question}
                          </span>
                          {item.isCorrect ? (
                            <Badge className="rounded-none bg-emerald-100 text-emerald-800 border-emerald-300 text-[10px] shrink-0">
                              <CheckCircle2 className="w-3 h-3 mr-1" /> Correct
                            </Badge>
                          ) : (
                            <Badge className="rounded-none bg-rose-100 text-rose-800 border-rose-300 text-[10px] shrink-0">
                              <XCircle className="w-3 h-3 mr-1" /> Incorrect
                            </Badge>
                          )}
                        </div>

                        <div className="grid sm:grid-cols-2 gap-2 text-xs font-mono mb-3">
                          <div className="p-2 bg-white border border-zinc-200">
                            <span className="text-zinc-400">Your Answer:</span>{" "}
                            <span className={item.isCorrect ? "text-emerald-700 font-semibold" : "text-rose-600 font-semibold"}>
                              {item.userAnswer}
                            </span>
                          </div>
                          <div className="p-2 bg-white border border-zinc-200">
                            <span className="text-zinc-400">Correct Answer:</span>{" "}
                            <span className="text-emerald-700 font-semibold">{item.correctAnswer}</span>
                          </div>
                        </div>

                        <p className="text-xs text-zinc-700 leading-relaxed bg-white/70 p-3 border border-zinc-200">
                          <span className="font-semibold text-zinc-900">Explanation:</span> {item.explanation}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="mt-8 pt-4 border-t border-zinc-200 flex justify-end">
                    <Button
                      onClick={() => setOaStage("config")}
                      className="rounded-none bg-[#002FA7] hover:bg-[#002480] text-white text-xs h-10"
                    >
                      <RotateCcw className="w-4 h-4 mr-2" /> Start New Assessment
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Interview Prep */}
        {activeTab === "interview" && <InterviewPrepPage />}
      </div>
    </div>
  );
}
