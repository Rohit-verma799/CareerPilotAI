import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { ArrowRight, Target, Zap, BarChart3, FileSearch, Briefcase, MessageSquare, Map } from 'lucide-react';
import { motion } from 'framer-motion';

export default function HomePage() {
  const { user } = useAuth();

  const features = [
    {
      icon: Target,
      title: 'Resume & ATS Scoring',
      desc: 'Upload your resume and get instant feedback, gap analysis, and a precise ATS match score.',
    },
    {
      icon: Briefcase,
      title: 'Smart Job Matching',
      desc: 'Discover relevant job listings heavily tailored to your exact proven skills and experience.',
    },
    {
      icon: MessageSquare,
      title: 'Practice Interviews',
      desc: 'Generate custom scenario questions instantly based on any targeted job description.',
    },
    {
      icon: Zap,
      title: 'AI Resume Rewrite',
      desc: 'Instantly polish your documents, draft cover letters, and rewrite bullet points using advanced AI.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="home-page">
      {/* Hero */}
      <section className="max-w-7xl mx-auto px-6 pt-20 pb-24">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-4" data-testid="hero-label">
              AI-Powered Career Assistant
            </p>
            <h1
              className="text-4xl sm:text-5xl lg:text-6xl tracking-tight font-extrabold text-zinc-950 leading-[1.1] mb-6"
              style={{ fontFamily: 'Manrope, sans-serif' }}
              data-testid="hero-title"
            >
              Navigate your <br />
              <span className="text-[#002FA7]">career path</span> with <br />
              AI precision.
            </h1>
            <p className="text-base text-zinc-600 leading-relaxed max-w-md mb-8" data-testid="hero-description">
              Analyze your resume, find perfectly matched jobs, and ace your following rounds with bespoke AI-generated interview questions.
            </p>
            <div className="flex items-center gap-3">
              <Link to={user ? "/upload" : "/register"}>
                <Button
                  size="lg"
                  className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] px-8 h-12 text-base font-semibold"
                  data-testid="get-started-btn"
                >
                  {user ? 'Analyze Resume' : 'Get Started'}
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              {!user && (
                <Link to="/login">
                  <Button
                    variant="outline"
                    size="lg"
                    className="rounded-none border-zinc-300 hover:bg-zinc-100 px-8 h-12 text-base"
                    data-testid="sign-in-btn"
                  >
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="hidden lg:block"
          >
            <div className="relative">
              <img
                src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NDk1ODF8MHwxfHNlYXJjaHwyfHxtaW5pbWFsaXN0JTIwZGFzaGJvYXJkJTIwZGF0YXxlbnwwfHx8fDE3NzU5MTc2MzZ8MA&ixlib=rb-4.1.0&q=85"
                alt="Dashboard analytics"
                className="w-full border border-zinc-200 object-cover aspect-[4/3]"
                data-testid="hero-image"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#FAFAFA] via-transparent to-transparent" />
              {/* Floating score card */}
              <div className="absolute bottom-6 left-6 bg-white border border-zinc-200 p-4 shadow-sm">
                <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-1">ATS Score</p>
                <p className="text-4xl font-mono font-bold text-[#002FA7] tracking-tighter">87</p>
                <div className="w-32 h-1.5 bg-zinc-100 mt-2">
                  <div className="h-full bg-emerald-500 w-[87%]" />
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="border-t border-zinc-200 bg-white" data-testid="features-section">
        <div className="max-w-7xl mx-auto px-6 py-20">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-3">Features</p>
          <h2 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950 mb-12" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Everything you need to land the interview
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-0 border border-zinc-200">
            {features.map((feat, i) => (
              <motion.div
                key={feat.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className={`p-6 ${i < 3 ? 'lg:border-r border-zinc-200' : ''} ${i < 2 ? 'md:border-b lg:border-b-0 border-zinc-200' : ''} ${i === 2 ? 'md:border-b lg:border-b-0 border-zinc-200' : ''}`}
                data-testid={`feature-card-${i}`}
              >
                <div className="w-10 h-10 bg-[#002FA7]/5 flex items-center justify-center mb-4">
                  <feat.icon className="w-5 h-5 text-[#002FA7]" />
                </div>
                <h3 className="text-lg font-semibold text-zinc-950 mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>{feat.title}</h3>
                <p className="text-sm text-zinc-500 leading-relaxed">{feat.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-zinc-200" data-testid="cta-section">
        <div className="max-w-7xl mx-auto px-6 py-20 text-center">
          <h2 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950 mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Ready to accelerate your career?
          </h2>
          <p className="text-base text-zinc-500 mb-8 max-w-md mx-auto">
            Join thousands of professionals who improved their hireability and landed their dream roles with CareerPilot AI.
          </p>
          <Link to={user ? "/upload" : "/register"}>
            <Button
              size="lg"
              className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] px-10 h-12 text-base font-semibold"
              data-testid="cta-button"
            >
              Start Free Analysis
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </div>
      </section>


    </div>
  );
}
