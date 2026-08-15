import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  ArrowLeft, Loader2, BarChart3, CheckCircle2, XCircle, TrendingUp, TrendingDown, FileText, Columns
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

function HighlightedText({ text, matchedKeywords = [], missingKeywords = [] }) {
  if (!text) return <span className="text-zinc-400 italic">No text available</span>;

  const allKeywords = [
    ...matchedKeywords.map(k => ({ word: k, type: 'matched' })),
    ...missingKeywords.map(k => ({ word: k, type: 'missing' })),
  ].sort((a, b) => b.word.length - a.word.length);

  if (allKeywords.length === 0) {
    return <span>{text}</span>;
  }

  const pattern = allKeywords.map(k => k.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  const regex = new RegExp(`(${pattern})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, i) => {
        const kw = allKeywords.find(k => k.word.toLowerCase() === part.toLowerCase());
        if (kw) {
          return (
            <span
              key={i}
              className={`px-0.5 font-semibold ${
                kw.type === 'matched'
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-rose-100 text-rose-800'
              }`}
            >
              {part}
            </span>
          );
        }
        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

export default function ComparePage() {
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [comparisonData, setComparisonData] = useState(null);
  const [textData, setTextData] = useState(null);
  const [loadingText, setLoadingText] = useState(false);

  useEffect(() => {
    const ids = searchParams.get('ids');
    if (ids) {
      const idList = ids.split(',');
      fetchComparison(idList);
      if (idList.length === 2) {
        fetchTextComparison(idList);
      }
    } else {
      setLoading(false);
    }
  }, [searchParams]);

  const fetchComparison = async (ids) => {
    try {
      const { data } = await axios.post(`${API}/compare`, { analysis_ids: ids }, { withCredentials: true });
      setComparisonData(data);
    } catch (err) {
      const detail = err.response?.data?.detail;
      toast.error(typeof detail === 'string' ? detail : 'Comparison failed');
    } finally {
      setLoading(false);
    }
  };

  const fetchTextComparison = async (ids) => {
    setLoadingText(true);
    try {
      const { data } = await axios.post(`${API}/compare-text`, { analysis_ids: ids }, { withCredentials: true });
      setTextData(data);
    } catch {
      // Text comparison is optional
    } finally {
      setLoadingText(false);
    }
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

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center" data-testid="compare-loading">
        <Loader2 className="w-6 h-6 animate-spin text-[#002FA7]" />
      </div>
    );
  }

  if (!comparisonData) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center" data-testid="compare-empty">
        <div className="text-center">
          <BarChart3 className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
          <p className="text-zinc-500 mb-4">No analyses selected for comparison</p>
          <Link to="/dashboard">
            <Button className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480]" data-testid="back-to-dashboard-btn">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const { analyses, comparison } = comparisonData;
  const isTwoWay = analyses.length === 2;

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="compare-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Link to="/dashboard">
            <Button variant="ghost" size="sm" className="rounded-none text-zinc-500 hover:text-zinc-950" data-testid="compare-back-button">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Dashboard
            </Button>
          </Link>
          <Separator orientation="vertical" className="h-6" />
          <div>
            <h1 className="text-2xl font-bold text-zinc-950 tracking-tight" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="compare-title">
              Resume Comparison
            </h1>
            <p className="text-xs font-mono text-zinc-500">Comparing {comparison.total_compared} analyses</p>
          </div>
        </div>

        {/* Summary Stats */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 border border-zinc-200 mb-8"
          data-testid="compare-stats"
        >
          <div className="bg-white p-5 border-r border-zinc-200">
            <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-1">Compared</p>
            <p className="text-2xl font-mono font-bold text-zinc-950 tracking-tighter">{comparison.total_compared}</p>
          </div>
          <div className="bg-white p-5 border-r border-zinc-200">
            <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-1">Avg Score</p>
            <p className="text-2xl font-mono font-bold text-[#002FA7] tracking-tighter">{comparison.score_range.avg}</p>
          </div>
          <div className="bg-white p-5 border-r border-zinc-200">
            <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-1">Best</p>
            <p className="text-2xl font-mono font-bold text-emerald-600 tracking-tighter">{comparison.score_range.max}</p>
          </div>
          <div className="bg-white p-5">
            <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-1">Lowest</p>
            <p className="text-2xl font-mono font-bold text-rose-600 tracking-tighter">{comparison.score_range.min}</p>
          </div>
        </motion.div>

        {/* Tabs for Overview / Side-by-Side */}
        <Tabs defaultValue="overview" className="w-full" data-testid="compare-tabs">
          <TabsList className="rounded-none bg-white border border-zinc-200 p-0 h-auto w-full justify-start">
            <TabsTrigger value="overview" className="rounded-none px-4 py-2.5 text-sm font-medium data-[state=active]:bg-[#002FA7] data-[state=active]:text-white data-[state=active]:shadow-none" data-testid="tab-overview">
              <BarChart3 className="w-4 h-4 mr-1.5" />
              Overview
            </TabsTrigger>
            {isTwoWay && (
              <TabsTrigger value="sidebyside" className="rounded-none px-4 py-2.5 text-sm font-medium data-[state=active]:bg-[#002FA7] data-[state=active]:text-white data-[state=active]:shadow-none" data-testid="tab-sidebyside">
                <Columns className="w-4 h-4 mr-1.5" />
                Side by Side
              </TabsTrigger>
            )}
            <TabsTrigger value="skills" className="rounded-none px-4 py-2.5 text-sm font-medium data-[state=active]:bg-[#002FA7] data-[state=active]:text-white data-[state=active]:shadow-none" data-testid="tab-skills">
              <CheckCircle2 className="w-4 h-4 mr-1.5" />
              Skills
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="mt-6">
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-4">Score Comparison</p>
            <div className={`grid gap-6 mb-8 ${analyses.length === 2 ? 'md:grid-cols-2' : analyses.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-4'}`}>
              {analyses.map((a, i) => (
                <motion.div
                  key={a.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="border border-zinc-200 bg-white p-6"
                  data-testid={`compare-card-${i}`}
                >
                  <p className="text-xs text-zinc-400 font-mono mb-1 truncate">{a.resume_filename}</p>
                  <p className="text-xs text-zinc-400 font-mono mb-4">
                    {new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  </p>
                  <p className={`text-5xl font-mono tracking-tighter font-bold ${getScoreColor(a.ats_score)} mb-2`}>
                    {a.ats_score}
                  </p>
                  <div className="w-full h-1.5 bg-zinc-100 mb-4">
                    <div className={`h-full ${getScoreBarColor(a.ats_score)}`} style={{ width: `${a.ats_score}%` }} />
                  </div>
                  <div className="space-y-3">
                    <div>
                      <p className="text-xs font-mono text-zinc-500 mb-1">Matched: {a.matching_skills?.length || 0}</p>
                      <div className="flex flex-wrap gap-1">
                        {(a.matching_skills || []).slice(0, 5).map((s) => (
                          <Badge key={s} className="rounded-none bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-mono px-1.5 py-0.5">{s}</Badge>
                        ))}
                        {(a.matching_skills || []).length > 5 && <span className="text-xs text-zinc-400">+{a.matching_skills.length - 5}</span>}
                      </div>
                    </div>
                    <div>
                      <p className="text-xs font-mono text-zinc-500 mb-1">Missing: {a.missing_skills?.length || 0}</p>
                      <div className="flex flex-wrap gap-1">
                        {(a.missing_skills || []).slice(0, 5).map((s) => (
                          <Badge key={s} className="rounded-none bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-mono px-1.5 py-0.5">{s}</Badge>
                        ))}
                        {(a.missing_skills || []).length > 5 && <span className="text-xs text-zinc-400">+{a.missing_skills.length - 5}</span>}
                      </div>
                    </div>
                  </div>
                  <Separator className="my-3" />
                  <Link to={`/analysis/${a.id}`}>
                    <Button variant="outline" size="sm" className="rounded-none w-full border-zinc-300 text-xs" data-testid={`view-detail-${i}`}>
                      View Full Analysis
                    </Button>
                  </Link>
                </motion.div>
              ))}
            </div>
          </TabsContent>

          {/* Side-by-Side Tab (only for 2 analyses) */}
          {isTwoWay && (
            <TabsContent value="sidebyside" className="mt-6">
              {loadingText ? (
                <div className="border border-zinc-200 bg-white p-16 text-center">
                  <Loader2 className="w-6 h-6 animate-spin text-[#002FA7] mx-auto mb-2" />
                  <p className="text-sm text-zinc-500">Loading resume texts...</p>
                </div>
              ) : textData ? (
                <div data-testid="side-by-side-view">
                  {/* Legend */}
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block w-3 h-3 bg-emerald-100 border border-emerald-200" />
                      <span className="text-xs text-zinc-500">Matched keyword</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="inline-block w-3 h-3 bg-rose-100 border border-rose-200" />
                      <span className="text-xs text-zinc-500">Missing keyword</span>
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-0 border border-zinc-200">
                    {/* Left Resume */}
                    <div className="border-r border-zinc-200" data-testid="left-resume-panel">
                      <div className="bg-white border-b border-zinc-200 p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-[#002FA7]" />
                            <p className="text-sm font-semibold text-zinc-950 truncate" style={{ fontFamily: 'Manrope, sans-serif' }}>
                              {textData.left.resume_filename}
                            </p>
                          </div>
                          <Badge className={`rounded-none font-mono text-xs ${getScoreColor(textData.left.ats_score)} bg-transparent border-0`}>
                            Score: {textData.left.ats_score}
                          </Badge>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs font-mono text-emerald-600">{textData.left.matching_skills.length} matched</span>
                          <span className="text-xs text-zinc-300">|</span>
                          <span className="text-xs font-mono text-rose-600">{textData.left.missing_skills.length} missing</span>
                        </div>
                      </div>
                      <ScrollArea className="h-[500px] bg-zinc-50">
                        <div className="p-4 text-sm leading-relaxed font-mono text-zinc-700 whitespace-pre-wrap">
                          <HighlightedText
                            text={textData.left.resume_text}
                            matchedKeywords={textData.left.keyword_analysis?.matched_keywords || []}
                            missingKeywords={textData.left.keyword_analysis?.missing_keywords || []}
                          />
                        </div>
                      </ScrollArea>
                    </div>

                    {/* Right Resume */}
                    <div data-testid="right-resume-panel">
                      <div className="bg-white border-b border-zinc-200 p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-[#002FA7]" />
                            <p className="text-sm font-semibold text-zinc-950 truncate" style={{ fontFamily: 'Manrope, sans-serif' }}>
                              {textData.right.resume_filename}
                            </p>
                          </div>
                          <Badge className={`rounded-none font-mono text-xs ${getScoreColor(textData.right.ats_score)} bg-transparent border-0`}>
                            Score: {textData.right.ats_score}
                          </Badge>
                        </div>
                        <div className="flex gap-2 mt-2">
                          <span className="text-xs font-mono text-emerald-600">{textData.right.matching_skills.length} matched</span>
                          <span className="text-xs text-zinc-300">|</span>
                          <span className="text-xs font-mono text-rose-600">{textData.right.missing_skills.length} missing</span>
                        </div>
                      </div>
                      <ScrollArea className="h-[500px] bg-zinc-50">
                        <div className="p-4 text-sm leading-relaxed font-mono text-zinc-700 whitespace-pre-wrap">
                          <HighlightedText
                            text={textData.right.resume_text}
                            matchedKeywords={textData.right.keyword_analysis?.matched_keywords || []}
                            missingKeywords={textData.right.keyword_analysis?.missing_keywords || []}
                          />
                        </div>
                      </ScrollArea>
                    </div>
                  </div>

                  {/* Strengths/Weaknesses comparison */}
                  <div className="grid md:grid-cols-2 gap-0 border border-zinc-200 border-t-0 mt-0">
                    <div className="border-r border-zinc-200 bg-white p-4">
                      <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-2">Strengths</p>
                      <ul className="space-y-1">
                        {(textData.left.strengths || []).map((s, i) => (
                          <li key={i} className="text-xs text-zinc-600 flex items-start gap-1.5">
                            <span className="text-emerald-500 shrink-0">+</span>{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div className="bg-white p-4">
                      <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-2">Strengths</p>
                      <ul className="space-y-1">
                        {(textData.right.strengths || []).map((s, i) => (
                          <li key={i} className="text-xs text-zinc-600 flex items-start gap-1.5">
                            <span className="text-emerald-500 shrink-0">+</span>{s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border border-zinc-200 bg-white p-16 text-center" data-testid="text-unavailable">
                  <p className="text-sm text-zinc-500">Resume text comparison not available</p>
                </div>
              )}
            </TabsContent>
          )}

          {/* Skills Tab */}
          <TabsContent value="skills" className="mt-6">
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="border border-zinc-200 bg-white p-6" data-testid="common-matching-card">
                <div className="flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500">Common Matching Skills</h3>
                </div>
                <p className="text-xs text-zinc-400 mb-3">Skills found across all compared resumes</p>
                <div className="flex flex-wrap gap-2">
                  {comparison.common_matching_skills.map((s) => (
                    <Badge key={s} className="rounded-none bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-xs uppercase tracking-wider">{s}</Badge>
                  ))}
                  {comparison.common_matching_skills.length === 0 && <p className="text-sm text-zinc-400">No common matching skills</p>}
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }} className="border border-zinc-200 bg-white p-6" data-testid="common-missing-card">
                <div className="flex items-center gap-2 mb-4">
                  <XCircle className="w-4 h-4 text-rose-600" />
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500">Common Missing Skills</h3>
                </div>
                <p className="text-xs text-zinc-400 mb-3">Skills missing across all compared resumes</p>
                <div className="flex flex-wrap gap-2">
                  {comparison.common_missing_skills.map((s) => (
                    <Badge key={s} className="rounded-none bg-rose-50 text-rose-700 border border-rose-200 font-mono text-xs uppercase tracking-wider">{s}</Badge>
                  ))}
                  {comparison.common_missing_skills.length === 0 && <p className="text-sm text-zinc-400">No common missing skills</p>}
                </div>
              </motion.div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="border border-zinc-200 bg-white p-6" data-testid="all-matching-card">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingUp className="w-4 h-4 text-[#002FA7]" />
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500">All Matching Skills Pool</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {comparison.all_matching_skills.map((s) => (
                    <Badge key={s} className="rounded-none bg-[#002FA7]/5 text-[#002FA7] border border-[#002FA7]/20 font-mono text-xs">{s}</Badge>
                  ))}
                  {comparison.all_matching_skills.length === 0 && <p className="text-sm text-zinc-400">None</p>}
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="border border-zinc-200 bg-white p-6" data-testid="all-missing-card">
                <div className="flex items-center gap-2 mb-4">
                  <TrendingDown className="w-4 h-4 text-rose-500" />
                  <h3 className="text-sm font-mono uppercase tracking-[0.15em] text-zinc-500">All Missing Skills Pool</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {comparison.all_missing_skills.map((s) => (
                    <Badge key={s} className="rounded-none bg-rose-50/50 text-rose-600 border border-rose-200 font-mono text-xs">{s}</Badge>
                  ))}
                  {comparison.all_missing_skills.length === 0 && <p className="text-sm text-zinc-400">None</p>}
                </div>
              </motion.div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
