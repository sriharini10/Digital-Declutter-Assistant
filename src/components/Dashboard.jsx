import React from 'react';
import { useDeclutter } from '../context/DeclutterContext';
import { 
  Copy, 
  Trash2, 
  DownloadCloud, 
  AlertOctagon, 
  ArrowRight,
  TrendingDown,
  HardDrive,
  FileCode
} from 'lucide-react';

export default function Dashboard() {
  const { 
    files, 
    reviewBin, 
    deletedFiles,
    formatBytes, 
    getDuplicateGroups, 
    getStaleDownloads, 
    getLargeFiles, 
    getOneClickSuggestions,
    queueForDelete,
    setCurrentTab
  } = useDeclutter();

  // Simulated metrics
  const totalDiskSpace = 512000000000; // 512 GB
  
  // Calculate scanned files size
  const totalScannedSize = files.reduce((sum, f) => sum + f.size, 0);
  
  // Base device used space: simulated at 380 GB + scanned files
  const baseUsedSpace = 380000000000; 
  const currentUsedSpace = baseUsedSpace + totalScannedSize;
  const freeSpace = totalDiskSpace - currentUsedSpace;
  const currentUsedPercent = ((currentUsedSpace / totalDiskSpace) * 100).toFixed(1);

  // Duplicates calculation
  const duplicateGroups = getDuplicateGroups();
  let duplicateFilesCount = 0;
  let duplicateSpace = 0;
  duplicateGroups.forEach(g => {
    // Keep first, others are duplicates
    for(let i = 1; i < g.length; i++) {
      duplicateFilesCount++;
      duplicateSpace += g[i].size;
    }
  });

  // Stale downloads
  const staleDownloads = getStaleDownloads();
  const staleSpace = staleDownloads.reduce((sum, f) => sum + f.size, 0);

  // Large files (>100MB)
  const largeFiles = getLargeFiles();
  const largeSpace = largeFiles.reduce((sum, f) => sum + f.size, 0);

  // Clean suggestions
  const suggestions = getOneClickSuggestions();
  const totalPotentialSaving = suggestions.reduce((sum, s) => sum + s.spaceSaved, 0);

  // Categories distribution for storage bars
  const categories = [
    { key: 'videos', label: 'Videos', color: 'var(--accent-violet)' },
    { key: 'screenshots', label: 'Screenshots', color: 'var(--accent-cyan)' },
    { key: 'work', label: 'Work Files', color: 'var(--accent-emerald)' },
    { key: 'study', label: 'Study Notes', color: 'var(--accent-orange)' },
    { key: 'memes', label: 'Memes', color: 'var(--accent-rose)' },
    { key: 'temp', label: 'Temp Cache', color: 'var(--text-muted)' }
  ];

  const getCategorySize = (catKey) => {
    return files
      .filter(f => f.category === catKey && !reviewBin.includes(f.id))
      .reduce((sum, f) => sum + f.size, 0);
  };

  const maxCatSize = Math.max(...categories.map(c => getCategorySize(c.key)), 1);

  const handleApplySuggestion = (suggestion) => {
    suggestion.fileIds.forEach(id => {
      queueForDelete(id);
    });
    setCurrentTab('review');
  };

  // SVG calculations for circular donut
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (currentUsedPercent / 100) * circumference;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} id="dashboard-view">
      {/* Title */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Storage Optimization Hub</h1>
          <p className="dashboard-subtitle">
            AI-sorted telemetry and one-click actions to reclaim hardware storage.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={() => setCurrentTab('scanner')} className="btn btn-secondary btn-small">
            Run Scanner Diagnostics
          </button>
        </div>
      </div>

      {/* Circular Chart & Primary Analytics */}
      <div className="grid-2">
        <div className="glass-card space-donut-container">
          <div className="donut-chart">
            <svg width="150" height="150" viewBox="0 0 120 120">
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="transparent"
                stroke="rgba(255,255,255,0.03)"
                strokeWidth="12"
              />
              <circle
                cx="60"
                cy="60"
                r={radius}
                fill="transparent"
                stroke="url(#accentGradient)"
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                transform="rotate(-90 60 60)"
                style={{ transition: 'stroke-dashoffset 0.8s ease-in-out' }}
              />
              <defs>
                <linearGradient id="accentGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="var(--accent-violet)" />
                  <stop offset="100%" stopColor="var(--accent-cyan)" />
                </linearGradient>
              </defs>
            </svg>
            <div className="donut-label">
              <span className="donut-val">{currentUsedPercent}%</span>
              <br />
              <span className="donut-txt">Filled</span>
            </div>
          </div>

          <div style={{ flexGrow: 1 }}>
            <h3 style={{ fontSize: '18px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <HardDrive size={18} style={{ color: 'var(--accent-violet)' }} />
              <span>Disk Health Overview</span>
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Total Storage Capacity:</span>
                <span style={{ fontWeight: '700' }}>{formatBytes(totalDiskSpace)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Used Disk Space:</span>
                <span style={{ fontWeight: '700', color: 'var(--accent-rose)' }}>{formatBytes(currentUsedSpace)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: 'var(--text-secondary)' }}>Available Free Space:</span>
                <span style={{ fontWeight: '700', color: 'var(--accent-emerald)' }}>{formatBytes(freeSpace)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Space saved indicator */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>AI-Identified Space Waste</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px', marginBottom: '20px' }}>
              Potential workspace capacity ready to release without breaking active software installations.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
            <div style={{ fontSize: '42px', fontWeight: '800', color: 'var(--accent-cyan)', fontFamily: 'var(--font-display)' }}>
              {formatBytes(totalPotentialSaving)}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <span className="badge badge-rose" style={{ alignSelf: 'flex-start', marginBottom: '4px' }}>
                <TrendingDown size={12} style={{ marginRight: '4px' }} />
                Clutter Block
              </span>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
                Across {suggestions.reduce((sum, s) => sum + s.count, 0)} files recommended for cleaning.
              </span>
            </div>
          </div>
          
          <button 
            onClick={() => setCurrentTab('review')}
            className="btn btn-primary btn-small"
            style={{ alignSelf: 'flex-start', marginTop: '16px' }}
          >
            <span>Review Marked Files</span>
            <ArrowRight size={14} />
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid-3">
        <div className="glass-card insight-card interactive" onClick={() => setCurrentTab('duplicates')}>
          <div className="icon-container violet">
            <Copy size={20} />
          </div>
          <div className="insight-details">
            <h4>Duplicates Copies</h4>
            <p>{duplicateFilesCount} items ({formatBytes(duplicateSpace)})</p>
          </div>
        </div>

        <div className="glass-card insight-card interactive" onClick={() => setCurrentTab('organizer')}>
          <div className="icon-container cyan">
            <DownloadCloud size={20} />
          </div>
          <div className="insight-details">
            <h4>Stale Downloads</h4>
            <p>{staleDownloads.length} items ({formatBytes(staleSpace)})</p>
          </div>
        </div>

        <div className="glass-card insight-card interactive" onClick={() => setCurrentTab('organizer')}>
          <div className="icon-container rose">
            <AlertOctagon size={20} />
          </div>
          <div className="insight-details">
            <h4>Large Files (&gt; 100MB)</h4>
            <p>{largeFiles.length} items ({formatBytes(largeSpace)})</p>
          </div>
        </div>
      </div>

      {/* Secondary Dashboard Grid */}
      <div className="grid-2">
        {/* Suggestion list */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h3 style={{ fontSize: '18px', marginBottom: '4px' }}>One-Click Cleanup Suggestions</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
              Aggregated suggestions optimized for risk classification.
            </p>
          </div>

          <div className="suggestions-grid">
            {suggestions.length === 0 ? (
              <div style={{ padding: '30px', textAlign: 'center', color: 'var(--text-muted)' }}>
                No active clutter suggestions. Everything looks neat!
              </div>
            ) : (
              suggestions.map((s) => (
                <div key={s.id} className="suggestion-item">
                  <div className="suggestion-meta">
                    <div className="suggestion-text">
                      <h4 style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>{s.title}</span>
                        <span className={`badge ${s.badge === 'High Value' ? 'badge-cyan' : s.badge === 'Recommended' ? 'badge-violet' : 'badge-emerald'}`}>
                          {s.badge}
                        </span>
                      </h4>
                      <p>{s.description}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div className="suggestion-stats">
                      <div className="suggestion-space">+{formatBytes(s.spaceSaved)}</div>
                      <div className="suggestion-count">{s.count} files</div>
                    </div>
                    <button 
                      onClick={() => handleApplySuggestion(s)} 
                      className="btn btn-secondary btn-small"
                      id={`btn-apply-suggestion-${s.id}`}
                    >
                      Optimize
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Large Files Alerts & Categories size */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {/* Category distribution visualizer */}
          <div className="glass-card">
            <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Clutter Categories Distribution</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {categories.map((c) => {
                const size = getCategorySize(c.key);
                const pct = ((size / maxCatSize) * 100).toFixed(1);
                
                return (
                  <div key={c.key} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
                      <span style={{ fontWeight: '600' }}>{c.label}</span>
                      <span style={{ color: 'var(--text-secondary)' }}>{formatBytes(size)}</span>
                    </div>
                    <div style={{ height: '6px', background: 'rgba(255,255,255,0.03)', borderRadius: '10px', overflow: 'hidden' }}>
                      <div 
                        style={{ 
                          height: '100%', 
                          background: c.color, 
                          width: `${size === 0 ? 0 : Math.max(parseFloat(pct), 2)}%`,
                          transition: 'width 0.4s ease-out' 
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Large Files Alerts List */}
          <div className="glass-card">
            <h3 style={{ fontSize: '18px', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertOctagon size={18} style={{ color: 'var(--accent-rose)' }} />
              <span>Heavyweight Storage Alerts</span>
            </h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '230px', overflowY: 'auto', paddingRight: '4px' }}>
              {largeFiles.length === 0 ? (
                <div style={{ color: 'var(--text-muted)', fontSize: '13px', padding: '10px', textAlign: 'center' }}>
                  No files over 100MB.
                </div>
              ) : (
                largeFiles.map((file) => (
                  <div 
                    key={file.id} 
                    style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      padding: '10px 12px',
                      background: 'rgba(255,255,255,0.01)',
                      border: '1px solid var(--border-color)',
                      borderRadius: 'var(--radius-sm)'
                    }}
                  >
                    <div style={{ minWidth: 0, flexGrow: 1, marginRight: '16px' }}>
                      <div className="file-name" style={{ fontSize: '13px' }}>{file.name}</div>
                      <div className="file-path" style={{ fontSize: '9px' }}>{file.path}</div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
                      <span className="badge badge-rose" style={{ fontSize: '10px' }}>{formatBytes(file.size)}</span>
                      <button 
                        onClick={() => queueForDelete(file.id)} 
                        className="btn btn-secondary btn-small"
                        style={{ padding: '4px 8px' }}
                      >
                        Queue Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
