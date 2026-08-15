import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  FileText, Search, Copy, ArrowRight, BookOpen, Briefcase, Palette,
  GraduationCap, TrendingUp, Loader2, User, Plus, PenTool, Trash2
} from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const categoryIcons = {
  General: Briefcase,
  Technology: FileText,
  Creative: Palette,
  Academic: GraduationCap,
  Marketing: TrendingUp,
  Custom: PenTool,
};

export default function TemplatesPage() {
  const [templates, setTemplates] = useState([]);
  const [customTemplates, setCustomTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTemplate, setSelectedTemplate] = useState(null);
  const [loadingTemplate, setLoadingTemplate] = useState(false);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      const [{ data: systemTpls }, { data: userCustomTpls }] = await Promise.all([
        axios.get(`${API}/templates`, { withCredentials: true }),
        axios.get(`${API}/custom-templates`, { withCredentials: true }).catch(() => ({ data: [] })),
      ]);
      setTemplates(systemTpls || []);
      setCustomTemplates(userCustomTpls || []);
    } catch {
      toast.error('Failed to load templates');
    } finally {
      setLoading(false);
    }
  };

  const viewTemplate = async (id, isCustom = false) => {
    setLoadingTemplate(true);
    try {
      if (isCustom) {
        const tpl = customTemplates.find((t) => t.id === id);
        if (tpl) {
          const formattedContent = (tpl.sections || [])
            .map((s) => `${s.title.toUpperCase()}\n${s.content}`)
            .join('\n\n');
          setSelectedTemplate({
            ...tpl,
            content: formattedContent,
            category: 'Custom',
            isCustom: true,
          });
        }
      } else {
        const { data } = await axios.get(`${API}/templates/${id}`, { withCredentials: true });
        setSelectedTemplate(data);
      }
    } catch {
      toast.error('Failed to load template');
    } finally {
      setLoadingTemplate(false);
    }
  };

  const deleteCustomTpl = async (id, e) => {
    e.stopPropagation();
    try {
      await axios.delete(`${API}/custom-templates/${id}`, { withCredentials: true });
      setCustomTemplates((prev) => prev.filter((t) => t.id !== id));
      if (selectedTemplate?.id === id) setSelectedTemplate(null);
      toast.success('Custom template deleted');
    } catch {
      toast.error('Failed to delete template');
    }
  };

  const copyTemplate = () => {
    if (!selectedTemplate) return;
    navigator.clipboard.writeText(selectedTemplate.content);
    toast.success('Template copied to clipboard');
  };

  const categories = ['All', 'Custom', ...new Set(templates.map((t) => t.category))];

  const allCombined = [
    ...customTemplates.map((c) => ({
      id: c.id,
      name: c.name,
      category: 'Custom',
      description: `Custom layout with ${c.sections?.length || 0} sections.`,
      tags: ['custom', 'my-template'],
      isCustom: true,
      content: (c.sections || []).map((s) => `${s.title.toUpperCase()}\n${s.content}`).join('\n\n'),
    })),
    ...templates,
  ];

  const filtered = allCombined.filter((t) => {
    const matchesSearch =
      !search ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description?.toLowerCase().includes(search.toLowerCase()) ||
      t.tags?.some((tag) => tag.toLowerCase().includes(search.toLowerCase()));
    const matchesCategory = selectedCategory === 'All' || t.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center" data-testid="templates-loading">
        <Loader2 className="w-6 h-6 animate-spin text-[#002FA7]" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="templates-page">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header with Custom Builder Button */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-2">Library</p>
            <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="templates-title">
              Resume Templates
            </h1>
            <p className="text-sm text-zinc-500 mt-1">Professional system templates & your custom saved layouts.</p>
          </div>

          <Link to="/template-builder">
            <Button className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] font-semibold h-10" data-testid="open-builder-button">
              <Plus className="w-4 h-4 mr-2" /> Custom Template Builder
            </Button>
          </Link>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left: Template List */}
          <div className="lg:col-span-1">
            {/* Search */}
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search templates..."
                className="rounded-none border-zinc-300 pl-9 h-10 focus:ring-2 focus:ring-[#002FA7]"
                data-testid="template-search"
              />
            </div>

            {/* Categories */}
            <div className="flex flex-wrap gap-1.5 mb-4">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-none text-xs font-mono ${
                    selectedCategory === cat
                      ? 'bg-[#002FA7] text-white hover:bg-[#002480]'
                      : 'border-zinc-300 hover:bg-zinc-100'
                  }`}
                  data-testid={`category-${cat.toLowerCase()}`}
                >
                  {cat}
                </Button>
              ))}
            </div>

            {/* Template Cards */}
            <div className="space-y-2">
              {filtered.map((t, i) => {
                const Icon = categoryIcons[t.category] || User;
                return (
                  <motion.button
                    key={t.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.03 }}
                    onClick={() => viewTemplate(t.id, t.isCustom)}
                    className={`w-full text-left border p-4 transition-colors relative group ${
                      selectedTemplate?.id === t.id
                        ? 'border-[#002FA7] bg-[#002FA7]/[0.02]'
                        : 'border-zinc-200 bg-white hover:border-zinc-300'
                    }`}
                    data-testid={`template-card-${t.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-[#002FA7]/5 flex items-center justify-center shrink-0 mt-0.5">
                        <Icon className="w-4 h-4 text-[#002FA7]" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold text-zinc-950 truncate" style={{ fontFamily: 'Manrope, sans-serif' }}>
                            {t.name}
                          </p>
                          {t.isCustom && (
                            <button
                              onClick={(e) => deleteCustomTpl(t.id, e)}
                              className="text-zinc-400 hover:text-rose-600 p-1"
                              title="Delete Custom Template"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        <p className="text-xs text-zinc-500 mt-0.5 line-clamp-2">{t.description}</p>
                        <div className="flex flex-wrap gap-1 mt-2">
                          {t.tags?.slice(0, 3).map((tag) => (
                            <Badge key={tag} className="rounded-none bg-zinc-100 text-zinc-600 border-0 text-[10px] font-mono px-1.5 py-0">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.button>
                );
              })}
              {filtered.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-sm text-zinc-400">No templates match your search</p>
                </div>
              )}
            </div>
          </div>

          {/* Right: Template Preview */}
          <div className="lg:col-span-2">
            {selectedTemplate ? (
              <motion.div
                key={selectedTemplate.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="border border-zinc-200 bg-white"
                data-testid="template-preview"
              >
                {/* Preview Header */}
                <div className="flex items-center justify-between border-b border-zinc-200 px-6 py-4">
                  <div>
                    <h2 className="text-lg font-semibold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }}>
                      {selectedTemplate.name}
                    </h2>
                    <p className="text-xs text-zinc-500">{selectedTemplate.category} Template</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyTemplate}
                      className="rounded-none border-zinc-300"
                      data-testid="copy-template-button"
                    >
                      <Copy className="w-4 h-4 mr-1" />
                      Copy
                    </Button>
                    <Link to="/upload">
                      <Button size="sm" className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480]" data-testid="use-template-button">
                        Use Template
                        <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </Link>
                  </div>
                </div>

                {/* Preview Content */}
                <ScrollArea className="h-[600px]">
                  <pre className="text-sm text-zinc-700 whitespace-pre-wrap font-mono p-6 leading-relaxed" data-testid="template-content">
                    {selectedTemplate.content}
                  </pre>
                </ScrollArea>
              </motion.div>
            ) : (
              <div className="border border-zinc-200 bg-white p-16 text-center h-full flex items-center justify-center" data-testid="template-empty-state">
                <div>
                  <BookOpen className="w-12 h-12 text-zinc-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-zinc-950 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                    Select a template
                  </h3>
                  <p className="text-sm text-zinc-500 max-w-sm mx-auto">
                    Choose a template from the list to preview it. Copy the content or customize it for your job application.
                  </p>
                </div>
              </div>
            )}

            {loadingTemplate && (
              <div className="border border-zinc-200 bg-white p-16 text-center">
                <Loader2 className="w-6 h-6 animate-spin text-[#002FA7] mx-auto" />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
