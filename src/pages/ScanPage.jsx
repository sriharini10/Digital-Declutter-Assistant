import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiFolder, 
  FiUploadCloud, 
  FiCpu, 
  FiCheckCircle, 
  FiAlertTriangle, 
  FiTerminal, 
  FiRotateCcw 
} from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function ScanPage() {
  const { 
    scanStatus, 
    scanProgress, 
    currentScanningFile, 
    startDirectoryScan, 
    resetScanState,
    files
  } = useApp();
  const navigate = useNavigate();

  const [selectedDir, setSelectedDir] = useState('C:/Users/Sriharsha');
  const [dragOver, setDragOver] = useState(false);
  const [logHistory, setLogHistory] = useState([]);
  const logEndRef = useRef(null);

  // Sync log streaming from AppContext during scans
  useEffect(() => {
    if (scanStatus === 'scanning') {
      if (currentScanningFile) {
        setLogHistory(prev => [
          ...prev.slice(-15), 
          `[AI-INDEXER] Analyzing metadata: ${currentScanningFile}`
        ]);
      }
    } else if (scanStatus === 'idle') {
      setLogHistory([]);
    } else if (scanStatus === 'completed') {
      setLogHistory(prev => [
        ...prev,
        '=============================================',
        `[INDEXER] Directory crawl completed.`,
        `[AI-MODEL] Classification parsed ${files.length} unique nodes.`,
        `[HASH-ENGINE] Deduplication metrics ready.`,
        `[DIAGNOSTIC] Done. Tap "Proceed to Telemetry".`
      ]);
    }
  }, [currentScanningFile, scanStatus]);

  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logHistory]);

  const handleStartScan = () => {
    if (!selectedDir) {
      toast.error('Please pick a target directory folder first.');
      return;
    }
    startDirectoryScan();
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    toast.success('Folder drop detected! Target: ' + e.dataTransfer.files[0]?.name);
    setSelectedDir('C:/Users/Sriharsha/Dropped/' + e.dataTransfer.files[0]?.name);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in" id="scan-page">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold font-display tracking-tight">Diagnostics Scanner</h1>
        <p className="text-sm text-slate-500 dark:text-dark-textSecondary mt-1">
          Pick a workspace or drag items to scan for visual bloat, duplicate sets, and stale caches.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Left Side: Directory Picker and Drop Zone */}
        <div className="md:col-span-2 space-y-6">
          
          {/* Target Folder Selection */}
          <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6 space-y-4">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-dark-textSecondary font-display">
              Target Folder Location
            </h3>
            
            <div className="flex flex-wrap gap-2.5">
              {[
                { name: 'Home Space', path: 'C:/Users/Sriharsha' },
                { name: 'Downloads Cache', path: 'C:/Users/Sriharsha/Downloads' },
                { name: 'Work Modules', path: 'C:/Users/Sriharsha/Documents/Work' }
              ].map((dir) => (
                <button
                  key={dir.path}
                  onClick={() => setSelectedDir(dir.path)}
                  disabled={scanStatus === 'scanning'}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${
                    selectedDir === dir.path
                      ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400'
                      : 'bg-slate-50 dark:bg-dark-surfaceHover hover:bg-slate-100 dark:hover:bg-dark-border border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-textSecondary'
                  }`}
                >
                  {dir.name}
                </button>
              ))}
            </div>

            <div className="relative">
              <FiFolder className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-gray-500" />
              <input
                type="text"
                readOnly
                value={selectedDir}
                className="w-full bg-slate-50 dark:bg-dark-surfaceHover/50 border border-slate-200 dark:border-dark-border rounded-xl py-2.5 pl-10 pr-4 text-xs font-semibold focus:outline-none"
              />
            </div>
          </div>

          {/* Interactive Drag & Drop Box */}
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center transition-all ${
              dragOver 
                ? 'border-emerald-500 bg-emerald-500/5' 
                : 'border-slate-200 dark:border-dark-border hover:border-slate-300 dark:hover:border-white/10'
            }`}
          >
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-dark-surfaceHover flex items-center justify-center mb-4 text-slate-400 dark:text-dark-textSecondary">
              <FiUploadCloud size={24} />
            </div>
            <p className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary">
              Drag & Drop folders here
            </p>
            <p className="text-xs text-slate-400 dark:text-dark-textSecondary mt-1">
              Supports scanning of folder arrays, screenshots files, or custom temporary directories.
            </p>
          </div>
        </div>

        {/* Right Side: Radar Sweeper Graphic */}
        <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6 flex flex-col items-center justify-center">
          {/* Radar circle */}
          <div className="relative w-44 h-44 rounded-full border border-slate-100 dark:border-dark-border bg-slate-50/50 dark:bg-dark-surfaceHover/10 flex items-center justify-center overflow-hidden mb-6">
            {scanStatus === 'scanning' && (
              <div className="absolute inset-0 bg-conic-sweep origin-center animate-spin-slow opacity-30" />
            )}
            
            {/* Concentric rings */}
            <div className="absolute w-32 h-32 rounded-full border border-slate-200/50 dark:border-dark-border/40" />
            <div className="absolute w-20 h-20 rounded-full border border-slate-200/50 dark:border-dark-border/40" />
            <div className="absolute w-8 h-8 rounded-full border border-slate-200/50 dark:border-dark-border/40" />

            <div className="z-10 text-center">
              <span className="text-2xl font-extrabold font-display leading-none">
                {scanStatus === 'idle' ? '0%' : scanStatus === 'scanning' ? `${scanProgress}%` : '100%'}
              </span>
              <span className="text-[9px] uppercase font-bold tracking-wider text-slate-400 dark:text-dark-textSecondary mt-1 block">
                {scanStatus === 'idle' ? 'Idle' : scanStatus === 'scanning' ? 'Scanning' : 'Ready'}
              </span>
            </div>
          </div>

          <div className="w-full space-y-4">
            {scanStatus === 'idle' && (
              <button
                onClick={handleStartScan}
                className="w-full py-3 bg-gradient-to-r from-emerald-500 to-blue-500 hover:from-emerald-600 hover:to-blue-600 text-white rounded-xl text-sm font-bold transition-all shadow-md shadow-emerald-500/10 flex items-center justify-center gap-2"
                id="btn-trigger-scan"
              >
                <FiCpu size={16} />
                <span>Start Telemetry Scan</span>
              </button>
            )}

            {scanStatus === 'scanning' && (
              <div className="w-full space-y-3">
                <div className="h-1.5 w-full bg-slate-100 dark:bg-dark-surfaceHover rounded-full overflow-hidden border border-slate-200 dark:border-dark-border">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full transition-all duration-300"
                    style={{ width: `${scanProgress}%` }}
                  />
                </div>
                <p className="text-center text-xs font-semibold text-slate-400 dark:text-dark-textSecondary animate-pulse">
                  Extracting file footprints...
                </p>
              </div>
            )}

            {scanStatus === 'completed' && (
              <div className="space-y-2 w-full">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-sm font-bold transition-all flex items-center justify-center gap-2 shadow-md shadow-emerald-500/10"
                  id="btn-scan-proceed"
                >
                  <FiCheckCircle size={16} />
                  <span>Proceed to Telemetry</span>
                </button>
                <button
                  onClick={resetScanState}
                  className="w-full py-2 bg-slate-100 hover:bg-slate-200 dark:bg-dark-surfaceHover dark:hover:bg-dark-border text-slate-800 dark:text-dark-textPrimary rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2"
                  id="btn-scan-reset"
                >
                  <FiRotateCcw size={14} />
                  <span>Reset Demo State</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Terminal log panel */}
      <AnimatePresence>
        {scanStatus !== 'idle' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2.5 shadow-2xl"
          >
            <div className="flex items-center justify-between text-xs text-slate-400 border-b border-slate-800 pb-2">
              <span className="flex items-center gap-2">
                <FiTerminal size={14} className="text-emerald-500" />
                <span>INDEXING SHELL STREAM</span>
              </span>
              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded font-mono uppercase">
                {scanStatus}
              </span>
            </div>
            
            <div className="h-48 overflow-y-auto font-mono text-[11px] text-emerald-400 space-y-1.5 scrollbar-thin scrollbar-thumb-slate-800 scrollbar-track-transparent">
              {logHistory.map((log, idx) => (
                <div key={idx} className="truncate">
                  {log}
                </div>
              ))}
              <div ref={logEndRef} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
