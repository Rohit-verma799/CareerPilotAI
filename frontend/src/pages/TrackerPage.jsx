import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Trash2, Loader2, Link as LinkIcon, Building, MapPin, ChevronRight, ChevronLeft, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const COLUMNS = ["Saved", "Applied", "Interviewing", "Offer"];

export default function TrackerPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newJob, setNewJob] = useState({ title: '', company: '', location: '', link: '' });

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data } = await axios.get(`${API}/applications`, { withCredentials: true });
      setApplications(data);
    } catch {
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (appId, newStatus) => {
    // Optimistic update
    const previous = [...applications];
    setApplications(apps => apps.map(app => app.id === appId ? { ...app, status: newStatus } : app));
    
    try {
      await axios.put(`${API}/applications/${appId}`, { status: newStatus }, { withCredentials: true });
    } catch {
      toast.error('Failed to update status');
      setApplications(previous); // Revert on failure
    }
  };

  const deleteApplication = async (appId) => {
    if (!window.confirm("Are you sure you want to delete this tracked application?")) return;
    
    setApplications(apps => apps.filter(app => app.id !== appId));
    try {
      await axios.delete(`${API}/applications/${appId}`, { withCredentials: true });
      toast.success('Removed application');
    } catch {
      toast.error('Failed to delete application');
      fetchApplications(); // Resync on failure
    }
  };

  const handleAddJob = async () => {
    if (!newJob.title || !newJob.company) {
      toast.error("Title and Company are required.");
      return;
    }
    try {
      await axios.post(`${API}/applications`, {
        job_title: newJob.title,
        company_name: newJob.company,
        location: newJob.location || "Remote",
        status: "Saved",
        apply_link: newJob.link
      }, { withCredentials: true });
      toast.success("Job added to tracker!");
      setAddModalOpen(false);
      setNewJob({ title: '', company: '', location: '', link: '' });
      fetchApplications();
    } catch {
      toast.error("Failed to add job.");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] grid place-items-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#002FA7]" />
      </div>
    );
  }

  const getJobsByStatus = (status) => applications.filter(app => app.status === status);

  return (
    <div className="min-h-screen bg-[#FAFAFA] p-6" data-testid="tracker-page">
      <div className="max-w-7xl mx-auto">
        
        <div className="mb-8 flex items-end justify-between">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-2">Kanban Board</p>
            <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Application Tracker
            </h1>
          </div>
          <Button onClick={() => setAddModalOpen(true)} className="rounded-none bg-[#002FA7] hover:bg-[#002480]">
            <Plus className="w-4 h-4 mr-2" /> Track New Job
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
          {COLUMNS.map((column, colIndex) => {
            const columnApps = getJobsByStatus(column);
            
            return (
              <div key={column} className="bg-zinc-100 p-4 border border-zinc-200">
                <div className="flex items-center justify-between mb-4 px-1">
                  <h3 className="font-semibold text-zinc-950 uppercase text-xs tracking-wider">{column}</h3>
                  <Badge variant="secondary" className="rounded-none bg-zinc-200 text-zinc-600 border-0">{columnApps.length}</Badge>
                </div>

                <div className="space-y-3">
                  {columnApps.length === 0 ? (
                    <div className="text-center py-8 text-sm text-zinc-400 bg-white/50 border border-dashed border-zinc-300">
                      Empty
                    </div>
                  ) : (
                    columnApps.map((app) => (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        key={app.id} 
                        className="bg-white p-4 border border-zinc-200 shadow-sm relative group"
                      >
                        <button 
                          onClick={() => deleteApplication(app.id)}
                          className="absolute right-2 top-2 p-1 text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        <h4 className="font-semibold text-zinc-950 text-sm mb-1 pr-6">{app.job_title}</h4>
                        <div className="flex items-center text-xs text-zinc-500 mb-1">
                          <Building className="w-3 h-3 mr-1" /> {app.company_name}
                        </div>
                        <div className="flex items-center text-xs text-zinc-500 mb-4">
                          <MapPin className="w-3 h-3 mr-1" /> {app.location || "Remote"}
                        </div>

                        {app.apply_link && (
                          <a href={app.apply_link} target="_blank" rel="noopener noreferrer" className="text-xs text-[#002FA7] flex items-center mb-4 hover:underline">
                            <LinkIcon className="w-3 h-3 mr-1" /> Application Link
                          </a>
                        )}

                        <div className="flex items-center justify-between mt-2 pt-2 border-t border-zinc-100">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 px-2 text-xs text-zinc-500 hover:text-zinc-950"
                            disabled={colIndex === 0}
                            onClick={() => updateStatus(app.id, COLUMNS[colIndex - 1])}
                          >
                            <ChevronLeft className="w-3 h-3" />
                          </Button>
                          <span className="text-[10px] font-mono text-zinc-400 uppercase">Move</span>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-6 px-2 text-xs text-zinc-500 hover:text-zinc-950"
                            disabled={colIndex === COLUMNS.length - 1}
                            onClick={() => updateStatus(app.id, COLUMNS[colIndex + 1])}
                          >
                            <ChevronRight className="w-3 h-3" />
                          </Button>
                        </div>
                      </motion.div>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>

        {/* Add Job Modal */}
        <Dialog open={addModalOpen} onOpenChange={setAddModalOpen}>
          <DialogContent className="sm:max-w-[425px] rounded-none">
            <DialogHeader>
              <DialogTitle className="font-bold tracking-tight text-xl" style={{ fontFamily: 'Manrope, sans-serif' }}>Track New Job</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-xs font-mono uppercase tracking-wider text-zinc-500">Job Title *</Label>
                <Input id="title" value={newJob.title} onChange={e => setNewJob({...newJob, title: e.target.value})} className="rounded-none border-zinc-300" placeholder="e.g. Frontend Engineer" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="company" className="text-xs font-mono uppercase tracking-wider text-zinc-500">Company *</Label>
                <Input id="company" value={newJob.company} onChange={e => setNewJob({...newJob, company: e.target.value})} className="rounded-none border-zinc-300" placeholder="e.g. Google" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="location" className="text-xs font-mono uppercase tracking-wider text-zinc-500">Location</Label>
                <Input id="location" value={newJob.location} onChange={e => setNewJob({...newJob, location: e.target.value})} className="rounded-none border-zinc-300" placeholder="e.g. Remote or New York" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="link" className="text-xs font-mono uppercase tracking-wider text-zinc-500">Application Link</Label>
                <Input id="link" value={newJob.link} onChange={e => setNewJob({...newJob, link: e.target.value})} className="rounded-none border-zinc-300" placeholder="https://..." />
              </div>
            </div>
            <DialogFooter>
              <Button onClick={handleAddJob} className="rounded-none bg-[#002FA7] hover:bg-[#002480] w-full">Save to Tracker</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}
