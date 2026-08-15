import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, Loader2 } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';

export default function RegisterPage() {
  const { register, googleLogin } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    const result = await register(name, email, password);
    setLoading(false);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    if (credentialResponse.credential) {
      setLoading(true);
      setError('');
      const result = await googleLogin(credentialResponse.credential);
      setLoading(false);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Google login failed');
      }
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex" data-testid="register-page">
      {/* Left panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-zinc-950 items-center justify-center relative overflow-hidden">
        <div className="text-white p-16 relative z-10">
          <div className="w-12 h-12 bg-white/10 flex items-center justify-center mb-8">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Land more interviews<br />with smarter resumes.
          </h2>
          <p className="text-white/50 text-sm max-w-sm">
            AI-powered resume analysis that helps you understand exactly what recruiters and ATS systems look for.
          </p>
        </div>
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      {/* Right panel */}
      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-zinc-950 tracking-tight mb-1" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="register-title">
              Create account
            </h1>
            <p className="text-sm text-zinc-500">
              Start analyzing your resumes with AI.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4" data-testid="register-form">
            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-3 py-2" data-testid="register-error">
                {error}
              </div>
            )}

            {/* Custom Google OAuth Sign Up */}
            <div className="flex justify-center w-full" data-testid="google-register-button">
              <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError('Google sign up failed')}
                theme="outline"
                size="large"
                width="340px"
              />
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-zinc-200" /></div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-[#FAFAFA] px-2 text-zinc-400 font-mono uppercase">or</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Full Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Doe"
                required
                className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] h-10"
                data-testid="register-name-input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] h-10"
                data-testid="register-email-input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                required
                className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] h-10"
                data-testid="register-password-input"
              />
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full rounded-none bg-[#002FA7] text-white hover:bg-[#002480] h-10 font-semibold"
              data-testid="register-submit-button"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Create Account'}
            </Button>
          </form>
          <p className="text-sm text-zinc-500 mt-6 text-center">
            Already have an account?{' '}
            <Link to="/login" className="text-[#002FA7] font-medium hover:underline" data-testid="login-link">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
