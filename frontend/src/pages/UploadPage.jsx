import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Upload, FileText, X, Loader2, ArrowRight, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UploadPage() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [resumeId, setResumeId] = useState(null);
  const [resumePreview, setResumePreview] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [step, setStep] = useState(1); // 1 = upload, 2 = job desc, 3 = analyzing

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files?.[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileSelect = (selectedFile) => {
    const ext = selectedFile.name.split('.').pop().toLowerCase();
    if (!['pdf', 'docx'].includes(ext)) {
      toast.error('Only PDF and DOCX files are supported');
      return;
    }
    if (selectedFile.size > 10 * 1024 * 1024) {
      toast.error('File size must be less than 10MB');
      return;
    }
    setFile(selectedFile);
  };

  const uploadResume = async () => {
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await axios.post(`${API}/upload-resume`, formData, {
        withCredentials: true,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResumeId(data.id);
      setResumePreview(data.text_preview);
      setStep(2);
      toast.success('Resume uploaded and parsed successfully');
    } catch (e) {
      const msg = e.response?.data?.detail || 'Upload failed';
      toast.error(typeof msg === 'string' ? msg : 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const analyzeResume = async () => {
    if (!resumeId || !jobDescription.trim()) {
      toast.error('Please provide a job description');
      return;
    }
    setAnalyzing(true);
    setStep(3);
    try {
      const { data } = await axios.post(`${API}/analyze`, {
        resume_id: resumeId,
        job_description: jobDescription,
      }, { withCredentials: true });
      toast.success('Analysis complete!');
      navigate(`/analysis/${data.id}`);
    } catch (e) {
      const msg = e.response?.data?.detail || 'Analysis failed';
      toast.error(typeof msg === 'string' ? msg : 'Analysis failed');
      setStep(2);
    } finally {
      setAnalyzing(false);
    }
  };

  const removeFile = () => {
    setFile(null);
    setResumeId(null);
    setResumePreview('');
    setStep(1);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="upload-page">
      <div className="max-w-4xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-2">Step {step} of 3</p>
          <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="upload-page-title">
            {step === 1 && 'Upload Your Resume'}
            {step === 2 && 'Add Job Description'}
            {step === 3 && 'Analyzing...'}
          </h1>

          {/* Progress */}
          <div className="flex gap-2 mt-4">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1 flex-1 transition-colors duration-300 ${s <= step ? 'bg-[#002FA7]' : 'bg-zinc-200'}`}
                data-testid={`step-indicator-${s}`}
              />
            ))}
          </div>
        </div>

        {/* Step 1: Upload */}
        {step === 1 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {!file ? (
              <div
                className={`border-2 border-dashed p-16 text-center cursor-pointer transition-colors duration-200 ${
                  dragActive ? 'border-[#002FA7] bg-[#002FA7]/5' : 'border-zinc-300 hover:border-zinc-400'
                }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => document.getElementById('file-input').click()}
                data-testid="drop-zone"
              >
                <Upload className="w-10 h-10 text-zinc-400 mx-auto mb-4" />
                <p className="text-lg font-semibold text-zinc-700 mb-1" style={{ fontFamily: 'Manrope, sans-serif' }}>
                  Drop your resume here
                </p>
                <p className="text-sm text-zinc-500 mb-4">or click to browse</p>
                <p className="text-xs font-mono text-zinc-400 uppercase tracking-wider">PDF or DOCX, max 10MB</p>
                <input
                  id="file-input"
                  type="file"
                  accept=".pdf,.docx"
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                  data-testid="file-input"
                />
              </div>
            ) : (
              <div className="border border-zinc-200 bg-white p-6" data-testid="file-preview">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#002FA7]/5 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-[#002FA7]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-zinc-950">{file.name}</p>
                      <p className="text-xs text-zinc-500">{(file.size / 1024).toFixed(1)} KB</p>
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={removeFile} className="rounded-none text-zinc-500 hover:text-rose-600" data-testid="remove-file-button">
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <Button
                  onClick={uploadResume}
                  disabled={uploading}
                  className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] w-full h-10 font-semibold"
                  data-testid="upload-button"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-2" />
                      Parsing Resume...
                    </>
                  ) : (
                    <>
                      Upload & Parse
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </>
                  )}
                </Button>
              </div>
            )}
          </motion.div>
        )}

        {/* Step 2: Job Description */}
        {step === 2 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-6"
          >
            {/* Resume Preview */}
            {resumePreview && (
              <div className="border border-zinc-200 bg-white p-6" data-testid="resume-preview-card">
                <div className="flex items-center gap-2 mb-3">
                  <FileText className="w-4 h-4 text-[#002FA7]" />
                  <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Resume Preview</p>
                </div>
                <p className="text-sm text-zinc-600 leading-relaxed line-clamp-4 font-mono">{resumePreview}</p>
              </div>
            )}

            {/* Job Description Input */}
            <div className="border border-zinc-200 bg-white p-6" data-testid="job-description-card">
              <Label htmlFor="jd" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-3 block">
                Job Description
              </Label>
              <Textarea
                id="jd"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste the full job description here. Include responsibilities, requirements, and preferred qualifications for the best analysis."
                className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] min-h-[200px] text-sm font-mono resize-y"
                data-testid="job-description-input"
              />
              <div className="flex items-center justify-between mt-4">
                <p className="text-xs text-zinc-400">{jobDescription.length} characters</p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={removeFile}
                    className="rounded-none border-zinc-300 hover:bg-zinc-100"
                    data-testid="back-button"
                  >
                    Back
                  </Button>
                  <Button
                    onClick={analyzeResume}
                    disabled={!jobDescription.trim() || analyzing}
                    className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] font-semibold"
                    data-testid="analyze-button"
                  >
                    {analyzing ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        Analyze Resume
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Step 3: Analyzing */}
        {step === 3 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="border border-zinc-200 bg-white p-16 text-center"
            data-testid="analyzing-state"
          >
            <Loader2 className="w-10 h-10 animate-spin text-[#002FA7] mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-zinc-950 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
              Analyzing your resume
            </h3>
            <p className="text-sm text-zinc-500 max-w-sm mx-auto">
              Our AI is comparing your resume against the job description. This usually takes 10-30 seconds.
            </p>
          </motion.div>
        )}

        {/* Tips */}
        {step < 3 && (
          <div className="mt-8 border border-zinc-200 bg-white p-6" data-testid="tips-card">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-4 h-4 text-[#002FA7] mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-zinc-950 mb-1" style={{ fontFamily: 'Manrope, sans-serif' }}>Tips for best results</p>
                <ul className="text-sm text-zinc-500 space-y-1">
                  <li>Use a clean, text-based PDF (not scanned images)</li>
                  <li>Include the complete job description with all requirements</li>
                  <li>Ensure your resume has clear section headings</li>
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
