import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [resetToken, setResetToken] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await axios.post(`${API}/auth/forgot-password`, { email });
      setSent(true);
      if (data.reset_token) {
        setResetToken(data.reset_token);
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex" data-testid="forgot-password-page">
      <div className="hidden lg:flex lg:w-1/2 bg-zinc-950 items-center justify-center relative overflow-hidden">
        <div className="text-white p-16 relative z-10">
          <div className="w-12 h-12 bg-white/10 flex items-center justify-center mb-8">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Reset your<br />password securely.
          </h2>
          <p className="text-white/50 text-sm max-w-sm">
            Enter your email and we'll generate a reset link for you.
          </p>
        </div>
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          {!sent ? (
            <>
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-zinc-950 tracking-tight mb-1" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="forgot-password-title">
                  Forgot password
                </h1>
                <p className="text-sm text-zinc-500">
                  Enter your email to receive a reset link.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" data-testid="forgot-password-form">
                {error && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-3 py-2" data-testid="forgot-password-error">
                    {error}
                  </div>
                )}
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
                    data-testid="forgot-email-input"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-none bg-[#002FA7] text-white hover:bg-[#002480] h-10 font-semibold"
                  data-testid="forgot-submit-button"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Reset Link'}
                </Button>
              </form>
            </>
          ) : (
            <div data-testid="forgot-password-success">
              <div className="w-12 h-12 bg-emerald-50 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-950 tracking-tight mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Check your email
              </h2>
              <p className="text-sm text-zinc-500 mb-6">
                If an account with that email exists, a reset link has been generated.
              </p>
              {resetToken && (
                <div className="bg-zinc-50 border border-zinc-200 p-4 mb-6" data-testid="reset-token-display">
                  <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-2">Reset Link (Dev Mode)</p>
                  <Link
                    to={`/reset-password/${resetToken}`}
                    className="text-sm text-[#002FA7] font-mono break-all hover:underline"
                    data-testid="reset-link"
                  >
                    /reset-password/{resetToken}
                  </Link>
                </div>
              )}
            </div>
          )}

          <div className="mt-6">
            <Link to="/login" className="text-sm text-zinc-500 hover:text-zinc-950 flex items-center gap-1" data-testid="back-to-login">
              <ArrowLeft className="w-3 h-3" />
              Back to sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
