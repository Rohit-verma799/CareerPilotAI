import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import {
  CheckCircle2, XCircle, TrendingUp, TrendingDown,
  Lightbulb, FileText, ArrowLeft, Loader2, Sparkles, Copy, Download, Briefcase, MapPin, Clock, Send, Bookmark, ExternalLink
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AnalysisPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [improving, setImproving] = useState(false);
  const [improvedResume, setImprovedResume] = useState('');
  const [recommendedJobs, setRecommendedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(false);

  const [outreachModalOpen, setOutreachModalOpen] = useState(false);
  const [outreachLoading, setOutreachLoading] = useState(false);
  const [outreachMessage, setOutreachMessage] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    fetchAnalysis();
  }, [id]);

  const fetchAnalysis = async () => {
    try {
      const { data } = await axios.get(`${API}/analysis/${id}`, { withCredentials: true });
      setAnalysis(data);
      fetchRecommendedJobs(id);
    } catch {
      toast.error('Failed to load analysis');
    } finally {
      setLoading(false);
    }
  };

  const fetchRecommendedJobs = async (analysisId) => {
    setLoadingJobs(true);
    try {
        const { data } = await axios.post(`${API}/recommend-jobs`, { analysis_id: analysisId }, { withCredentials: true });
        setRecommendedJobs(data);
    } catch {
        toast.error('Failed to load recommended jobs');
    } finally {
        setLoadingJobs(false);
    }
  };

  const handlePracticeInterview = (job) => {
    navigate('/interview-prep', { state: { jobDescription: job.description, resumeText: analysis?.resume_text } });
  };

  const openOutreachModal = (job) => {
    setSelectedJob(job);
    setOutreachMessage('');
    setOutreachModalOpen(true);
  };

  const generateOutreach = async () => {
    if (!selectedJob) return;
    setOutreachLoading(true);
    try {
      const { data } = await axios.post(`${API}/generate-outreach`, { 
        job_description: selectedJob.description,
        company_name: selectedJob.company,
        resume_text: analysis?.resume_text
      }, { withCredentials: true });
      setOutreachMessage(data.outreach_message);
    } catch {
      toast.error('Failed to generate outreach');
    } finally {
      setOutreachLoading(false);
    }
  };

  const saveToTracker = async (job) => {
    try {
      await axios.post(`${API}/applications`, {
        job_title: job.title,
        company_name: job.company,
        location: job.location,
        status: "Saved",
        apply_link: job.applyLink
      }, { withCredentials: true });
      toast.success('Saved to Application Tracker!');
    } catch {
      toast.error('Failed to save to tracker');
    }
  };

  const handleImprove = async () => {
    setImproving(true);
    try {
      const { data } = await axios.post(`${API}/improve-resume`, { analysis_id: id }, { withCredentials: true });
      setImprovedResume(data.improved_resume);
      toast.success('Resume improvement generated!');
    } catch {
      toast.error('Failed to generate improvement');
    } finally {
      setImproving(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const downloadReport = () => {
    if (!analysis) return;
    // Download PDF from backend
    const pdfUrl = `${API}/analysis/${id}/pdf`;
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.target = '_blank';
    // Use fetch with credentials for authenticated PDF download
    fetch(pdfUrl, { credentials: 'include' })
      .then(res => {
        if (!res.ok) throw new Error('Download failed');
        return res.blob();
      })
      .then(blob => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `resume-analysis-${analysis.ats_score}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
        toast.success('PDF report downloaded');
      })
      .catch(() => toast.error('Failed to download PDF'));
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 50) return 'text-amber-600';
    return 'text-rose-600';
  };

  const getScoreBarColor = (score) => {
    if (score >= 80) return 'bg-emerald-500';
    if (score >= 50) return 'bg-amber-500';
    return 'bg-rose-500';
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center" data-testid="analysis-loading">
        <Loader2 className="w-6 h-6 animate-spin text-[#002FA7]" />
      </div>
    );
  }

  if (!analysis) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center" data-testid="analysis-not-found">
        <div className="text-center">
          <p className="text-zinc-500 mb-4">Analysis not found</p>
          <Link to="/dashboard">
            <Button className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480]" data-testid="back-to-dashboard">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="analysis-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="sm" className="rounded-none text-zinc-500 hover:text-zinc-950" data-testid="back-button">
                <ArrowLeft className="w-4 h-4 mr-1" />
                Dashboard
              </Button>
            </Link>
            <Separator orientation="vertical" className="h-6" />
            <div>
              <h1 className="text-xl font-bold text-zinc-950 tracking-tight" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="analysis-title">
                {analysis.resume_filename}
              </h1>
              <p className="text-xs font-mono text-zinc-500">
                {new Date(analysis.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={downloadReport}
              className="rounded-none border-zinc-300 hover:bg-zinc-100"
              data-testid="download-report-button"
            >
              <Download className="w-4 h-4 mr-1" />
              Download
            </Button>
            <Button
              size="sm"
              onClick={handleImprove}
              disabled={improving}
              className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480]"
              data-testid="improve-resume-button"
            >
              {improving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Sparkles className="w-4 h-4 mr-1" />}
              Improve Resume
            </Button>
          </div>
        </div>

        {/* Score + Grid */}
        <div className="grid lg:grid-cols-4 gap-6 mb-6">
          {/* ATS Score Card */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="lg:col-span-1 border border-zinc-200 bg-white p-6"
            data-testid="ats-score-card"
          >
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-4">ATS Score</p>
            <p className={`text-6xl sm:text-7xl font-mono tracking-tighter font-bold ${getScoreColor(analysis.ats_score)}`} data-testid="ats-score-value">
              {analysis.ats_score}
            </p>
            <div className="w-full h-2 bg-zinc-100 mt-4">
              <div
                className={`h-full transition-all duration-1000 ${getScoreBarColor(analysis.ats_score)}`}
                style={{ width: `${analysis.ats_score}%` }}
                data-testid="ats-score-bar"
              />
            </div>
            <p className={`text-sm font-semibold mt-2 ${getScoreColor(analysis.ats_score)}`} data-testid="ats-score-label">
              {getScoreLabel(analysis.ats_score)}
            </p>
          </motion.div>

          {/* Stats */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-3 grid grid-cols-2 md:grid-cols-4 border border-zinc-200"
            data-testid="stats-grid"
          >
            <div className="bg-white p-5 border-r border-b border-zinc-200">
              <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-2">Matched</p>
              <p className="text-3xl font-mono font-bold text-emerald-600 tracking-tighter">{analysis.matching_skills.length}</p>
              <p className="text-xs text-zinc-400 mt-1">skills found</p>
            </div>
            <div className="bg-white p-5 border-r border-b border-zinc-200">
              <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-2">Missing</p>
              <p className="text-3xl font-mono font-bold text-rose-600 tracking-tighter">{analysis.missing_skills.length}</p>
              <p className="text-xs text-zinc-400 mt-1">skills needed</p>
            </div>
            <div className="bg-white p-5 border-r border-b border-zinc-200">
              <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-2">Strengths</p>
              <p className="text-3xl font-mono font-bold text-[#002FA7] tracking-tighter">{analysis.strengths.length}</p>
              <p className="text-xs text-zinc-400 mt-1">identified</p>
            </div>
            <div className="bg-white p-5 border-b border-zinc-200">
              <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-2">Tips</p>
              <p className="text-3xl font-mono font-bold text-amber-600 tracking-tighter">{analysis.suggestions.length}</p>
              <p className="text-xs text-zinc-400 mt-1">suggestions</p>
            </div>
          </motion.div>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="w-full" data-testid="analysis-tabs">
          <TabsList className="rounded-none bg-white border border-zinc-200 p-0 h-auto w-full justify-start">
            {['overview', 'keywords', 'verdict'].map((tab) => (
              <TabsTrigger
                key={tab}
                value={tab}
                className="rounded-none px-4 py-2.5 text-sm font-medium data-[state=active]:bg-[#002FA7] data-[state=active]:text-white data-[state=active]:shadow-none capitalize"
                data-testid={`tab-${tab}`}
              >
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Matching Skills */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-zinc-200 bg-white p-6"
                data-testid="matching-skills-card"
              >
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500">Matching Skills</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.matching_skills.map((skill) => (
                    <Badge key={skill} className="rounded-none bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-xs uppercase tracking-wider hover:bg-emerald-100" data-testid="matching-skill-badge">
                      {skill}
                    </Badge>
                  ))}
                  {analysis.matching_skills.length === 0 && <p className="text-sm text-zinc-400">No matching skills found</p>}
                </div>
              </motion.div>

              {/* Missing Skills */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.05 }}
                className="border border-zinc-200 bg-white p-6"
                data-testid="missing-skills-card"
              >
                <div className="flex items-center gap-2 mb-4">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500">Missing Skills</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {analysis.missing_skills.map((skill) => (
                    <a key={skill} href={`https://www.youtube.com/results?search_query=best+tutorial+for+${encodeURIComponent(skill)}`} target="_blank" rel="noopener noreferrer" className="inline-block" title={`Find courses for ${skill}`}>
                      <Badge className="rounded-none bg-rose-50 text-rose-700 border border-rose-200 font-mono text-xs uppercase tracking-wider hover:bg-rose-100 transition-colors cursor-pointer flex items-center pr-1.5" data-testid="missing-skill-badge">
                        {skill} <ExternalLink className="w-3 h-3 ml-1 opacity-50" />
                      </Badge>
                    </a>
                  ))}
                  {analysis.missing_skills.length === 0 && <p className="text-sm text-zinc-400">No missing skills detected</p>}
                </div>
              </motion.div>

              {/* Strengths */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="border border-zinc-200 bg-white p-6"
                data-testid="strengths-card"
              >
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-4 h-4 text-[#002FA7]" />
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500">Strengths</h3>
                </div>
                <ul className="space-y-2">
                  {analysis.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-zinc-700">
                      <span className="text-emerald-500 mt-1 shrink-0">+</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Weaknesses */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
                className="border border-zinc-200 bg-white p-6"
                data-testid="weaknesses-card"
              >
                <div className="flex items-center gap-2 mb-4">
                  <TrendingDown className="w-4 h-4 text-rose-500" />
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500">Weaknesses</h3>
                </div>
                <ul className="space-y-2">
                  {analysis.weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-zinc-700">
                      <span className="text-rose-500 mt-1 shrink-0">-</span>
                      {w}
                    </li>
                  ))}
                </ul>
              </motion.div>

              {/* Suggestions */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="md:col-span-2 border border-zinc-200 bg-white p-6"
                data-testid="suggestions-card"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-4 h-4 text-amber-500" />
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500">Suggestions</h3>
                </div>
                <div className="space-y-3">
                  {analysis.suggestions.map((s, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-amber-50/50 border border-amber-100">
                      <span className="font-mono text-xs text-amber-600 font-bold mt-0.5">{String(i + 1).padStart(2, '0')}</span>
                      <p className="text-sm text-zinc-700">{s}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </TabsContent>

          {/* Keywords Tab */}
          <TabsContent value="keywords" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="border border-zinc-200 bg-white p-6" data-testid="matched-keywords-card">
                <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500 mb-4">Matched Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {(analysis.keyword_analysis?.matched_keywords || []).map((kw) => (
                    <Badge key={kw} className="rounded-none bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-xs px-2 py-1" data-testid="matched-keyword">
                      {kw}
                    </Badge>
                  ))}
                  {(!analysis.keyword_analysis?.matched_keywords || analysis.keyword_analysis.matched_keywords.length === 0) && (
                    <p className="text-sm text-zinc-400">No matched keywords</p>
                  )}
                </div>
              </div>
              <div className="border border-zinc-200 bg-white p-6" data-testid="missing-keywords-card">
                <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500 mb-4">Missing Keywords</h3>
                <div className="flex flex-wrap gap-2">
                  {(analysis.keyword_analysis?.missing_keywords || []).map((kw) => (
                    <Badge key={kw} className="rounded-none bg-rose-50 text-rose-700 border border-rose-200 font-mono text-xs px-2 py-1" data-testid="missing-keyword">
                      {kw}
                    </Badge>
                  ))}
                  {(!analysis.keyword_analysis?.missing_keywords || analysis.keyword_analysis.missing_keywords.length === 0) && (
                    <p className="text-sm text-zinc-400">No missing keywords</p>
                  )}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Verdict Tab */}
          <TabsContent value="verdict" className="mt-6">
            <div className="border border-zinc-200 bg-white p-8" data-testid="verdict-card">
              <h3 className="text-sm font-mono uppercase tracking-[0.2em] text-zinc-500 mb-4">Final Verdict</h3>
              <p className="text-base text-zinc-700 leading-relaxed">{analysis.final_verdict}</p>
            </div>
          </TabsContent>
        </Tabs>

        {/* Improved Resume Section */}
        {improvedResume && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 border border-[#002FA7] bg-white p-6"
            data-testid="improved-resume-section"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#002FA7]" />
                <h3 className="text-sm font-mono uppercase tracking-[0.2em] text-zinc-500">AI-Improved Resume</h3>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(improvedResume)}
                className="rounded-none border-zinc-300"
                data-testid="copy-improved-resume"
              >
                <Copy className="w-4 h-4 mr-1" />
                Copy
              </Button>
            </div>
            <pre className="text-sm text-zinc-700 whitespace-pre-wrap font-mono bg-zinc-50 p-4 border border-zinc-200 max-h-96 overflow-y-auto">
              {improvedResume}
            </pre>
          </motion.div>
        )}

        {/* Recommended Jobs */}
        {loadingJobs ? (
          <div className="mt-8 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-[#002FA7]" /></div>
        ) : recommendedJobs.length > 0 ? (
          <div className="mt-8 border-t border-zinc-200 pt-8">
            <div className="flex items-center gap-2 mb-6">
              <Briefcase className="w-5 h-5 text-[#002FA7]" />
              <h2 className="text-xl font-bold text-zinc-950 tracking-tight" style={{ fontFamily: 'Manrope, sans-serif' }}>Recommended Jobs for You</h2>
            </div>
            <div className="grid lg:grid-cols-2 gap-6">
              {recommendedJobs.map((job) => (
                <motion.div
                  key={job.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="border border-zinc-200 bg-white p-6 hover:shadow-sm"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-zinc-950 text-lg mb-1">{job.title}</h3>
                      <p className="text-sm font-medium text-[#002FA7]">{job.company}</p>
                    </div>
                    <Badge className="rounded-none bg-emerald-50 text-emerald-700 border-0 font-mono text-xs">
                      {job.match_percent}% Match
                    </Badge>
                  </div>
                  
                  <div className="flex flex-wrap gap-2 mb-4">
                    {job.missing_skills_needed.map((skill) => (
                      <a key={skill} href={`https://www.youtube.com/results?search_query=best+tutorial+for+${encodeURIComponent(skill)}`} target="_blank" rel="noopener noreferrer" className="inline-block" title={`Find courses for ${skill}`}>
                        <Badge className="rounded-none bg-rose-50 text-rose-700 border border-rose-200 font-mono text-[10px] uppercase cursor-pointer hover:bg-rose-100 transition-colors flex items-center pr-1">
                          Missing: {skill} <ExternalLink className="w-2.5 h-2.5 ml-1 flex-shrink-0" />
                        </Badge>
                      </a>
                    ))}
                    {job.matched_skills_found.map((skill) => (
                      <Badge key={skill} className="rounded-none bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-[10px] uppercase">
                        {skill}
                      </Badge>
                    ))}
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-100">
                    <div className="flex items-center gap-2">
                       <MapPin className="w-4 h-4 mr-1 text-zinc-400" />
                       <span className="text-zinc-500 text-sm">{job.location}</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-2 mt-2 md:mt-0">
                      <Button
                        variant="ghost" 
                        size="sm" 
                        onClick={() => saveToTracker(job)}
                        className="rounded-none text-xs font-semibold text-zinc-600 border border-zinc-200"
                        title="Save to Tracker"
                      >
                        <Bookmark className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost" 
                        size="sm" 
                        onClick={() => openOutreachModal(job)}
                        className="rounded-none text-xs font-semibold text-[#002FA7] bg-[#002FA7]/5"
                        title="Network & Outreach"
                      >
                        <Send className="w-4 h-4 mr-1" /> Outreach
                      </Button>
                      <Button
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handlePracticeInterview(job)}
                        className="rounded-none text-xs font-semibold text-[#002FA7] border-zinc-200 border"
                      >
                        Practice Interview
                      </Button>
                      <a href={job.applyLink} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="rounded-none bg-zinc-950 text-white hover:bg-zinc-800 text-xs px-3">
                          Apply
                        </Button>
                      </a>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Outreach Modal */}
        <Dialog open={outreachModalOpen} onOpenChange={setOutreachModalOpen}>
          <DialogContent className="sm:max-w-[500px] rounded-none">
            <DialogHeader>
              <DialogTitle className="font-bold tracking-tight text-xl" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Networking Outreach
              </DialogTitle>
              <DialogDescription>
                Generate a personalized message to recruiters at {selectedJob?.company}.
              </DialogDescription>
            </DialogHeader>
            <div className="py-4">
              {outreachLoading ? (
                <div className="flex flex-col items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-[#002FA7] mb-4" />
                  <p className="text-sm text-zinc-500 font-mono">Drafting message using AI...</p>
                </div>
              ) : outreachMessage ? (
                <div className="space-y-4">
                  <pre className="text-sm text-zinc-700 whitespace-pre-wrap font-sans bg-zinc-50 p-4 border border-zinc-200 h-64 overflow-y-auto w-full">
                    {outreachMessage}
                  </pre>
                </div>
              ) : (
                <div className="text-center py-8">
                  <Send className="w-12 h-12 text-zinc-200 mx-auto mb-4" />
                  <p className="text-sm text-zinc-600 mb-6">Create a high-converting cold email tailored to your resume and this job.</p>
                  <Button onClick={generateOutreach} className="rounded-none bg-[#002FA7] hover:bg-[#002480]">
                    Generate Message <Sparkles className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}
            </div>
            {outreachMessage && !outreachLoading && (
              <DialogFooter>
                <Button variant="outline" onClick={() => copyToClipboard(outreachMessage)} className="rounded-none w-full">
                  <Copy className="w-4 h-4 mr-2" /> Copy to Clipboard
                </Button>
              </DialogFooter>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
