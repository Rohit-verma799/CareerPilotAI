import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Briefcase, MapPin, Search, ChevronRight, Loader2, Clock, Send, Bookmark, Sparkles, Copy } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function JobsPage() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('All');
  const [experience, setExperience] = useState('All');

  const [outreachModalOpen, setOutreachModalOpen] = useState(false);
  const [outreachLoading, setOutreachLoading] = useState(false);
  const [outreachMessage, setOutreachMessage] = useState('');
  const [selectedJob, setSelectedJob] = useState(null);

  const navigate = useNavigate();

  useEffect(() => {
    fetchJobs();
  }, [search, location, experience]);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API}/jobs`, {
        params: { search, location, experience },
        withCredentials: true
      });
      setJobs(data);
    } catch {
      toast.error('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const clearFilters = () => {
    setSearch('');
    setLocation('All');
    setExperience('All');
  };

  const handlePracticeInterview = (job) => {
    navigate('/interview-prep', { state: { jobDescription: job.description } });
  };

  const openOutreachModal = (job) => {
    setSelectedJob(job);
    setOutreachMessage('');
    setOutreachModalOpen(true);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard');
  };

  const generateOutreach = async () => {
    if (!selectedJob) return;
    setOutreachLoading(true);
    try {
      const { data } = await axios.post(`${API}/generate-outreach`, { 
        job_description: selectedJob.description,
        company_name: selectedJob.company,
        resume_text: "General networking outreach without specific resume details."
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

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="jobs-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-2">Job Listings</p>
          <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="jobs-title">
            Explore Opportunities
          </h1>
          <p className="text-sm text-zinc-500 mt-1">Find roles that match your skills and prepare for your next interview.</p>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <div className="md:col-span-2 relative">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
            <Input
              placeholder="Search by title or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 rounded-none border-zinc-200"
              data-testid="jobs-search-input"
            />
          </div>
          <div className="col-span-1">
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="rounded-none border-zinc-200">
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent className="rounded-none">
                <SelectItem value="All">All Locations</SelectItem>
                <SelectItem value="Remote">Remote</SelectItem>
                <SelectItem value="New York, NY">New York, NY</SelectItem>
                <SelectItem value="San Francisco, CA (Hybrid)">San Francisco, CA</SelectItem>
                <SelectItem value="Austin, TX">Austin, TX</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="col-span-1 flex gap-2">
            <Select value={experience} onValueChange={setExperience}>
              <SelectTrigger className="rounded-none border-zinc-200 w-full">
                <SelectValue placeholder="Experience" />
              </SelectTrigger>
              <SelectContent className="rounded-none">
                <SelectItem value="All">All Experience levels</SelectItem>
                <SelectItem value="Fresher">Fresher</SelectItem>
                <SelectItem value="1-3 years">1-3 years</SelectItem>
                <SelectItem value="2-4 years">2-4 years</SelectItem>
                <SelectItem value="3-5 years">3-5 years</SelectItem>
                <SelectItem value="5+ years">5+ years</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" className="rounded-none px-3" onClick={clearFilters} title="Clear Filters">
              Clear
            </Button>
          </div>
        </div>

        {/* Jobs Grid */}
        {loading ? (
          <div className="grid place-items-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-[#002FA7]" />
          </div>
        ) : jobs.length > 0 ? (
          <div className="grid lg:grid-cols-2 gap-6" data-testid="jobs-grid">
            {jobs.map((job, idx) => (
              <motion.div
                key={job.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="border border-zinc-200 bg-white p-6 hover:shadow-sm transition-shadow flex flex-col"
                data-testid={`job-card-${job.id}`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-zinc-950 text-lg mb-1">{job.title}</h3>
                    <p className="text-sm font-medium text-[#002FA7]">{job.company}</p>
                  </div>
                  <Badge variant="secondary" className="rounded-none bg-zinc-100 text-zinc-600 border-0 font-mono text-xs shadow-none">
                    <Clock className="w-3 h-3 mr-1" />
                    {job.experience}
                  </Badge>
                </div>

                <p className="text-sm text-zinc-600 mb-4 line-clamp-2 leading-relaxed flex-grow">
                  {job.description}
                </p>

                <div className="flex flex-wrap gap-2 mb-6">
                  {job.skills.map((skill) => (
                    <Badge key={skill} className="rounded-none bg-zinc-50 border-zinc-200 text-zinc-600 font-mono text-xs px-2 shadow-none hover:bg-zinc-100 font-normal">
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
                        <Send className="w-4 h-4 bg-transparent outline-none border-none mr-1" /> Outreach
                      </Button>
                      <Button
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handlePracticeInterview(job)}
                        className="rounded-none text-xs font-semibold text-[#002FA7] hover:text-[#002480] hover:bg-[#002FA7]/5 h-8 border border-zinc-200"
                      >
                        Practice Interview
                      </Button>
                      <a href={job.applyLink} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="rounded-none bg-zinc-950 text-white hover:bg-zinc-800 h-8 text-xs px-4">
                          Apply
                        </Button>
                      </a>
                    </div>
                  </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="border border-zinc-200 bg-white p-16 text-center" data-testid="jobs-empty">
            <Briefcase className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-950 mb-2">No jobs found</h3>
            <p className="text-sm text-zinc-500 max-w-sm mx-auto">Try adjusting your filters or search terms to find relevant positions.</p>
            <Button
              className="mt-6 rounded-none bg-[#002FA7] text-white"
              onClick={clearFilters}
            >
              Clear all filters
            </Button>
          </div>
        )}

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
                  <p className="text-sm text-zinc-600 mb-6">Create a high-converting cold email tailored to your profile and this job.</p>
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
