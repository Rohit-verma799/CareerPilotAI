import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import {
  Mail, Loader2, Copy, Trash2, ArrowRight, Clock, Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function CoverLetterPage() {
  const [jobDescription, setJobDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [tone, setTone] = useState('professional');
  const [generating, setGenerating] = useState(false);
  const [currentLetter, setCurrentLetter] = useState(null);
  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(true);

  useEffect(() => { fetchHistory(); }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await axios.get(`${API}/cover-letters`, { withCredentials: true });
      setHistory(data);
    } catch { /* ignore */ }
    finally { setLoadingHistory(false); }
  };

  const generate = async () => {
    if (!jobDescription.trim()) { toast.error('Job description is required'); return; }
    setGenerating(true);
    setCurrentLetter(null);
    try {
      const { data } = await axios.post(`${API}/generate-cover-letter`, {
        resume_text: resumeText, job_description: jobDescription, company_name: companyName, tone
      }, { withCredentials: true });
      setCurrentLetter(data);
      fetchHistory();
      toast.success('Cover letter generated!');
    } catch (e) {
      const msg = e.response?.data?.detail;
      toast.error(typeof msg === 'string' ? msg : 'Generation failed');
    } finally { setGenerating(false); }
  };

  const copyLetter = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const deleteLetter = async (id) => {
    try {
      await axios.delete(`${API}/cover-letters/${id}`, { withCredentials: true });
      setHistory(prev => prev.filter(l => l.id !== id));
      if (currentLetter?.id === id) setCurrentLetter(null);
      toast.success('Deleted');
    } catch { toast.error('Failed to delete'); }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="cover-letter-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-2">AI Generator</p>
          <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="cover-letter-title">
            Cover Letter Generator
          </h1>
          <p className="text-sm text-zinc-500 mt-1">AI-powered cover letters tailored to each job application.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Left: Input Form */}
          <div className="space-y-4">
            <div className="border border-zinc-200 bg-white p-6" data-testid="cover-letter-form">
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Job Description *</Label>
                  <Textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    placeholder="Paste the full job description here..."
                    className="rounded-none border-zinc-300 min-h-[150px] text-sm font-mono resize-y"
                    data-testid="cl-job-description"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Resume Text (optional)</Label>
                  <Textarea
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                    placeholder="Paste your resume text for a more personalized letter..."
                    className="rounded-none border-zinc-300 min-h-[100px] text-sm font-mono resize-y"
                    data-testid="cl-resume-text"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Company Name</Label>
                    <Input
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g. Google"
                      className="rounded-none border-zinc-300 h-10"
                      data-testid="cl-company-name"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Tone</Label>
                    <Select value={tone} onValueChange={setTone}>
                      <SelectTrigger className="rounded-none border-zinc-300 h-10" data-testid="cl-tone-select">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-none">
                        <SelectItem value="professional">Professional</SelectItem>
                        <SelectItem value="enthusiastic">Enthusiastic</SelectItem>
                        <SelectItem value="confident">Confident</SelectItem>
                        <SelectItem value="conversational">Conversational</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Button
                  onClick={generate}
                  disabled={generating || !jobDescription.trim()}
                  className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] w-full h-10 font-semibold"
                  data-testid="generate-cover-letter-btn"
                >
                  {generating ? (
                    <><Loader2 className="w-4 h-4 animate-spin mr-2" />Generating...</>
                  ) : (
                    <><Sparkles className="w-4 h-4 mr-2" />Generate Cover Letter</>
                  )}
                </Button>
              </div>
            </div>

            {/* History */}
            <div className="border border-zinc-200 bg-white" data-testid="cl-history">
              <div className="p-4 border-b border-zinc-200">
                <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">History</p>
              </div>
              <ScrollArea className="max-h-[300px]">
                {loadingHistory ? (
                  <div className="p-6 text-center"><Loader2 className="w-4 h-4 animate-spin mx-auto text-zinc-400" /></div>
                ) : history.length === 0 ? (
                  <div className="p-6 text-center"><p className="text-xs text-zinc-400">No cover letters generated yet</p></div>
                ) : (
                  <div className="divide-y divide-zinc-200">
                    {history.map(l => (
                      <div
                        key={l.id}
                        className={`p-3 cursor-pointer hover:bg-zinc-50 transition-colors ${currentLetter?.id === l.id ? 'bg-[#002FA7]/[0.03]' : ''}`}
                        onClick={() => setCurrentLetter(l)}
                        data-testid={`cl-history-item-${l.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-zinc-950 truncate">{l.company_name || 'Untitled'}</p>
                            <div className="flex items-center gap-2 mt-0.5">
                              <Badge className="rounded-none bg-zinc-100 text-zinc-600 border-0 text-[10px] font-mono">{l.tone}</Badge>
                              <span className="text-xs text-zinc-400 flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(l.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); deleteLetter(l.id); }} className="rounded-none h-6 w-6 p-0 text-zinc-400 hover:text-rose-600">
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

          {/* Right: Output */}
          <div>
            {generating ? (
              <div className="border border-zinc-200 bg-white p-16 text-center" data-testid="cl-generating">
                <Loader2 className="w-8 h-8 animate-spin text-[#002FA7] mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-zinc-950 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Crafting your cover letter</h3>
                <p className="text-sm text-zinc-500">This usually takes 10-20 seconds...</p>
              </div>
            ) : currentLetter ? (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="border border-zinc-200 bg-white" data-testid="cl-result">
                <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#002FA7]" />
                    <h2 className="text-sm font-semibold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }}>
                      {currentLetter.company_name || 'Cover Letter'}
                    </h2>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => copyLetter(currentLetter.cover_letter)} className="rounded-none border-zinc-300" data-testid="copy-cover-letter-btn">
                    <Copy className="w-4 h-4 mr-1" /> Copy
                  </Button>
                </div>
                <ScrollArea className="h-[600px]">
                  <div className="p-6">
                    <pre className="text-sm text-zinc-700 whitespace-pre-wrap leading-relaxed" style={{ fontFamily: 'IBM Plex Sans, sans-serif' }} data-testid="cover-letter-text">
                      {currentLetter.cover_letter}
                    </pre>
                  </div>
                </ScrollArea>
              </motion.div>
            ) : (
              <div className="border border-zinc-200 bg-white p-16 text-center h-full flex items-center justify-center" data-testid="cl-empty-state">
                <div>
                  <Mail className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-zinc-950 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>Generate a cover letter</h3>
                  <p className="text-sm text-zinc-500 max-w-xs mx-auto">Paste a job description and let AI craft a personalized cover letter for you.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
