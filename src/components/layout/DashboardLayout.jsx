import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { useTheme } from '../../context/ThemeContext';
import { 
  Grid, 
  Cpu, 
  Folder, 
  Copy, 
  Sparkles, 
  Settings, 
  Search, 
  Bell, 
  Sun, 
  Moon, 
  Menu, 
  X, 
  LogOut, 
  User,
  Shield,
  Trash2
} from 'lucide-react';

export default function DashboardLayout({ children }) {
  const { 
    user, 
    handleLogout, 
    reviewBin, 
    files, 
    formatBytes 
  } = useApp();
  const { theme, toggleTheme } = useTheme();
  
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const navigate = useNavigate();

  const menuItems = [
    { path: '/dashboard', label: 'Overview', icon: Grid },
    { path: '/dashboard/scan', label: 'Start Scan', icon: Cpu },
    { path: '/dashboard/explorer', label: 'Smart Explorer', icon: Folder },
    { path: '/dashboard/duplicates', label: 'Deduplicator', icon: Copy },
    { path: '/dashboard/cleanup', label: 'AI Recommendations', icon: Sparkles },
    { path: '/dashboard/settings', label: 'Settings', icon: Settings },
  ];

  // Calculate size of items inside the staging bin
  const stagedFiles = files.filter(f => reviewBin.includes(f.id));
  const stagedSize = stagedFiles.reduce((sum, f) => sum + f.size, 0);

  const notifications = [
    { id: 1, text: 'Scan diagnostic completed successfully', time: '10 min ago' },
    { id: 2, text: '3 redundant duplicates identified in Downloads', time: '1 hr ago' },
    { id: 3, text: 'Profile preferences updated', time: 'Yesterday' }
  ];

  // Close overlays on document click
  useEffect(() => {
    const handleClose = () => {
      setProfileDropdownOpen(false);
      setNotificationsOpen(false);
    };
    window.addEventListener('click', handleClose);
    return () => window.removeEventListener('click', handleClose);
  }, []);

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-dark-bg text-slate-800 dark:text-dark-textPrimary transition-colors duration-200">
      
      {/* 1. Sidebar Navigation (Desktop) */}
      <aside className="w-64 fixed inset-y-0 left-0 bg-white dark:bg-dark-surface border-r border-slate-200 dark:border-dark-border z-30 hidden md:flex flex-col justify-between">
        <div>
          {/* Logo Brand Header */}
          <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 dark:border-dark-border">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-blue-500 flex items-center justify-center shadow-md shadow-emerald-500/20">
              <span className="text-white font-bold text-lg font-display">D</span>
            </div>
            <span className="text-lg font-bold tracking-tight font-display bg-gradient-to-r from-emerald-600 to-blue-600 dark:from-emerald-400 dark:to-blue-400 bg-clip-text text-transparent">
              Declutter.AI
            </span>
          </div>

          {/* Navigation Menu Links */}
          <nav className="p-4 space-y-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/dashboard'}
                  className={({ isActive }) => 
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                      isActive 
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 dark:border-emerald-500/10' 
                        : 'text-slate-500 hover:text-slate-900 dark:text-dark-textSecondary dark:hover:text-dark-textPrimary hover:bg-slate-100/50 dark:hover:bg-dark-surfaceHover border border-transparent'
                    }`
                  }
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer & Trust indicator */}
        <div className="p-4 space-y-4 border-t border-slate-100 dark:border-dark-border">
          {/* Active Staged cleanup card */}
          {reviewBin.length > 0 && (
            <div className="p-4 bg-red-500/5 dark:bg-red-500/10 border border-red-500/20 rounded-2xl flex flex-col gap-3">
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <Trash2 size={16} />
                <span className="text-xs font-bold uppercase tracking-wider font-display">
                  Staging Bin
                </span>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary">
                  {reviewBin.length} items staged
                </p>
                <p className="text-xs text-slate-400 dark:text-dark-textSecondary">
                  Reclaiming {formatBytes(stagedSize)}
                </p>
              </div>
              <button 
                onClick={() => navigate('/dashboard/cleanup')}
                className="w-full py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-red-500/10"
              >
                Review Items
              </button>
            </div>
          )}

          <div className="flex items-start gap-2.5 text-[11px] text-slate-400 dark:text-dark-textSecondary leading-relaxed">
            <Shield size={16} className="text-emerald-500 flex-shrink-0 mt-0.5" />
            <span>Local sandbox isolated. No actual database files are affected.</span>
          </div>
        </div>
      </aside>

      {/* 2. Main content area containing Header and Routes */}
      <div className="flex-1 flex flex-col md:pl-64">
        
        {/* Navigation Header */}
        <header className="h-16 sticky top-0 bg-white/70 dark:bg-dark-surface/75 backdrop-blur-md border-b border-slate-200 dark:border-dark-border z-20 flex items-center justify-between px-6 transition-colors duration-200">
          
          {/* Mobile drawer trigger */}
          <button 
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 md:hidden hover:bg-slate-100 dark:hover:bg-dark-surfaceHover rounded-xl text-slate-500 dark:text-dark-textSecondary border border-slate-200 dark:border-dark-border"
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>

          {/* Search bar scaffold */}
          <div className="relative max-w-md w-full hidden sm:block">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-textSecondary" />
            <input 
              type="text" 
              placeholder="Search directories & files... (⌘K)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-100/50 dark:bg-dark-surfaceHover/50 border border-slate-200 dark:border-dark-border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500 dark:focus:border-emerald-500 transition-colors"
            />
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-3">
            
            {/* Theme switcher */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-surfaceHover transition-colors border border-slate-200 dark:border-dark-border text-slate-500 dark:text-dark-textSecondary"
              aria-label="Toggle Light/Dark Theme"
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Notifications Center */}
            <div className="relative">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setNotificationsOpen(!notificationsOpen);
                  setProfileDropdownOpen(false);
                }}
                className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-surfaceHover transition-colors border border-slate-200 dark:border-dark-border text-slate-500 dark:text-dark-textSecondary relative"
                aria-label="Notifications"
              >
                <Bell size={18} />
                <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-red-500" />
              </button>

              {notificationsOpen && (
                <div 
                  className="absolute right-0 top-12 w-80 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-xl p-4 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="flex justify-between items-center mb-3">
                    <h4 className="text-sm font-bold font-display">Notifications</h4>
                    <span className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">
                      Live
                    </span>
                  </div>
                  <div className="space-y-3">
                    {notifications.map((n) => (
                      <div key={n.id} className="pb-2 border-b border-slate-100 dark:border-dark-border last:border-b-0 last:pb-0">
                        <p className="text-xs font-semibold text-slate-700 dark:text-dark-textPrimary">{n.text}</p>
                        <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 block">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar & Dropdown */}
            {user && (
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setProfileDropdownOpen(!profileDropdownOpen);
                    setNotificationsOpen(false);
                  }}
                  className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-dark-surfaceHover transition-colors border border-slate-200 dark:border-dark-border"
                  aria-label="Profile actions"
                >
                  <img 
                    src={user.avatar} 
                    alt={user.name} 
                    className="w-7 h-7 rounded-lg object-cover"
                  />
                  <span className="text-xs font-bold font-display max-w-[80px] truncate hidden sm:block">
                    {user.name.split(' ')[0]}
                  </span>
                </button>

                {profileDropdownOpen && (
                  <div 
                    className="absolute right-0 top-12 w-56 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl shadow-xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100 dark:border-dark-border">
                      <p className="text-xs font-semibold text-slate-400 dark:text-dark-textSecondary">Signed in as</p>
                      <p className="text-sm font-bold font-display text-slate-800 dark:text-dark-textPrimary truncate">{user.name}</p>
                      <p className="text-[11px] text-slate-400 dark:text-dark-textSecondary truncate">{user.email}</p>
                    </div>

                    <button
                      onClick={() => { navigate('/dashboard/settings'); setProfileDropdownOpen(false); }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold hover:bg-slate-100 dark:hover:bg-dark-surfaceHover flex items-center gap-2 transition-colors text-slate-700 dark:text-dark-textSecondary dark:hover:text-dark-textPrimary"
                    >
                      <User size={14} />
                      <span>Edit Profile</span>
                    </button>
                    
                    <button
                      onClick={() => { navigate('/dashboard/settings'); setProfileDropdownOpen(false); }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold hover:bg-slate-100 dark:hover:bg-dark-surfaceHover flex items-center gap-2 transition-colors text-slate-700 dark:text-dark-textSecondary dark:hover:text-dark-textPrimary"
                    >
                      <Settings size={14} />
                      <span>App Settings</span>
                    </button>

                    <hr className="my-1 border-slate-100 dark:border-dark-border" />

                    <button
                      onClick={() => { handleLogout(); setProfileDropdownOpen(false); }}
                      className="w-full px-4 py-2 text-left text-xs font-semibold hover:bg-red-500/10 text-red-500 flex items-center gap-2 transition-colors"
                    >
                      <LogOut size={14} />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            )}

          </div>
        </header>

        {/* Dynamic Route Body Content */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>
      </div>

      {/* 3. Sidebar drawer (Mobile backdrop and sliding sheet) */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/60 backdrop-blur-sm z-50 md:hidden flex">
          <div className="w-64 bg-white dark:bg-dark-surface h-full p-4 flex flex-col justify-between shadow-2xl animate-in slide-in-from-left duration-300">
            <div>
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-emerald-500 to-blue-500 flex items-center justify-center">
                    <span className="text-white font-bold text-lg font-display">D</span>
                  </div>
                  <span className="text-lg font-bold font-display text-slate-800 dark:text-dark-textPrimary">Declutter.AI</span>
                </div>
                <button 
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 hover:bg-slate-100 dark:hover:bg-dark-surfaceHover rounded-lg text-slate-500 dark:text-dark-textSecondary"
                  aria-label="Close menu"
                >
                  <X size={20} />
                </button>
              </div>

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.path === '/dashboard'}
                      onClick={() => setMobileMenuOpen(false)}
                      className={({ isActive }) => 
                        `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 ${
                          isActive 
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20' 
                            : 'text-slate-500 dark:text-dark-textSecondary hover:bg-slate-100 dark:hover:bg-dark-surfaceHover'
                        }`
                      }
                    >
                      <Icon size={18} />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-2.5 text-[11px] text-slate-400 dark:text-dark-textSecondary leading-relaxed">
                <Shield size={16} className="text-emerald-500 flex-shrink-0" />
                <span>Local sandbox isolated. No actual database files are affected.</span>
              </div>
              <button
                onClick={() => { handleLogout(); setMobileMenuOpen(false); }}
                className="w-full py-2 bg-red-500/10 text-red-500 rounded-xl text-xs font-bold flex items-center justify-center gap-2 hover:bg-red-500/20 transition-all"
              >
                <LogOut size={14} />
                <span>Log Out</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
