import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger
} from '@/components/ui/accordion';
import {
  MessageSquare, Loader2, Trash2, Clock, Sparkles, Lightbulb, ChevronRight, Volume2, Mic, MicOff
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const difficultyColors = {
  easy: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  medium: 'bg-amber-50 text-amber-700 border-amber-200',
  hard: 'bg-rose-50 text-rose-700 border-rose-200',
};

const categoryLabels = {
  technical: 'Technical',
  behavioral: 'Behavioral',
  situational: 'Situational',
  cultural_fit: 'Culture Fit',
};

export default function InterviewPrepPage() {
  const location = useLocation();
  const [jobDescription, setJobDescription] = useState(location.state?.jobDescription || '');
  const [resumeText, setResumeText] = useState(location.state?.resumeText || '');
  const [difficulty, setDifficulty] = useState('mixed');
  const [count, setCount] = useState('10');
  const [generating, setGenerating] = useState(false);
  const [currentSession, setCurrentSession] = useState(null);
  const [history, setHistory] = useState([]);
  
  const [answers, setAnswers] = useState({});
  const [activeDictation, setActiveDictation] = useState(null);
  const [recognition, setRecognition] = useState(null);
  const [evaluations, setEvaluations] = useState({});
  const [evaluating, setEvaluating] = useState({});

  const evaluateAnswer = async (idx, questionText) => {
    const answerText = answers[idx];
    if (!answerText || !answerText.trim()) {
      toast.error('Please dictate or type an answer first.');
      return;
    }

    setEvaluating(prev => ({ ...prev, [idx]: true }));
    try {
      const { data } = await axios.post(`${API}/evaluate-answer`, {
        question: questionText,
        answer: answerText,
        job_description: jobDescription
      }, { withCredentials: true });
      
      setEvaluations(prev => ({ ...prev, [idx]: data }));
    } catch {
      toast.error('Failed to evaluate answer.');
    } finally {
      setEvaluating(prev => ({ ...prev, [idx]: false }));
    }
  };

  useEffect(() => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRec) {
      const reco = new SpeechRec();
      reco.continuous = true;
      reco.interimResults = true;
      setRecognition(reco);
    }
  }, []);

  const speakQuestion = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  };

  const toggleDictation = (idx) => {
    if (!recognition) {
      toast.error('Voice dictation is not supported by your browser.');
      return;
    }
    if (activeDictation === idx) {
      recognition.stop();
      setActiveDictation(null);
      return;
    }
    if (activeDictation !== null) {
      recognition.stop();
    }

    let finalTranscript = answers[idx] ? answers[idx].trim() + " " : '';

    recognition.onresult = (event) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript + ' ';
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setAnswers(prev => ({ ...prev, [idx]: finalTranscript + interimTranscript }));
    };

    recognition.onerror = (e) => {
      if (e.error !== 'no-speech') {
         toast.error('Microphone error: ' + e.error);
         setActiveDictation(null);
      }
    };
    recognition.onend = () => setActiveDictation(null);

    try {
      recognition.start();
      setActiveDictation(idx);
    } catch(e) {}
  };
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => { fetchHistory(); }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await axios.get(`${API}/interview-questions`, { withCredentials: true });
      setHistory(data);
    } catch { /* ignore */ }
    finally { setLoadingHistory(false); }
  };

  const generate = async () => {
    if (!jobDescription.trim()) { toast.error('Job description is required'); return; }
    setGenerating(true);
    setCurrentSession(null);
    try {
      const { data } = await axios.post(`${API}/generate-questions`, {
        job_description: jobDescription,
        resume_text: resumeText,
        difficulty,
        count: parseInt(count)
      }, { withCredentials: true });
      setCurrentSession(data);
      fetchHistory();
      toast.success(`${data.questions?.length || 0} questions generated!`);
    } catch (e) {
      const msg = e.response?.data?.message || e.response?.data?.detail || e.message;
      toast.error(typeof msg === 'string' ? msg : 'Generation failed');
    } finally { setGenerating(false); }
  };

  const deleteSession = async (id) => {
    try {
      await axios.delete(`${API}/interview-questions/${id}`, { withCredentials: true });
      setHistory(prev => prev.filter(s => s.id !== id));
      if (currentSession?.id === id) setCurrentSession(null);
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const groupByCategory = (questions) => {
    const groups = {};
    (questions || []).forEach(q => {
      const cat = q.category || 'other';
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(q);
    });
    return groups;
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="interview-prep-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-2">AI Prep</p>
          <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="interview-prep-title">
            Interview Question Generator
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Practice with AI-generated questions tailored to the role.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: Input */}
          <div className="lg:col-span-1 space-y-4">
            <div className="border border-zinc-200 bg-white p-6" data-testid="interview-form">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Job Description *</Label>
                  <Textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the job description..."
                    className="rounded-none border-zinc-300 min-h-[120px] text-sm font-mono resize-y"
                    data-testid="iq-job-description"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Resume (optional)</Label>
                  <Textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste resume for personalized questions..."
                    className="rounded-none border-zinc-300 min-h-[80px] text-sm font-mono resize-y"
                    data-testid="iq-resume-text"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Difficulty</Label>
                    <Select value={difficulty} onValueChange={setDifficulty}>
                      <SelectTrigger className="rounded-none border-zinc-300 h-9" data-testid="iq-difficulty-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-none">
                        <SelectItem value="mixed">Mixed</SelectItem>
                        <SelectItem value="easy">Easy</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="hard">Hard</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Count</Label>
                    <Select value={count} onValueChange={setCount}>
                      <SelectTrigger className="rounded-none border-zinc-300 h-9" data-testid="iq-count-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-none">
                        <SelectItem value="5">5</SelectItem>
                        <SelectItem value="10">10</SelectItem>
                        <SelectItem value="15">15</SelectItem>
                        <SelectItem value="20">20</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={generate}
                  disabled={generating || !jobDescription.trim()}
                  className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] w-full h-10 font-semibold"
                  data-testid="generate-questions-btn"
                >
                  {generating ? (
                    <><Loader2 className="w-4 h-4 animate-spin mr-2" />Generating...</>
                  ) : (
                    <><Sparkles className="w-4 h-4 mr-2" />Generate Questions</>
                  )}
                </Button>
              </div>
            </div>

            {/* History */}
            <div className="border border-zinc-200 bg-white" data-testid="iq-history">
              <div className="p-4 border-b border-zinc-200">
                <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">History</p>
              </div>
              <ScrollArea className="max-h-[250px]">
                {loadingHistory ? (
                  <div className="p-4 text-center"><Loader2 className="w-4 h-4 animate-spin mx-auto text-zinc-400" /></div>
                ) : history.length === 0 ? (
                  <div className="p-4 text-center"><p className="text-xs text-zinc-400">No sessions yet</p></div>
                ) : (
                  <div className="divide-y divide-zinc-200">
                    {history.map(s => (
                      <div
                        key={s.id}
                        className={`p-3 cursor-pointer hover:bg-zinc-50 transition-colors ${currentSession?.id === s.id ? 'bg-[#002FA7]/[0.03]' : ''}`}
                        onClick={() => setCurrentSession(s)}
                        data-testid={`iq-history-item-${s.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-zinc-950">{s.questions?.length || 0} questions</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge className="rounded-none bg-zinc-100 text-zinc-600 border-0 text-[10px] font-mono">{s.difficulty}</Badge>
                              <span className="text-xs text-zinc-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(s.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); deleteSession(s.id); }} className="rounded-none h-6 w-6 p-0 text-zinc-400 hover:text-rose-600">
                            <Trash2 className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>

          {/* Right: Questions Output */}
          <div className="lg:col-span-2">
            {generating ? (
              <div className="border border-zinc-200 bg-white p-16 text-center" data-testid="iq-generating">
                <Loader2 className="w-8 h-8 animate-spin text-[#002FA7] mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-zinc-950 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Generating questions</h3>
                <p className="text-sm text-zinc-500">Analyzing the job description...</p>
              </div>
            ) : currentSession ? (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} data-testid="iq-result">
                {/* Category summary */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {Object.entries(groupByCategory(currentSession.questions)).map(([cat, qs]) => (
                    <Badge key={cat} className="rounded-none bg-white border border-zinc-200 text-zinc-700 font-mono text-xs px-2 py-1">
                      {categoryLabels[cat] || cat}: {qs.length}
                    </Badge>
                  ))}
                </div>

                {/* Questions */}
                <div className="border border-zinc-200 bg-white" data-testid="questions-list">
                  <Accordion type="multiple" className="w-full">
                    {(currentSession.questions || []).map((q, idx) => (
                      <AccordionItem key={idx} value={`q-${idx}`} className="border-b border-zinc-200 last:border-b-0">
                        <AccordionTrigger className="px-6 py-4 hover:bg-zinc-50 hover:no-underline [&[data-state=open]]:bg-zinc-50" data-testid={`question-trigger-${idx}`}>
                          <div className="flex items-start gap-3 text-left w-full pr-4">
                            <span className="font-mono text-xs text-zinc-400 font-bold mt-1 shrink-0">{String(idx + 1).padStart(2, '0')}</span>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-zinc-950 leading-snug">{q.question}</p>
                              <div className="flex items-center gap-2 mt-1.5">
                                <Badge className={`rounded-none text-[10px] font-mono border ${difficultyColors[q.difficulty] || difficultyColors.medium}`}>
                                  {q.difficulty}
                                </Badge>
                                <Badge className="rounded-none bg-zinc-100 text-zinc-600 border-0 text-[10px] font-mono">
                                  {categoryLabels[q.category] || q.category}
                                </Badge>
                              </div>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-6 pb-4">
                          <div className="ml-8 space-y-3">
                            {q.tip && (
                              <div className="flex items-start gap-2 p-3 bg-amber-50/50 border border-amber-100">
                                <Lightbulb className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                                <p className="text-sm text-zinc-700">{q.tip}</p>
                              </div>
                            )}
                            {q.sample_answer_points && q.sample_answer_points.length > 0 && (
                              <div>
                                <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-2">Key Points to Cover</p>
                                <ul className="space-y-1.5">
                                  {q.sample_answer_points.map((point, pi) => (
                                    <li key={pi} className="flex items-start gap-2 text-sm text-zinc-600">
                                      <ChevronRight className="w-3 h-3 text-[#002FA7] mt-1 shrink-0" />
                                      {point}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            
                            {/* Answer Section with Web Speech */}
                            <div className="mt-6 pt-4 border-t border-zinc-100">
                              <div className="flex items-center justify-between mb-3">
                                <Label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Your Answer</Label>
                                <div className="flex gap-2">
                                  <Button variant="outline" size="sm" onClick={() => speakQuestion(q.question)} className="h-8 text-xs rounded-none bg-zinc-50 border-zinc-200">
                                    <Volume2 className="w-3 h-3 mr-1.5" /> Read Aloud
                                  </Button>
                                  <Button 
                                    variant={activeDictation === idx ? "default" : "outline"}
                                    size="sm" 
                                    onClick={() => toggleDictation(idx)}
                                    className={`h-8 text-xs rounded-none ${activeDictation === idx ? "bg-rose-600 hover:bg-rose-700 text-white border-0" : "bg-zinc-50 border-zinc-200 text-zinc-700"}`}
                                  >
                                    {activeDictation === idx ? <MicOff className="w-3 h-3 mr-1.5" /> : <Mic className="w-3 h-3 mr-1.5 text-rose-500" />} 
                                    {activeDictation === idx ? "Stop Recording" : "Dictate Answer"}
                                  </Button>
                                </div>
                              </div>
                              <Textarea 
                                placeholder="Type your answer, or use the microphone to dictate it..."
                                value={answers[idx] || ''}
                                onChange={(e) => setAnswers(prev => ({ ...prev, [idx]: e.target.value }))}
                                className={`min-h-[120px] rounded-none ${activeDictation === idx ? 'border-rose-300 ring-1 ring-rose-100 bg-rose-50/20' : 'border-zinc-200'} mb-3`}
                              />
                              <Button 
                                onClick={() => evaluateAnswer(idx, q.question)} 
                                disabled={evaluating[idx]} 
                                className="rounded-none bg-[#002FA7] hover:bg-[#002480] text-xs h-8"
                              >
                                {evaluating[idx] ? <Loader2 className="w-3 h-3 mr-2 animate-spin" /> : <Sparkles className="w-3 h-3 mr-2" />}
                                Get AI Review
                              </Button>

                              {evaluations[idx] && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }}
                                  className={`mt-4 p-4 border ${evaluations[idx].grade === 'Excellent' ? 'bg-emerald-50 border-emerald-200' : evaluations[idx].grade === 'Needs Improvement' ? 'bg-rose-50 border-rose-200' : 'bg-amber-50 border-amber-200'}`}
                                >
                                  <div className="flex items-center gap-2 mb-2">
                                    <Badge className={`rounded-none text-[10px] font-mono shadow-none border ${evaluations[idx].grade === 'Excellent' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : evaluations[idx].grade === 'Needs Improvement' ? 'bg-rose-100 text-rose-800 border-rose-300' : 'bg-amber-100 text-amber-800 border-amber-300'}`}>
                                      {evaluations[idx].grade}
                                    </Badge>
                                    <span className="text-xs font-semibold text-zinc-900">AI Feedback</span>
                                  </div>
                                  <p className="text-sm text-zinc-800 mb-3 leading-relaxed">{evaluations[idx].feedback}</p>
                                  {evaluations[idx].actionable_tips && evaluations[idx].actionable_tips.length > 0 && (
                                    <ul className="space-y-1.5">
                                      {evaluations[idx].actionable_tips.map((tip, ti) => (
                                        <li key={ti} className="flex items-start gap-2 text-xs text-zinc-700">
                                          <ChevronRight className="w-3 h-3 mt-0.5 text-zinc-400 shrink-0" />
                                          {tip}
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </motion.div>
                              )}
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              </motion.div>
            ) : (
              <div className="border border-zinc-200 bg-white p-16 text-center h-full flex items-center justify-center" data-testid="iq-empty-state">
                <div>
                  <MessageSquare className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-zinc-950 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Practice for your interview</h3>
                  <p className="text-sm text-zinc-500 max-w-xs mx-auto">Paste a job description and get role-specific interview questions with tips and sample answer points.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
