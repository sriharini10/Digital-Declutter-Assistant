import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip,
  Legend
} from 'recharts';
import { 
  FileText, 
  Database, 
  Copy, 
  Image, 
  AlertOctagon, 
  Clock, 
  ArrowRight, 
  Zap,
  TrendingDown
} from 'lucide-react';

// Simple Animated Counter component
function AnimatedCounter({ value, duration = 1.2, isSize = false, formatBytes }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value, 10) || 0;
    if (end === 0) {
      setCount(0);
      return;
    }
    
    const range = end - start;
    let current = start;
    const increment = end > start ? 1 : -1;
    const stepTime = Math.abs(Math.floor((duration * 1000) / end));
    
    // Fallback if number is extremely large (prevent freezing)
    const steps = 60;
    const stepValue = Math.ceil(range / steps);
    let stepCount = 0;

    const timer = setInterval(() => {
      stepCount++;
      current += stepValue;
      if (stepCount >= steps || (increment > 0 && current >= end) || (increment < 0 && current <= end)) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(current);
      }
    }, Math.max(16, Math.floor((duration * 1000) / steps)));

    return () => clearInterval(timer);
  }, [value, duration]);

  if (isSize) {
    return <span>{formatBytes(count)}</span>;
  }
  return <span>{count.toLocaleString()}</span>;
}

export default function DashboardPage() {
  const { 
    files, 
    reviewBin, 
    deletedHistory,
    formatBytes, 
    scanStatus 
  } = useApp();
  const navigate = useNavigate();

  // Redirect to scan page if no scan has been performed yet
  useEffect(() => {
    if (scanStatus === 'idle' && files.length === 0) {
      navigate('/dashboard/scan');
    }
  }, [scanStatus, files, navigate]);

  // Simulated metrics calculations
  const totalDiskSpace = 512000000000; // 512 GB
  const totalScannedSize = files.reduce((sum, f) => sum + f.size, 0);
  const baseUsedSpace = 380000000000; 
  const currentUsedSpace = baseUsedSpace + totalScannedSize;
  const freeSpace = totalDiskSpace - currentUsedSpace;
  const currentUsedPercent = ((currentUsedSpace / totalDiskSpace) * 100).toFixed(1);

  // Group duplicates
  const getDuplicates = () => {
    const groups = {};
    files.forEach(f => {
      if (!groups[f.hash]) groups[f.hash] = [];
      groups[f.hash].push(f);
    });
    let count = 0;
    let size = 0;
    Object.values(groups).forEach(g => {
      if (g.length > 1) {
        for (let i = 1; i < g.length; i++) {
          count++;
          size += g[i].size;
        }
      }
    });
    return { count, size };
  };

  const duplicates = getDuplicates();

  // Stale downloads (older than 30 days)
  const getStaleCount = () => {
    const thresholdDate = new Date('2026-06-18T23:06:05');
    return files.filter(f => {
      const fileDate = new Date(f.createdAt);
      return fileDate < thresholdDate && (f.category === 'temp' || f.path.includes('/Downloads'));
    }).length;
  };

  // Large files (>100MB)
  const largeFilesCount = files.filter(f => f.size >= 100000000).length;
  const screenshotsCount = files.filter(f => f.category === 'screenshots').length;

  // Pie chart data: Space per category
  const categories = [
    { name: 'Screenshots', key: 'screenshots', color: '#10b981' }, // Emerald
    { name: 'Memes', key: 'memes', color: '#f43f5e' }, // Rose
    { name: 'Videos', key: 'videos', color: '#6366f1' }, // Violet
    { name: 'Documents', key: 'documents', color: '#3b82f6' }, // Blue
    { name: 'Work Files', key: 'work', color: '#06b6d4' }, // Cyan
    { name: 'Study Notes', key: 'study', color: '#f59e0b' }, // Amber
    { name: 'Temp Cache', key: 'temp', color: '#64748b' } // Slate
  ];

  const getCategorySizeSum = (catKey) => {
    return files.filter(f => f.category === catKey).reduce((sum, f) => sum + f.size, 0);
  };

  const chartDataPie = categories
    .map(c => ({
      name: c.name,
      value: parseFloat((getCategorySizeSum(c.key) / (1024 * 1024)).toFixed(1)), // size in MB
      color: c.color
    }))
    .filter(item => item.value > 0);

  // Bar chart data: Reclaimed history
  const totalReclaimedSoFar = deletedHistory.reduce((sum, f) => sum + f.size, 0);
  const reclaimedInGB = parseFloat((totalReclaimedSoFar / (1024 * 1024 * 1024)).toFixed(2));

  const chartDataBar = [
    { month: 'Jan', reclaimed: 12 },
    { month: 'Feb', reclaimed: 8 },
    { month: 'Mar', reclaimed: 22 },
    { month: 'Apr', reclaimed: 14 },
    { month: 'May', reclaimed: 29 },
    { month: 'Jun', reclaimed: 18 },
    { month: 'Jul', reclaimed: 15 + reclaimedInGB } // Current month is base 15GB + our user cleanups
  ];

  const cardList = [
    { label: 'Total Scanned Files', val: files.length, icon: FileText, color: 'text-blue-500 bg-blue-500/10' },
    { label: 'Storage Reclaimable', val: totalScannedSize, icon: Database, color: 'text-emerald-500 bg-emerald-500/10', isSize: true },
    { label: 'Redundant Duplicates', val: duplicates.count, icon: Copy, color: 'text-indigo-500 bg-indigo-500/10' },
    { label: 'Screenshots Found', val: screenshotsCount, icon: Image, color: 'text-cyan-500 bg-cyan-500/10' },
    { label: 'Heavy Files (&gt; 100MB)', val: largeFilesCount, icon: AlertOctagon, color: 'text-rose-500 bg-rose-500/10' },
    { label: 'Stale Downloads', val: getStaleCount(), icon: Clock, color: 'text-amber-500 bg-amber-500/10' }
  ];

  return (
    <div className="space-y-8 animate-fade-in" id="dashboard-page">
      {/* Page Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">Storage Telemetry</h1>
          <p className="text-sm text-slate-500 dark:text-dark-textSecondary mt-1">
            Real-time analytics and hardware insights of scanned folders.
          </p>
        </div>
        <button
          onClick={() => navigate('/dashboard/scan')}
          className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-semibold transition-colors shadow-md shadow-emerald-500/10"
        >
          <Zap size={16} />
          <span>Rerun Scanner</span>
        </button>
      </div>

      {/* Primary Storage Health Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ring Chart storage used */}
        <div className="lg:col-span-2 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6 flex flex-col md:flex-row items-center gap-8">
          <div className="relative w-40 h-40 flex-shrink-0">
            {/* SVG Donut */}
            <svg width="160" height="160" viewBox="0 0 120 120" className="w-full h-full">
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="transparent"
                stroke="rgba(156, 163, 175, 0.08)"
                strokeWidth="12"
              />
              <circle
                cx="60"
                cy="60"
                r="50"
                fill="transparent"
                stroke="url(#gradientEmeraldBlue)"
                strokeWidth="12"
                strokeDasharray={2 * Math.PI * 50}
                strokeDashoffset={2 * Math.PI * 50 * (1 - currentUsedSpace / totalDiskSpace)}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
                style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
              />
              <defs>
                <linearGradient id="gradientEmeraldBlue" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#3b82f6" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-2xl font-extrabold font-display leading-none">{currentUsedPercent}%</span>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 dark:text-dark-textSecondary mt-1 block">Filled</span>
            </div>
          </div>

          <div className="flex-1 space-y-4 w-full">
            <h3 className="text-lg font-bold font-display">System Disk Allocation</h3>
            <div className="grid grid-cols-3 gap-4 border-b border-slate-100 dark:border-dark-border pb-4">
              <div>
                <span className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-bold block">Capacity</span>
                <span className="text-base font-bold mt-0.5 block">{formatBytes(totalDiskSpace)}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-bold block">Used</span>
                <span className="text-base font-bold text-red-500 mt-0.5 block">{formatBytes(currentUsedSpace)}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 dark:text-gray-500 uppercase tracking-wider font-bold block">Free Space</span>
                <span className="text-base font-bold text-emerald-500 mt-0.5 block">{formatBytes(freeSpace)}</span>
              </div>
            </div>
            <div className="flex justify-between items-center text-xs font-semibold text-slate-500 dark:text-dark-textSecondary">
              <span>Diagnostic Waste Identified: <strong className="text-blue-500">{formatBytes(totalScannedSize)}</strong></span>
              <span>Available Reclaim: <strong className="text-emerald-500">{(totalScannedSize / (1024 * 1024 * 1024)).toFixed(2)} GB</strong></span>
            </div>
          </div>
        </div>

        {/* Space Saved Analytics Card */}
        <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold font-display">Deduplication Impact</h3>
            <p className="text-xs text-slate-400 dark:text-dark-textSecondary mt-1 leading-relaxed">
              Consolidated history of disk space recovered by purging duplicate data and cache files.
            </p>
          </div>
          
          <div className="my-6 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold font-display text-emerald-500">
              {formatBytes(totalReclaimedSoFar)}
            </span>
            <span className="text-xs text-slate-400 dark:text-dark-textSecondary font-bold">Saved</span>
          </div>

          <button
            onClick={() => navigate('/dashboard/explorer')}
            className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-dark-surfaceHover dark:hover:bg-dark-border rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
          >
            <span>Browse Active Files</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Grid of Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {cardList.map((card, idx) => {
          const Icon = card.icon;
          return (
            <div 
              key={idx} 
              className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-4 flex flex-col justify-between h-32 hover:shadow-md hover:border-slate-300 dark:hover:border-white/10 transition-all duration-200"
            >
              <div className={`w-8 h-8 rounded-lg ${card.color} flex items-center justify-center`}>
                <Icon size={16} />
              </div>
              <div className="space-y-0.5">
                <span className="text-[10px] font-bold text-slate-400 dark:text-dark-textSecondary block uppercase tracking-wider">
                  {card.label}
                </span>
                <span className="text-base font-bold font-display block">
                  <AnimatedCounter 
                    value={card.val} 
                    isSize={card.isSize} 
                    formatBytes={formatBytes} 
                  />
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Visualization Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart: Storage split */}
        <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6 flex flex-col justify-between">
          <h3 className="text-lg font-bold font-display mb-4">Clutter Category Allocation</h3>
          <div className="h-64">
            {chartDataPie.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-400">
                No active category data. Run a scan.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartDataPie}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {chartDataPie.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`${value} MB`, 'Storage Used']}
                    contentStyle={{ background: '#11131e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }}
                    labelStyle={{ color: '#f1f3f9' }}
                  />
                  <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconSize={10}
                    iconType="circle"
                    wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Bar Chart: Reclaimed Timeline */}
        <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6 flex flex-col justify-between">
          <h3 className="text-lg font-bold font-display mb-4">Reclaimed Space History</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartDataBar} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10b981" stopOpacity={0.8} />
                    <stop offset="100%" stopColor="#10b981" stopOpacity={0.1} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip 
                  formatter={(value) => [`${value} GB`, 'Reclaimed']}
                  contentStyle={{ background: '#11131e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '12px' }}
                />
                <Bar dataKey="reclaimed" fill="url(#barGradient)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Quick suggestions panel */}
      <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6">
        <div className="flex justify-between items-center mb-5">
          <h3 className="text-lg font-bold font-display">System Insights</h3>
          <button 
            onClick={() => navigate('/dashboard/cleanup')}
            className="text-xs font-bold text-emerald-500 hover:text-emerald-600 transition-colors flex items-center gap-1"
          >
            <span>All AI Recommendations</span>
            <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-slate-50 dark:bg-dark-surfaceHover/40 border border-slate-100 dark:border-dark-border rounded-xl flex justify-between items-center">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider font-display">High Impact Action</span>
              <p className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary mt-0.5">Purge redundant file duplicates</p>
              <p className="text-xs text-slate-400 mt-0.5">Could recover {formatBytes(duplicates.size)}</p>
            </div>
            <button 
              onClick={() => navigate('/dashboard/duplicates')}
              className="px-3.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 rounded-lg text-xs font-bold transition-all border border-emerald-500/20"
            >
              Analyze
            </button>
          </div>

          <div className="p-4 bg-slate-50 dark:bg-dark-surfaceHover/40 border border-slate-100 dark:border-dark-border rounded-xl flex justify-between items-center">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block tracking-wider font-display">Stale Files Warning</span>
              <p className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary mt-0.5">Clean old download installers</p>
              <p className="text-xs text-slate-400 mt-0.5">Unused cache accumulated over 30 days</p>
            </div>
            <button 
              onClick={() => navigate('/dashboard/cleanup')}
              className="px-3.5 py-1.5 bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded-lg text-xs font-bold transition-all border border-blue-500/20"
            >
              Optimize
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
