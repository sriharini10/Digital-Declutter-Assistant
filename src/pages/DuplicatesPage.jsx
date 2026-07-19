import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { motion } from 'framer-motion';
import { 
  Copy, 
  Trash2, 
  Calendar, 
  CheckCircle, 
  FileText, 
  Info,
  TrendingDown
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function DuplicatesPage() {
  const { 
    files, 
    reviewBin, 
    stageForCleanup, 
    formatBytes 
  } = useApp();
  const navigate = useNavigate();

  const [selectedIds, setSelectedIds] = useState([]);
  const [duplicateGroups, setDuplicateGroups] = useState([]);

  // Calculate duplicate groups on component load or changes
  const getGroups = () => {
    const groups = {};
    // Only inspect files NOT already staged for deletion
    files.forEach((f) => {
      if (reviewBin.includes(f.id)) return;
      if (!groups[f.hash]) {
        groups[f.hash] = [];
      }
      groups[f.hash].push(f);
    });
    // Filter groups where more than 1 file shares the hash
    return Object.values(groups).filter((g) => g.length > 1);
  };

  useEffect(() => {
    const groups = getGroups();
    setDuplicateGroups(groups);

    // Default recommendation: Pre-select all copies except the "recommended keep" file (desktop/documents first)
    const defaultSelection = [];
    groups.forEach((group) => {
      const sorted = [...group].sort((a, b) => {
        const scoreA = a.path.includes('/Documents') || a.path.includes('/Desktop') || a.path.includes('/Pictures') ? 2 : 1;
        const scoreB = b.path.includes('/Documents') || b.path.includes('/Desktop') || b.path.includes('/Pictures') ? 2 : 1;
        return scoreB - scoreA;
      });
      // Keep sorted[0], stage others
      for (let i = 1; i < sorted.length; i++) {
        defaultSelection.push(sorted[i].id);
      }
    });
    setSelectedIds(defaultSelection);
  }, [files, reviewBin]);

  const handleCheckboxToggle = (fileId) => {
    setSelectedIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  const handleSelectRecommended = () => {
    const recommended = [];
    duplicateGroups.forEach((group) => {
      const sorted = [...group].sort((a, b) => {
        const scoreA = a.path.includes('/Documents') || a.path.includes('/Desktop') || a.path.includes('/Pictures') ? 2 : 1;
        const scoreB = b.path.includes('/Documents') || b.path.includes('/Desktop') || b.path.includes('/Pictures') ? 2 : 1;
        return scoreB - scoreA;
      });
      for (let i = 1; i < sorted.length; i++) {
        recommended.push(sorted[i].id);
      }
    });
    setSelectedIds(recommended);
    toast.success('Selected duplicate copies to remove (retaining desktop/document originals).');
  };

  const handleSelectOldest = () => {
    const selections = [];
    duplicateGroups.forEach((group) => {
      // Keep oldest (sorted by date ascending, so first one is oldest)
      const sorted = [...group].sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
      for (let i = 1; i < sorted.length; i++) {
        selections.push(sorted[i].id);
      }
    });
    setSelectedIds(selections);
    toast.success('Selected newer copies for deletion (keeping the oldest original).');
  };

  const handleSelectNewest = () => {
    const selections = [];
    duplicateGroups.forEach((group) => {
      // Keep newest (sorted by date descending)
      const sorted = [...group].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      for (let i = 1; i < sorted.length; i++) {
        selections.push(sorted[i].id);
      }
    });
    setSelectedIds(selections);
    toast.success('Selected older copies for deletion (keeping the newest original).');
  };

  const handleStageSelected = () => {
    if (selectedIds.length === 0) return;
    
    selectedIds.forEach((id) => {
      stageForCleanup(id);
    });

    toast.success(`${selectedIds.length} items moved to cleanup review.`);
    navigate('/dashboard/cleanup');
  };

  // Check if file is selected as the designated KEEP copy
  const isKeptCopy = (file, group) => {
    const sorted = [...group].sort((a, b) => {
      const scoreA = a.path.includes('/Documents') || a.path.includes('/Desktop') || a.path.includes('/Pictures') ? 2 : 1;
      const scoreB = b.path.includes('/Documents') || b.path.includes('/Desktop') || b.path.includes('/Pictures') ? 2 : 1;
      return scoreB - scoreA;
    });
    return sorted[0].id === file.id;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Potential reclaim size of checked boxes
  const totalReclaimableSize = duplicateGroups.reduce((totalSum, group) => {
    const stagedInGroup = group.filter(f => selectedIds.includes(f.id));
    const sum = stagedInGroup.reduce((s, file) => s + file.size, 0);
    return totalSum + sum;
  }, 0);

  return (
    <div className="space-y-6 animate-fade-in" id="duplicates-page">
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight">Redundant Deduplication</h1>
          <p className="text-sm text-slate-500 dark:text-dark-textSecondary mt-1">
            Analyze matching hash signatures side-by-side to purge replicas safely.
          </p>
        </div>

        {selectedIds.length > 0 && (
          <button
            onClick={handleStageSelected}
            className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors shadow-md shadow-red-500/10"
            id="btn-stage-duplicates"
          >
            <Trash2 size={16} />
            <span>Stage Checked Files ({selectedIds.length})</span>
          </button>
        )}
      </div>

      {duplicateGroups.length === 0 ? (
        <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-16 text-center space-y-4">
          <div className="w-12 h-12 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle size={24} />
          </div>
          <h2 className="text-lg font-bold font-display">Zero Duplicate Waste</h2>
          <p className="text-sm text-slate-500 dark:text-dark-textSecondary max-w-sm mx-auto">
            Congratulations! All scanned directories have clean visual integrity. No duplicate files found.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Quick Select Actions Panel */}
          <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-5 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-xs font-semibold text-slate-500 dark:text-dark-textSecondary">
              Reclaimable Space Selected:{' '}
              <strong className="text-emerald-500 text-sm font-display ml-1">
                {formatBytes(totalReclaimableSize)}
              </strong>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <button 
                onClick={handleSelectRecommended}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-dark-surfaceHover rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-dark-textSecondary"
              >
                Auto Keep Original
              </button>
              <button 
                onClick={handleSelectOldest}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-dark-surfaceHover rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-dark-textSecondary"
              >
                Keep Oldest
              </button>
              <button 
                onClick={handleSelectNewest}
                className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-dark-surfaceHover rounded-lg text-xs font-bold transition-all text-slate-600 dark:text-dark-textSecondary"
              >
                Keep Newest
              </button>
              <button 
                onClick={() => setSelectedIds([])}
                className="px-3.5 py-1.5 border border-slate-200 dark:border-dark-border rounded-lg text-xs font-bold hover:bg-slate-50 dark:hover:bg-dark-surfaceHover transition-all text-slate-500"
              >
                Clear Selections
              </button>
            </div>
          </div>

          {/* Groups Box */}
          {duplicateGroups.map((group, gIdx) => {
            const fileSample = group[0];
            const savedSize = fileSample.size * (group.length - 1);
            
            return (
              <div 
                key={fileSample.hash} 
                className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-6 space-y-4"
              >
                {/* Group Metadata Header */}
                <div className="flex justify-between items-center border-b border-slate-100 dark:border-dark-border pb-3 flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-indigo-500/10 text-indigo-500 border border-indigo-500/20 rounded font-mono uppercase">
                      {fileSample.type}
                    </span>
                    <span className="text-xs font-semibold text-slate-400 font-mono truncate max-w-xs">
                      MD5 Fingerprint: {fileSample.hash.substring(2)}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-emerald-500">
                    Recoverable: {formatBytes(savedSize)}
                  </span>
                </div>

                {/* File comparison Cards grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {group.map((file) => {
                    const isKeep = isKeptCopy(file, group);
                    const isChecked = selectedIds.includes(file.id);

                    return (
                      <div
                        key={file.id}
                        className={`border rounded-xl p-4 flex flex-col justify-between h-40 transition-all ${
                          isChecked 
                            ? 'border-red-500/30 bg-red-500/[0.02]' 
                            : isKeep 
                              ? 'border-emerald-500/30 bg-emerald-500/[0.02]' 
                              : 'border-slate-200 dark:border-dark-border hover:border-slate-300 dark:hover:border-white/10'
                        }`}
                      >
                        <div>
                          <div className="flex justify-between items-start">
                            <span className={`text-[9px] uppercase tracking-wider font-extrabold px-1.5 py-0.5 rounded ${
                              isKeep 
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                                : 'bg-red-500/10 text-red-500'
                            }`}>
                              {isKeep ? 'Master Keep' : 'Duplicate copy'}
                            </span>

                            <label className="flex items-center cursor-pointer">
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleCheckboxToggle(file.id)}
                                style={{ accentColor: 'var(--accent-rose)' }}
                                className="w-4 h-4 rounded text-red-500 border-slate-300 focus:ring-red-500 cursor-pointer"
                                id={`check-dup-${file.id}`}
                              />
                            </label>
                          </div>

                          <div className="flex gap-3 items-center mt-3">
                            <FileText className="text-slate-400 flex-shrink-0" size={18} />
                            <div className="min-w-0">
                              <h4 className="text-xs font-bold truncate text-slate-800 dark:text-dark-textPrimary font-display" title={file.name}>
                                {file.name}
                              </h4>
                              <p className="text-[10px] text-slate-400 dark:text-dark-textSecondary truncate font-mono mt-0.5" title={file.path}>
                                {file.path}
                              </p>
                            </div>
                          </div>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-slate-400 border-t border-slate-100 dark:border-dark-border pt-2.5 mt-2.5 font-semibold">
                          <span className="flex items-center gap-1">
                            <Calendar size={12} />
                            {formatDate(file.createdAt)}
                          </span>
                          <span className="text-slate-700 dark:text-dark-textPrimary font-bold">
                            {formatBytes(file.size)}
                          </span>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}
