import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FileText, Loader2, CheckCircle2 } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ResetPasswordPage() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await axios.post(`${API}/auth/reset-password`, { token, new_password: newPassword });
      setSuccess(true);
    } catch (err) {
      const detail = err.response?.data?.detail;
      setError(typeof detail === 'string' ? detail : 'Reset failed. Token may be expired.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] flex" data-testid="reset-password-page">
      <div className="hidden lg:flex lg:w-1/2 bg-[#002FA7] items-center justify-center relative overflow-hidden">
        <div className="text-white p-16 relative z-10">
          <div className="w-12 h-12 bg-white/10 flex items-center justify-center mb-8">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-bold mb-4" style={{ fontFamily: 'Manrope, sans-serif' }}>
            Set your new<br />password.
          </h2>
          <p className="text-white/60 text-sm max-w-sm">
            Choose a strong password to keep your account secure.
          </p>
        </div>
        <div className="absolute inset-0 opacity-5" style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '40px 40px'
        }} />
      </div>

      <div className="flex-1 flex items-center justify-center px-6">
        <div className="w-full max-w-sm">
          {!success ? (
            <>
              <div className="mb-8">
                <h1 className="text-2xl font-bold text-zinc-950 tracking-tight mb-1" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="reset-password-title">
                  Reset password
                </h1>
                <p className="text-sm text-zinc-500">
                  Enter your new password below.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4" data-testid="reset-password-form">
                {error && (
                  <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-3 py-2" data-testid="reset-password-error">
                    {error}
                  </div>
                )}
                <div className="space-y-1.5">
                  <Label htmlFor="newPassword" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 6 characters"
                    required
                    className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] h-10"
                    data-testid="reset-new-password-input"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="confirmPassword" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    required
                    className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] h-10"
                    data-testid="reset-confirm-password-input"
                  />
                </div>
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full rounded-none bg-[#002FA7] text-white hover:bg-[#002480] h-10 font-semibold"
                  data-testid="reset-submit-button"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Reset Password'}
                </Button>
              </form>
            </>
          ) : (
            <div data-testid="reset-password-success">
              <div className="w-12 h-12 bg-emerald-50 flex items-center justify-center mb-4">
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              </div>
              <h2 className="text-2xl font-bold text-zinc-950 tracking-tight mb-2" style={{ fontFamily: 'Manrope, sans-serif' }}>
                Password reset!
              </h2>
              <p className="text-sm text-zinc-500 mb-6">
                Your password has been successfully reset. You can now sign in.
              </p>
              <Link to="/login">
                <Button className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] h-10 font-semibold" data-testid="go-to-login-button">
                  Sign In
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
