import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { User, Lock, Loader2, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function ProfilePage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [savingName, setSavingName] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changingPassword, setChangingPassword] = useState(false);
  const [nameSuccess, setNameSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');

  const handleNameUpdate = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSavingName(true);
    setNameSuccess(false);
    try {
      await axios.put(`${API}/auth/profile`, { name: name.trim() }, { withCredentials: true });
      setNameSuccess(true);
      toast.success('Name updated successfully');
      setTimeout(() => setNameSuccess(false), 3000);
    } catch {
      toast.error('Failed to update name');
    } finally {
      setSavingName(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');
    if (newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match');
      return;
    }
    setChangingPassword(true);
    try {
      await axios.post(`${API}/auth/change-password`, {
        current_password: currentPassword,
        new_password: newPassword,
      }, { withCredentials: true });
      toast.success('Password changed successfully');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      const detail = err.response?.data?.detail;
      setPasswordError(typeof detail === 'string' ? detail : 'Failed to change password');
    } finally {
      setChangingPassword(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA]" data-testid="profile-page">
      <div className="max-w-2xl mx-auto px-6 py-12">
        <div className="mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-zinc-500 mb-2">Settings</p>
          <h1 className="text-2xl sm:text-3xl tracking-tight font-bold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }} data-testid="profile-title">
            Profile
          </h1>
        </div>

        {/* Profile Info */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="border border-zinc-200 bg-white p-6 mb-6"
          data-testid="profile-info-card"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-[#002FA7]/5 flex items-center justify-center">
              <User className="w-5 h-5 text-[#002FA7]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }}>Personal Information</h2>
              <p className="text-xs text-zinc-500">Update your display name</p>
            </div>
          </div>

          <form onSubmit={handleNameUpdate} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Email</Label>
              <Input
                id="email"
                type="email"
                value={user?.email || ''}
                disabled
                className="rounded-none border-zinc-300 h-10 bg-zinc-50 text-zinc-500"
                data-testid="profile-email-input"
              />
              <p className="text-xs text-zinc-400">Email cannot be changed</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Display Name</Label>
              <Input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] h-10"
                data-testid="profile-name-input"
              />
            </div>

            <Button
              type="submit"
              disabled={savingName || !name.trim()}
              className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480] font-semibold"
              data-testid="save-name-button"
            >
              {savingName ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : nameSuccess ? (
                <CheckCircle2 className="w-4 h-4 mr-2 text-emerald-300" />
              ) : null}
              {nameSuccess ? 'Saved' : 'Save Changes'}
            </Button>
          </form>
        </motion.div>

        {/* Change Password */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="border border-zinc-200 bg-white p-6"
          data-testid="change-password-card"
        >
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-[#002FA7]/5 flex items-center justify-center">
              <Lock className="w-5 h-5 text-[#002FA7]" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-zinc-950" style={{ fontFamily: 'Manrope, sans-serif' }}>Change Password</h2>
              <p className="text-xs text-zinc-500">Update your account password</p>
            </div>
          </div>

          <form onSubmit={handlePasswordChange} className="space-y-4">
            {passwordError && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm px-3 py-2" data-testid="password-change-error">
                {passwordError}
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="currentPassword" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Current Password</Label>
              <Input
                id="currentPassword"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
                className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] h-10"
                data-testid="current-password-input"
              />
            </div>

            <Separator className="my-2" />

            <div className="space-y-1.5">
              <Label htmlFor="newPasswordField" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">New Password</Label>
              <Input
                id="newPasswordField"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min 6 characters"
                required
                className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] h-10"
                data-testid="new-password-input"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="confirmPasswordField" className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500">Confirm New Password</Label>
              <Input
                id="confirmPasswordField"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                required
                className="rounded-none border-zinc-300 focus:ring-2 focus:ring-[#002FA7] focus:border-[#002FA7] h-10"
                data-testid="confirm-new-password-input"
              />
            </div>

            <Button
              type="submit"
              disabled={changingPassword}
              className="rounded-none bg-zinc-950 text-white hover:bg-zinc-800 font-semibold"
              data-testid="change-password-button"
            >
              {changingPassword ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Change Password
            </Button>
          </form>
        </motion.div>

        {/* Account Info */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="border border-zinc-200 bg-white p-6 mt-6"
          data-testid="account-info-card"
        >
          <p className="text-xs font-mono uppercase tracking-[0.15em] text-zinc-500 mb-3">Account Details</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-zinc-400">Role</p>
              <p className="text-sm font-medium text-zinc-950 font-mono uppercase">{user?.role || 'user'}</p>
            </div>
            <div>
              <p className="text-xs text-zinc-400">User ID</p>
              <p className="text-sm font-mono text-zinc-500 truncate">{user?.id || user?._id || '-'}</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
