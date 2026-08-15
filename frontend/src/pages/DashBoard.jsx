import React, { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import API from "../api/axios";
import {
  Upload,
  FileText,
  TrendingUp,
  Layers,
  ArrowRight,
  Trash2,
  Calendar,
  Sparkles,
  HelpCircle,
  Briefcase,
  Kanban,
} from "lucide-react";
import { toast } from "sonner";

const DashBoard = () => {
  const { user } = useAuth();
  const [analyses, setAnalyses] = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [historyRes, appsRes] = await Promise.all([
        API.get("/history").catch(() => ({ data: [] })),
        API.get("/applications").catch(() => ({ data: [] })),
      ]);

      setAnalyses(Array.isArray(historyRes.data) ? historyRes.data : []);
      setApplications(Array.isArray(appsRes.data) ? appsRes.data : []);
    } catch (e) {
      console.error("Failed to load dashboard data:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleDeleteAnalysis = async (id) => {
    if (!window.confirm("Are you sure you want to delete this analysis?")) return;
    try {
      await API.delete(`/analysis/${id}`);
      toast.success("Analysis deleted");
      setAnalyses((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      toast.error("Failed to delete analysis");
    }
  };

  // Compute stats
  const totalAnalyses = analyses.length;
  const avgScore = totalAnalyses
    ? Math.round(analyses.reduce((acc, curr) => acc + (curr.ats_score || 0), 0) / totalAnalyses)
    : 0;
  const topScore = totalAnalyses
    ? Math.max(...analyses.map((a) => a.ats_score || 0))
    : 0;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full flex-1 space-y-8">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl p-8 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <span className="px-3 py-1 bg-white/20 backdrop-blur-md text-xs font-semibold uppercase tracking-wider rounded-full text-indigo-100">
              User Dashboard
            </span>
            <h1 className="text-3xl font-extrabold mt-3">
              Welcome back, {user?.name || "Career Pilot"}! 👋
            </h1>
            <p className="text-indigo-100 text-sm mt-1 max-w-xl">
              Track your ATS analysis history, benchmark resumes side-by-side, practice AI mock interviews, and manage your job search pipeline.
            </p>
          </div>
          <Link
            to="/upload"
            className="inline-flex items-center gap-2 px-6 py-3.5 bg-white text-indigo-600 font-bold rounded-2xl shadow-lg hover:bg-indigo-50 transition-all hover:scale-105 shrink-0"
          >
            <Upload className="w-5 h-5" />
            New Resume Analysis
          </Link>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Total Analyses
              </div>
              <div className="text-2xl font-extrabold text-gray-900 mt-0.5">{totalAnalyses}</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Average ATS Match
              </div>
              <div className="text-2xl font-extrabold text-gray-900 mt-0.5">{avgScore}%</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Best Match Score
              </div>
              <div className="text-2xl font-extrabold text-gray-900 mt-0.5">{topScore}%</div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
              <Kanban className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Applications Tracked
              </div>
              <div className="text-2xl font-extrabold text-gray-900 mt-0.5">{applications.length}</div>
            </div>
          </div>
        </div>

        {/* Quick Tools Navigation */}
        <div className="grid md:grid-cols-4 gap-4">
          <Link
            to="/upload"
            className="p-5 bg-white rounded-2xl border border-gray-100 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col gap-2 group"
          >
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Upload className="w-5 h-5" />
            </div>
            <span className="font-bold text-gray-900">Upload & Analyze</span>
            <span className="text-xs text-gray-500">Scan resume against target job description</span>
          </Link>

          <Link
            to="/compare"
            className="p-5 bg-white rounded-2xl border border-gray-100 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col gap-2 group"
          >
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Layers className="w-5 h-5" />
            </div>
            <span className="font-bold text-gray-900">Side-by-Side Compare</span>
            <span className="text-xs text-gray-500">Compare scores & skills between versions</span>
          </Link>

          <Link
            to="/interview-prep"
            className="p-5 bg-white rounded-2xl border border-gray-100 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col gap-2 group"
          >
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <HelpCircle className="w-5 h-5" />
            </div>
            <span className="font-bold text-gray-900">AI Interview Practice</span>
            <span className="text-xs text-gray-500">Generate Q&A cards & get answer feedback</span>
          </Link>

          <Link
            to="/jobs"
            className="p-5 bg-white rounded-2xl border border-gray-100 hover:border-indigo-300 hover:shadow-md transition-all flex flex-col gap-2 group"
          >
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Briefcase className="w-5 h-5" />
            </div>
            <span className="font-bold text-gray-900">Smart Job Search</span>
            <span className="text-xs text-gray-500">Find jobs matching your extracted skills</span>
          </Link>
        </div>

        {/* Recent Analysis History Table */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-xs overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-gray-900">Recent ATS Resume Analyses</h2>
              <p className="text-xs text-gray-500 mt-0.5">Click any report to view details or download PDF</p>
            </div>
            {analyses.length > 1 && (
              <Link
                to="/compare"
                className="px-4 py-2 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-colors"
              >
                Compare Analyses
              </Link>
            )}
          </div>

          {loading ? (
            <div className="p-12 text-center text-gray-500 text-sm">Loading history...</div>
          ) : analyses.length === 0 ? (
            <div className="p-12 text-center space-y-4">
              <FileText className="w-12 h-12 text-gray-300 mx-auto" />
              <div>
                <p className="font-semibold text-gray-700">No resume analyses yet</p>
                <p className="text-xs text-gray-400">Upload your first resume to see ATS scores & AI recommendations</p>
              </div>
              <Link
                to="/upload"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md hover:bg-indigo-700 transition-colors"
              >
                Upload First Resume
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm text-gray-600">
                <thead className="bg-gray-50/50 text-xs font-semibold text-gray-500 uppercase tracking-wider border-b border-gray-100">
                  <tr>
                    <th className="px-6 py-4">Resume File</th>
                    <th className="px-6 py-4">ATS Match Score</th>
                    <th className="px-6 py-4">Matching Skills</th>
                    <th className="px-6 py-4">Date</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {analyses.map((item) => {
                    const score = item.ats_score || 0;
                    const scoreColor =
                      score >= 80
                        ? "bg-emerald-100 text-emerald-700"
                        : score >= 60
                        ? "bg-amber-100 text-amber-700"
                        : "bg-rose-100 text-rose-700";

                    return (
                      <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-semibold text-gray-900">
                          {item.resume_filename || "Resume Document"}
                        </td>
                        <td className="px-6 py-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-bold ${scoreColor}`}>
                            {score} / 100
                          </span>
                        </td>
                        <td className="px-6 py-4 max-w-xs truncate text-xs text-gray-500">
                          {(item.matching_skills || []).join(", ") || "None"}
                        </td>
                        <td className="px-6 py-4 text-xs text-gray-400">
                          {new Date(item.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <Link
                            to={`/analysis/${item.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 px-3 py-1.5 rounded-lg transition-colors"
                          >
                            View Analysis
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            onClick={() => handleDeleteAnalysis(item.id)}
                            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default DashBoard;
