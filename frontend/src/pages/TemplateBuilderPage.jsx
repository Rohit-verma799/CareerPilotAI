import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Plus, Trash2, Save, Loader2, FileText, GripVertical, Eye, ArrowLeft, Copy, PenLine
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const DEFAULT_SECTIONS = [
  { title: 'Contact Information', content: '[Your Name]\n[City, State] | [Phone] | [Email] | [LinkedIn]' },
  { title: 'Professional Summary', content: '' },
  { title: 'Experience', content: '' },
  { title: 'Education', content: '' },
  { title: 'Skills', content: '' },
];

export default function TemplateBuilderPage() {
  const [name, setName] = useState('My Custom Resume');
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [savedTemplates, setSavedTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  useEffect(() => { fetchTemplates(); }, []);

  const fetchTemplates = async () => {
    try {
      const { data } = await axios.get(`${API}/custom-templates`, { withCredentials: true });
      setSavedTemplates(data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  const addSection = () => {
    setSections([...sections, { title: 'New Section', content: '' }]);
  };

  const removeSection = (idx) => {
    setSections(sections.filter((_, i) => i !== idx));
  };

  const updateSection = (idx, field, value) => {
    const updated = [...sections];
    updated[idx] = { ...updated[idx], [field]: value };
    setSections(updated);
  };

  const saveTemplate = async () => {
    if (!name.trim()) { toast.error('Template name is required'); return; }
    setSaving(true);
    try {
      if (editingId) {
        await axios.put(`${API}/custom-templates/${editingId}`, { name, sections }, { withCredentials: true });
        toast.success('Template updated');
      } else {
        const { data } = await axios.post(`${API}/custom-templates`, { name, sections }, { withCredentials: true });
        setEditingId(data.id);
        toast.success('Template saved');
      }
      fetchTemplates();
    } catch { toast.error('Failed to save template'); }
    finally { setSaving(false); }
  };

  const loadTemplate = (tpl) => {
    setEditingId(tpl.id);
    setName(tpl.name);
    setSections(tpl.sections || []);
    setShowPreview(false);
  };

  const deleteTemplate = async (id) => {
    try {
      await axios.delete(`${API}/custom-templates/${id}`, { withCredentials: true });
      setSavedTemplates(prev => prev.filter(t => t.id !== id));
      if (editingId === id) { newTemplate(); }
      toast.success('Template deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const newTemplate = () => {
    setEditingId(null);
    setName('My Custom Resume');
    setSections(DEFAULT_SECTIONS);
    setShowPreview(false);
  };

  const getFullText = () => sections.map(s => `${s.title.toUpperCase()}\n${s.content}`).join('\n\n');

  const copyTemplate = () => {
    navigator.clipboard.writeText(getFullText());
    toast.success('Copied to clipboard');
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="template-builder-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-2">Builder</p>
          <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="builder-title">
            Custom Template Builder
          </h1>
        </div>

        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar: Saved Templates */}
          <div className="lg:col-span-1">
            <div className="border border-zinc-200 bg-white" data-testid="saved-templates-panel">
              <div className="p-4 border-b border-zinc-200 flex items-center justify-between">
                <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">My Templates</p>
                <Button variant="ghost" size="sm" onClick={newTemplate} className="rounded-none h-7 text-xs text-[#002FA7]" data-testid="new-template-btn">
                  <Plus className="w-3 h-3 mr-1" /> New
                </Button>
              </div>
              <ScrollArea className="h-[400px]">
                {loading ? (
                  <div className="p-6 text-center"><Loader2 className="w-4 h-4 animate-spin mx-auto text-zinc-400" /></div>
                ) : savedTemplates.length === 0 ? (
                  <div className="p-6 text-center"><p className="text-xs text-zinc-400">No saved templates yet</p></div>
                ) : (
                  <div className="divide-y divide-zinc-200">
                    {savedTemplates.map(tpl => (
                      <div
                        key={tpl.id}
                        className={`p-3 cursor-pointer hover:bg-zinc-50 transition-colors ${editingId === tpl.id ? 'bg-[#002FA7]/[0.03] border-l-2 border-l-[#002FA7]' : ''}`}
                        data-testid={`saved-template-${tpl.id}`}
                      >
                        <div className="flex items-center justify-between" onClick={() => loadTemplate(tpl)}>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-zinc-950 truncate">{tpl.name}</p>
                            <p className="text-xs text-zinc-400">{tpl.sections?.length || 0} sections</p>
                          </div>
                          <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); deleteTemplate(tpl.id); }} className="rounded-none h-6 w-6 p-0 text-zinc-400 hover:text-rose-600" data-testid={`delete-saved-${tpl.id}`}>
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

          {/* Main Editor */}
          <div className="lg:col-span-3">
            {!showPreview ? (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                {/* Name + Actions */}
                <div className="border border-zinc-200 bg-white p-4 mb-4 flex items-center gap-3">
                  <PenLine className="w-4 h-4 text-[#002FA7] shrink-0" />
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Template name"
                    className="rounded-none border-zinc-300 h-9 flex-1 font-semibold"
                    data-testid="template-name-input"
                  />
                  <Button variant="outline" size="sm" onClick={() => setShowPreview(true)} className="rounded-none border-zinc-300" data-testid="preview-btn">
                    <Eye className="w-4 h-4 mr-1" /> Preview
                  </Button>
                  <Button size="sm" onClick={saveTemplate} disabled={saving} className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480]" data-testid="save-template-btn">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : <Save className="w-4 h-4 mr-1" />}
                    {editingId ? 'Update' : 'Save'}
                  </Button>
                </div>

                {/* Sections */}
                <div className="space-y-3">
                  {sections.map((sec, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.03 }}
                      className="border border-zinc-200 bg-white p-4"
                      data-testid={`section-${idx}`}
                    >
                      <div className="flex items-center gap-2 mb-3">
                        <GripVertical className="w-4 h-4 text-zinc-300 shrink-0" />
                        <Input
                          value={sec.title}
                          onChange={(e) => updateSection(idx, 'title', e.target.value)}
                          placeholder="Section title"
                          className="rounded-none border-zinc-300 h-8 text-sm font-semibold flex-1"
                          data-testid={`section-title-${idx}`}
                        />
                        <Button variant="ghost" size="sm" onClick={() => removeSection(idx)} className="rounded-none h-7 w-7 p-0 text-zinc-400 hover:text-rose-600" data-testid={`remove-section-${idx}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <Textarea
                        value={sec.content}
                        onChange={(e) => updateSection(idx, 'content', e.target.value)}
                        placeholder={`Enter content for ${sec.title}...`}
                        className="rounded-none border-zinc-300 min-h-[100px] text-sm font-mono resize-y"
                        data-testid={`section-content-${idx}`}
                      />
                    </motion.div>
                  ))}
                </div>

                <Button variant="outline" onClick={addSection} className="rounded-none border-zinc-300 border-dashed w-full mt-3 text-zinc-500 hover:text-zinc-950 hover:border-zinc-400" data-testid="add-section-btn">
                  <Plus className="w-4 h-4 mr-2" /> Add Section
                </Button>
              </motion.div>
            ) : (
              <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} data-testid="template-preview-panel">
                <div className="border border-zinc-200 bg-white">
                  <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
                    <div className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#002FA7]" />
                      <h2 className="text-lg font-semibold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }}>{name}</h2>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={copyTemplate} className="rounded-none border-zinc-300" data-testid="copy-preview-btn">
                        <Copy className="w-4 h-4 mr-1" /> Copy
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => setShowPreview(false)} className="rounded-none border-zinc-300" data-testid="edit-btn">
                        <ArrowLeft className="w-4 h-4 mr-1" /> Edit
                      </Button>
                    </div>
                  </div>
                  <ScrollArea className="h-[600px]">
                    <div className="p-6">
                      {sections.map((sec, idx) => (
                        <div key={idx} className="mb-6">
                          <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-[#002FA7] font-bold mb-2 pb-1 border-b border-zinc-200">
                            {sec.title}
                          </h3>
                          <pre className="text-sm text-zinc-700 whitespace-pre-wrap font-mono leading-relaxed">{sec.content || '(empty)'}</pre>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
