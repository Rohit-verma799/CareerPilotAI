import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { FileText, LayoutDashboard, Upload, LogOut, User, ChevronDown, Settings, BookOpen, Briefcase, Kanban, GraduationCap } from 'lucide-react';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();

  const navLinks = [
    { to: '/upload', label: 'Analyze', icon: Upload },
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/templates', label: 'Templates', icon: BookOpen },
    { to: '/practice', label: 'Practice Hub', icon: GraduationCap },
    { to: '/jobs', label: 'Jobs', icon: Briefcase },
    { to: '/tracker', label: 'Tracker', icon: Kanban },
  ];

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 border-b border-zinc-200 bg-white/80 backdrop-blur-md" data-testid="navbar">
      <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 group" data-testid="navbar-logo">
          <div className="w-7 h-7 bg-[#002FA7] flex items-center justify-center">
            <FileText className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-zinc-950 tracking-tight text-lg" style={{ fontFamily: 'Manrope, sans-serif' }}>
            CareerPilot AI
          </span>
        </Link>

        <div className="flex items-center gap-1">
          {user && navLinks.map((link) => (
            <Link key={link.to} to={link.to} data-testid={`nav-link-${link.label.toLowerCase().replace(/\s+/g, '-')}`}>
              <Button
                variant={isActive(link.to) ? "default" : "ghost"}
                size="sm"
                className={`rounded-none text-sm font-medium ${isActive(link.to)
                  ? 'bg-[#002FA7] text-white hover:bg-[#002480]'
                  : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
                  }`}
              >
                <link.icon className="w-4 h-4 mr-1.5" />
                {link.label}
              </Button>
            </Link>
          ))}

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="rounded-none ml-2 text-zinc-600 hover:text-zinc-950" data-testid="user-menu-trigger">
                  <User className="w-4 h-4 mr-1" />
                  <span className="max-w-[100px] truncate text-sm">{user.name || user.email}</span>
                  <ChevronDown className="w-3 h-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="rounded-none w-48">
                <div className="px-2 py-1.5">
                  <p className="text-sm font-medium text-zinc-950">{user.name}</p>
                  <p className="text-xs text-zinc-500 truncate">{user.email}</p>
                </div>
                <DropdownMenuSeparator />
                <Link to="/profile">
                  <DropdownMenuItem className="rounded-none cursor-pointer" data-testid="profile-menu-link">
                    <Settings className="w-4 h-4 mr-2" />
                    Profile Settings
                  </DropdownMenuItem>
                </Link>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="rounded-none cursor-pointer text-rose-600 focus:text-rose-600" data-testid="logout-button">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login">
                <Button variant="ghost" size="sm" className="rounded-none text-zinc-600 hover:text-zinc-950" data-testid="nav-login-button">
                  Sign In
                </Button>
              </Link>
              <Link to="/register">
                <Button size="sm" className="rounded-none bg-[#002FA7] text-white hover:bg-[#002480]" data-testid="nav-register-button">
                  Get Started
                </Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
