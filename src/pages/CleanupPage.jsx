import React from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Trash2, 
  RotateCcw, 
  ShieldCheck, 
  AlertTriangle, 
  FileText, 
  Copy, 
  DownloadCloud, 
  Image 
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function CleanupPage() {
  const { 
    files, 
    reviewBin, 
    stageForCleanup, 
    restoreFromStaging, 
    restoreAllStaged, 
    purgeStagedFiles, 
    formatBytes 
  } = useApp();

  // 1. Identify staged files list
  const stagedFiles = files.filter(f => reviewBin.includes(f.id));
  const stagedSize = stagedFiles.reduce((sum, f) => sum + f.size, 0);

  // 2. Compute dynamic recommendations
  const getSuggestions = () => {
    const list = [];
    
    // Duplicates calculations
    const groups = {};
    files.forEach(f => {
      if (reviewBin.includes(f.id)) return;
      if (!groups[f.hash]) groups[f.hash] = [];
      groups[f.hash].push(f);
    });
    const duplicateFileIds = [];
    let duplicateSize = 0;
    Object.values(groups).forEach(g => {
      if (g.length > 1) {
        const sorted = [...g].sort((a, b) => {
          const scoreA = a.path.includes('/Documents') || a.path.includes('/Desktop') || a.path.includes('/Pictures') ? 2 : 1;
          const scoreB = b.path.includes('/Documents') || b.path.includes('/Desktop') || b.path.includes('/Pictures') ? 2 : 1;
          return scoreB - scoreA;
        });
        for(let i = 1; i < sorted.length; i++) {
          duplicateFileIds.push(sorted[i].id);
          duplicateSize += sorted[i].size;
        }
      }
    });

    if (duplicateFileIds.length > 0) {
      list.push({
        id: 'dup',
        title: 'Redundant Duplicates',
        desc: `Discard ${duplicateFileIds.length} duplicate file copies located in Download paths.`,
        size: duplicateSize,
        badge: 'High Reclaim',
        color: 'border-emerald-500/20 bg-emerald-500/[0.02]',
        icon: Copy,
        fileIds: duplicateFileIds
      });
    }

    // Stale Downloads calculations
    const thresholdDate = new Date('2026-06-18T23:06:05'); // 30 days
    const staleDownloads = files.filter(f => {
      if (reviewBin.includes(f.id)) return false;
      const fileDate = new Date(f.createdAt);
      return fileDate < thresholdDate && (f.category === 'temp' || f.path.includes('/Downloads'));
    });
    const staleSize = staleDownloads.reduce((sum, f) => sum + f.size, 0);

    if (staleDownloads.length > 0) {
      list.push({
        id: 'stale',
        title: 'Stale Downloads Cache',
        desc: `Purge ${staleDownloads.length} installer setups and temporary download caches unused for 30+ days.`,
        size: staleSize,
        badge: 'Recommended',
        color: 'border-indigo-500/20 bg-indigo-500/[0.02]',
        icon: DownloadCloud,
        fileIds: staleDownloads.map(f => f.id)
      });
    }

    // Old Memes calculations
    const oldMemes = files.filter(f => {
      if (reviewBin.includes(f.id)) return false;
      const fileDate = new Date(f.createdAt);
      const memeThreshold = new Date('2026-05-18T23:06:05'); // 60 days
      return f.category === 'memes' && fileDate < memeThreshold;
    });
    const memesSize = oldMemes.reduce((sum, f) => sum + f.size, 0);

    if (oldMemes.length > 0) {
      list.push({
        id: 'memes',
        title: 'Forgotten Meme Stock',
        desc: `Clean ${oldMemes.length} viral image downloads occupying storage.`,
        size: memesSize,
        badge: 'Low Risk',
        color: 'border-rose-500/20 bg-rose-500/[0.02]',
        icon: Image,
        fileIds: oldMemes.map(f => f.id)
      });
    }

    return list;
  };

  const suggestions = getSuggestions();

  const handleApplySuggestion = (fileIds) => {
    fileIds.forEach((id) => stageForCleanup(id));
    toast.success('Clutter subset added to cleanup staging review.');
  };

  return (
    <div className="space-y-8 animate-fade-in" id="cleanup-page">
      
      {/* Title */}
      <div>
        <h1 className="text-3xl font-bold font-display tracking-tight">AI Cleanup Engine</h1>
        <p className="text-sm text-slate-500 dark:text-dark-textSecondary mt-1">
          Review recommendation cards and stage files in isolation before deletion.
        </p>
      </div>

      {/* 1. Staged Files Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <h2 className="text-lg font-bold font-display flex items-center gap-2">
            <span>Staging Review Bin</span>
            <span className="text-xs px-2 py-0.5 bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-full font-sans font-bold">
              {stagedFiles.length} files
            </span>
          </h2>
          
          {stagedFiles.length > 0 && (
            <div className="flex gap-2">
              <button
                onClick={restoreAllStaged}
                className="flex items-center gap-1 px-4 py-2 border border-slate-200 dark:border-dark-border hover:bg-slate-50 dark:hover:bg-dark-surfaceHover rounded-xl text-xs font-bold text-slate-500 transition-colors"
                id="btn-stage-restore-all"
              >
                <RotateCcw size={14} />
                <span>Restore All</span>
              </button>
              <button
                onClick={purgeStagedFiles}
                className="flex items-center gap-1.5 px-4.5 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-red-500/10"
                id="btn-stage-purge-all"
              >
                <Trash2 size={14} />
                <span>Authorize Purge</span>
              </button>
            </div>
          )}
        </div>

        {/* Security Warning banner */}
        <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex gap-3.5 items-start">
          <ShieldCheck size={26} className="text-emerald-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary">
              Sandbox Staging Active
            </h4>
            <p className="text-xs text-slate-500 dark:text-dark-textSecondary leading-relaxed mt-0.5">
              Nothing is deleted without your confirmation. Confirmed files will be safely cleared from your browser state. Your actual device storage disk is untouched.
            </p>
          </div>
        </div>

        {/* Staging Area list table */}
        {stagedFiles.length === 0 ? (
          <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-12 text-center">
            <p className="text-sm font-semibold text-slate-400">
              No files are staged for cleanup review. Select suggestions below or inspect files in explorer to stage them.
            </p>
          </div>
        ) : (
          <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 dark:border-dark-border bg-slate-50/50 dark:bg-dark-surfaceHover/10">
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Filename</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Path</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Size</th>
                    <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {stagedFiles.map((file) => (
                    <tr 
                      key={file.id} 
                      className="border-b border-slate-100 dark:border-dark-border hover:bg-slate-50/50 dark:hover:bg-dark-surfaceHover/30 transition-colors"
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <FileText className="text-slate-400" size={18} />
                          <span className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary truncate max-w-xs font-display">
                            {file.name}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-xs font-mono text-slate-400 truncate max-w-xs block">
                          {file.path}
                        </span>
                      </td>
                      <td className="p-4 text-sm font-bold text-slate-700 dark:text-dark-textPrimary">
                        {formatBytes(file.size)}
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => restoreFromStaging(file.id)}
                            className="p-1.5 hover:bg-slate-100 dark:hover:bg-dark-surfaceHover text-slate-500 rounded-lg transition-colors border border-slate-200 dark:border-dark-border text-xs font-semibold flex items-center gap-1"
                          >
                            <RotateCcw size={12} />
                            <span>Keep</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* 2. Suggestion Cards Section */}
      <div className="space-y-4">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 dark:text-dark-textSecondary font-display">
          AI-Powered Cleanup Recommendations
        </h3>

        {suggestions.length === 0 ? (
          <div className="p-6 bg-slate-50 dark:bg-dark-surfaceHover border border-slate-200 dark:border-dark-border rounded-2xl text-center text-slate-400 text-xs font-semibold">
            All suggestions successfully processed. Your directories are optimized!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {suggestions.map((s) => {
              const Icon = s.icon;
              return (
                <div 
                  key={s.id}
                  className={`border rounded-2xl p-6 flex flex-col justify-between h-56 transition-all ${s.color} hover:shadow-md`}
                >
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div className="w-10 h-10 rounded-xl bg-white dark:bg-dark-surfaceHover/80 border border-slate-100 dark:border-dark-border flex items-center justify-center text-emerald-500">
                        <Icon size={20} />
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20">
                        {s.badge}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary font-display">
                        {s.title}
                      </h4>
                      <p className="text-xs text-slate-400 dark:text-dark-textSecondary leading-relaxed mt-1">
                        {s.desc}
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-between items-center border-t border-slate-100 dark:border-dark-border pt-4 mt-4">
                    <span className="text-xs font-bold text-slate-700 dark:text-dark-textPrimary">
                      +{formatBytes(s.size)} Saved
                    </span>
                    <button
                      onClick={() => handleApplySuggestion(s.fileIds)}
                      className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-bold transition-all shadow-sm"
                      id={`btn-apply-${s.id}`}
                    >
                      Stage Clean
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}
