import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow
} from '@/components/ui/table';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {
  Upload, Eye, Trash2, MoreVertical, Loader2, FileText, TrendingUp, BarChart3
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function DashboardPage() {
  const navigate = useNavigate();
  const [analyses, setAnalyses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(new Set());

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const { data } = await axios.get(`${API}/history`, { withCredentials: true });
      setAnalyses(data);
    } catch {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const deleteAnalysis = async (id) => {
    try {
      await axios.delete(`${API}/analysis/${id}`, { withCredentials: true });
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
      setSelected((prev) => { const next = new Set(prev); next.delete(id); return next; });
      toast.success('Analysis deleted');
    } catch {
      toast.error('Failed to delete');
    }
  };

  const toggleSelect = (id) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else if (next.size < 5) next.add(id);
      else toast.error('Maximum 5 analyses can be compared');
      return next;
    });
  };

  const handleCompare = () => {
    if (selected.size < 2) {
      toast.error('Select at least 2 analyses to compare');
      return;
    }
    navigate(`/compare?ids=${Array.from(selected).join(',')}`);
  };

  const getScoreBadge = (score) => {
    if (score >= 80) return <Badge className="rounded-none bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-xs" data-testid="score-badge-excellent">{score}</Badge>;
    if (score >= 50) return <Badge className="rounded-none bg-amber-50 text-amber-700 border border-amber-200 font-mono text-xs" data-testid="score-badge-good">{score}</Badge>;
    return <Badge className="rounded-none bg-rose-50 text-rose-700 border border-rose-200 font-mono text-xs" data-testid="score-badge-low">{score}</Badge>;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center" data-testid="dashboard-loading">
        <Loader2 className="w-6 h-6 animate-spin text-[#002FA7]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="dashboard-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-1">Dashboard</p>
            <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="dashboard-title">
              Your Analyses
            </h1>
          </div>
          <div className="flex items-center gap-2">
            {selected.size >= 2 && (
              <Button
                onClick={handleCompare}
                variant="outline"
                className="rounded-none border-[#002FA7] text-[#002FA7] hover:bg-[#002FA7]/5 font-semibold"
                data-testid="compare-button"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Compare ({selected.size})
              </Button>
            )}
            <Link to="/upload">
              <Button className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] font-semibold" data-testid="new-analysis-button">
                <Upload className="w-4 h-4 mr-2" />
                New Analysis
              </Button>
            </Link>
          </div>
        </div>

        {/* Stats Summary */}
        {analyses.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-2 md:grid-cols-4 border border-zinc-200 mb-8"
            data-testid="dashboard-stats"
          >
            <div className="bg-white p-5 border-r border-zinc-200">
              <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-1">Total</p>
              <p className="text-2xl font-mono font-bold text-zinc-950 tracking-tighter">{analyses.length}</p>
            </div>
            <div className="bg-white p-5 border-r border-zinc-200">
              <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-1">Avg Score</p>
              <p className="text-2xl font-mono font-bold text-[#002FA7] tracking-tighter">
                {Math.round(analyses.reduce((sum, a) => sum + a.ats_score, 0) / analyses.length)}
              </p>
            </div>
            <div className="bg-white p-5 border-r border-zinc-200">
              <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-1">Best Score</p>
              <p className="text-2xl font-mono font-bold text-emerald-600 tracking-tighter">
                {Math.max(...analyses.map(a => a.ats_score))}
              </p>
            </div>
            <div className="bg-white p-5">
              <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-1">Latest</p>
              <p className="text-2xl font-mono font-bold text-zinc-950 tracking-tighter">
                {analyses[0]?.ats_score || '-'}
              </p>
            </div>
          </motion.div>
        )}

        {/* Compare Hint */}
        {analyses.length >= 2 && selected.size === 0 && (
          <div className="bg-[#002FA7]/5 border border-[#002FA7]/10 px-4 py-3 mb-4 flex items-center gap-2" data-testid="compare-hint">
            <BarChart3 className="w-4 h-4 text-[#002FA7]" />
            <p className="text-sm text-zinc-600">Select 2-5 analyses using checkboxes to compare them side by side.</p>
          </div>
        )}

        {/* Table */}
        {analyses.length > 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="border border-zinc-200 bg-white"
            data-testid="analyses-table"
          >
            <Table>
              <TableHeader>
                <TableRow className="border-zinc-200">
                  <TableHead className="w-10"></TableHead>
                  <TableHead className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 font-medium">File</TableHead>
                  <TableHead className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 font-medium">Date</TableHead>
                  <TableHead className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 font-medium">ATS Score</TableHead>
                  <TableHead className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 font-medium">Matched</TableHead>
                  <TableHead className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 font-medium">Missing</TableHead>
                  <TableHead className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 font-medium text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {analyses.map((a) => (
                  <TableRow key={a.id} className={`border-zinc-200 hover:bg-zinc-50 transition-colors ${selected.has(a.id) ? 'bg-[#002FA7]/[0.02]' : ''}`} data-testid={`analysis-row-${a.id}`}>
                    <TableCell>
                      <Checkbox
                        checked={selected.has(a.id)}
                        onCheckedChange={() => toggleSelect(a.id)}
                        className="rounded-none border-zinc-300 data-[state=checked]:bg-[#002FA7] data-[state=checked]:border-[#002FA7]"
                        data-testid={`select-analysis-${a.id}`}
                      />
                    </TableCell>
                    <TableCell className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-zinc-400" />
                      <span className="text-sm font-medium text-zinc-950 truncate max-w-[200px]">{a.resume_filename}</span>
                    </TableCell>
                    <TableCell className="text-sm text-zinc-500 font-mono">
                      {new Date(a.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </TableCell>
                    <TableCell>{getScoreBadge(a.ats_score)}</TableCell>
                    <TableCell className="text-sm text-emerald-600 font-mono">{a.matching_skills?.length || 0}</TableCell>
                    <TableCell className="text-sm text-rose-600 font-mono">{a.missing_skills?.length || 0}</TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="rounded-none h-8 w-8 p-0" data-testid={`analysis-menu-${a.id}`}>
                            <MoreVertical className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="rounded-none">
                          <Link to={`/analysis/${a.id}`}>
                            <DropdownMenuItem className="rounded-none cursor-pointer" data-testid={`view-analysis-${a.id}`}>
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </DropdownMenuItem>
                          </Link>
                          <DropdownMenuItem
                            onClick={() => deleteAnalysis(a.id)}
                            className="rounded-none cursor-pointer text-rose-600 focus:text-rose-600"
                            data-testid={`delete-analysis-${a.id}`}
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="border border-zinc-200 bg-white p-16 text-center"
            data-testid="empty-state"
          >
            <div className="w-16 h-16 bg-zinc-100 flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-zinc-400" />
            </div>
            <h3 className="text-lg font-semibold text-zinc-950 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
              No analyses yet
            </h3>
            <p className="text-sm text-zinc-500 mb-6 max-w-sm mx-auto">
              Upload your first resume and get an AI-powered ATS analysis in seconds.
            </p>
            <Link to="/upload">
              <Button className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480]" data-testid="first-analysis-button">
                <Upload className="w-4 h-4 mr-2" />
                Upload Resume
              </Button>
            </Link>
          </motion.div>
        )}
      </div>
    </div>
  );
}
