import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useTheme } from '../context/ThemeContext';
import { 
  User, 
  Settings, 
  Info, 
  Moon, 
  Sun, 
  RotateCcw, 
  Lock,
  ShieldCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
  const { 
    user, 
    handleUpdateProfile, 
    settings, 
    handleUpdateSettings, 
    resetScanState 
  } = useApp();

  const { theme, toggleTheme } = useTheme();

  // Profile Form States
  const [name, setName] = useState(user?.name || '');
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);

  // Profile update handler
  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }
    try {
      setIsUpdatingProfile(true);
      await handleUpdateProfile(name, user?.avatar);
    } catch (err) {
      toast.error(err.message || 'Failed to update profile.');
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  // Preference change handler
  const toggleSetting = (key) => {
    handleUpdateSettings({ [key]: !settings[key] });
  };

  const handleSliderChange = (e) => {
    handleUpdateSettings({ maxFileLimit: parseInt(e.target.value, 10) });
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in" id="settings-page">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold font-display tracking-tight font-display">System Settings</h1>
        <p className="text-sm text-slate-500 dark:text-dark-textSecondary mt-1">
          Customize UI preferences, profile indicators, and declutter filters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Side Navigation Menu */}
        <div className="md:col-span-1 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-4 h-fit space-y-1">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <User size={16} />
            <span>Profile settings</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-500 dark:text-dark-textSecondary">
            <Settings size={16} />
            <span>Preferences</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-500 dark:text-dark-textSecondary">
            <Info size={16} />
            <span>About</span>
          </div>
        </div>

        {/* Right Side: Options Forms */}
        <div className="md:col-span-2 space-y-6">
          
          {/* User Profile Form Card */}
          <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6">
            <h3 className="text-base font-bold font-display mb-4 flex items-center gap-2">
              <User size={18} className="text-emerald-500" />
              <span>User Profile Details</span>
            </h3>

            <form onSubmit={handleProfileSave} className="space-y-4">
              <div className="flex gap-4 items-center">
                <img 
                  src={user?.avatar} 
                  alt={user?.name} 
                  className="w-12 h-12 rounded-xl object-cover border border-slate-200 dark:border-dark-border"
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary">{user?.name}</h4>
                  <p className="text-xs text-slate-400 dark:text-dark-textSecondary">{user?.email}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-dark-textSecondary font-display">
                  Display Username
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-dark-surfaceHover border border-slate-200 dark:border-dark-border rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-emerald-500 transition-colors font-semibold"
                  id="settings-username-input"
                />
              </div>

              <button
                type="submit"
                disabled={isUpdatingProfile}
                className="px-4.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-emerald-500/10"
                id="btn-settings-save"
              >
                {isUpdatingProfile ? 'Saving Details...' : 'Save Profile Name'}
              </button>
            </form>
          </div>

          {/* Preferences Settings Card */}
          <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6 space-y-6">
            <h3 className="text-base font-bold font-display flex items-center gap-2">
              <Settings size={18} className="text-emerald-500" />
              <span>Diagnostic System Filters</span>
            </h3>

            <div className="space-y-4">
              {/* Theme Toggle option */}
              <div className="flex justify-between items-center py-1">
                <div>
                  <h4 className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary">Visual Layout theme</h4>
                  <p className="text-xs text-slate-400 mt-0.5">Toggle between dark obsidian and slate light themes.</p>
                </div>
                <button
                  onClick={toggleTheme}
                  className="px-4 py-2 border border-slate-200 dark:border-dark-border rounded-xl text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50 dark:hover:bg-dark-surfaceHover transition-colors text-slate-600 dark:text-dark-textSecondary"
                >
                  {theme === 'light' ? <Moon size={14} /> : <Sun size={14} />}
                  <span>{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
                </button>
              </div>

              {/* Toggles settings */}
              {[
                { key: 'autoScan', label: 'Continuous Telemetry Scan', desc: 'Allows indexing directories on startup.' },
                { key: 'excludeSystem', label: 'Exclude Core System Files', desc: 'Prevents indexing dll, sys, and executable registry entries.' },
                { key: 'notifyOnLarge', label: 'Heavyweight storage notifications', desc: 'Dispatches toast alerts when files exceed quotas.' }
              ].map((setting) => (
                <div key={setting.key} className="flex justify-between items-center py-1">
                  <div className="max-w-md">
                    <h4 className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary">{setting.label}</h4>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">{setting.desc}</p>
                  </div>
                  <button
                    onClick={() => toggleSetting(setting.key)}
                    className={`w-10 h-6 rounded-full p-1 transition-all duration-300 ${
                      settings[setting.key] ? 'bg-emerald-500' : 'bg-slate-200 dark:bg-dark-surfaceHover'
                    }`}
                  >
                    <div 
                      className={`w-4 h-4 rounded-full bg-white transition-all duration-300 transform ${
                        settings[setting.key] ? 'translate-x-4' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
              ))}

              {/* Slider for max limit */}
              <div className="space-y-2 py-1">
                <div className="flex justify-between text-sm">
                  <div>
                    <h4 className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary">Heavyweight Warning quota</h4>
                    <p className="text-xs text-slate-400 mt-0.5">Threshold size trigger for large file telemetry alerts.</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-500">
                    {settings.maxFileLimit} MB
                  </span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="1000"
                  step="50"
                  value={settings.maxFileLimit || 100}
                  onChange={handleSliderChange}
                  className="w-full h-1 bg-slate-100 dark:bg-dark-surfaceHover rounded-lg appearance-none cursor-pointer accent-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* About / Software details */}
          <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6 space-y-4">
            <h3 className="text-base font-bold font-display flex items-center gap-2">
              <Info size={18} className="text-emerald-500" />
              <span>Platform Administration</span>
            </h3>

            <div className="text-xs space-y-2 leading-relaxed text-slate-500 dark:text-dark-textSecondary">
              <div className="flex justify-between border-b border-slate-50 dark:border-dark-border/40 pb-1.5">
                <span>Version Code:</span>
                <span className="font-bold text-slate-800 dark:text-dark-textPrimary">1.0.4 (Hackathon build)</span>
              </div>
              <div className="flex justify-between border-b border-slate-50 dark:border-dark-border/40 pb-1.5">
                <span>Vite-Tooling:</span>
                <span className="font-bold text-slate-800 dark:text-dark-textPrimary">v8.1.5 Client Bundle</span>
              </div>
              <div className="flex justify-between pb-1">
                <span>Reset Application Cache:</span>
                <button
                  onClick={resetScanState}
                  className="text-xs font-bold text-red-500 hover:text-red-600 transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw size={13} />
                  <span>Restore Demo Files</span>
                </button>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
