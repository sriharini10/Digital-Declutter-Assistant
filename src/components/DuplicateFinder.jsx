import React, { useState, useEffect } from 'react';
import { useDeclutter } from '../context/DeclutterContext';
import { Copy, Trash2, Calendar, FileText, CheckCircle, HelpCircle } from 'lucide-react';

export default function DuplicateFinder() {
  const { 
    getDuplicateGroups, 
    queueForDelete, 
    formatBytes, 
    setCurrentTab 
  } = useDeclutter();

  const [selectedIds, setSelectedIds] = useState([]);
  const [duplicateGroups, setDuplicateGroups] = useState([]);

  // Load duplicate groups
  useEffect(() => {
    const groups = getDuplicateGroups();
    setDuplicateGroups(groups);

    // Auto-select duplicates (copies) for deletion (leaving the recommended file to keep)
    const initialSelection = [];
    groups.forEach((group) => {
      // Keep the one in documents/desktop/pictures, otherwise first one
      const sorted = [...group].sort((a, b) => {
        const scoreA = a.path.includes('/Documents') || a.path.includes('/Desktop') || a.path.includes('/Pictures') ? 2 : 1;
        const scoreB = b.path.includes('/Documents') || b.path.includes('/Desktop') || b.path.includes('/Pictures') ? 2 : 1;
        return scoreB - scoreA;
      });
      // Select all others for deletion
      for (let i = 1; i < sorted.length; i++) {
        initialSelection.push(sorted[i].id);
      }
    });
    setSelectedIds(initialSelection);
  }, []); // Run on mount or when groups change

  const handleCheckboxToggle = (fileId) => {
    setSelectedIds((prev) =>
      prev.includes(fileId) ? prev.filter((id) => id !== fileId) : [...prev, fileId]
    );
  };

  const handleSelectAll = (groupIds) => {
    // Select all files in group (dangerous, user should keep one)
    setSelectedIds((prev) => {
      const filtered = prev.filter(id => !groupIds.includes(id));
      return [...filtered, ...groupIds];
    });
  };

  const handleSelectNone = (groupIds) => {
    setSelectedIds((prev) => prev.filter(id => !groupIds.includes(id)));
  };

  const handleAutoSelectRecommended = () => {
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
  };

  const handleQueueSelected = () => {
    if (selectedIds.length === 0) return;
    
    selectedIds.forEach((id) => {
      queueForDelete(id);
    });

    // Refresh groups in local state
    const remainingGroups = getDuplicateGroups();
    setDuplicateGroups(remainingGroups);
    setSelectedIds([]);
    setCurrentTab('review');
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  // Check if file is recommended to KEEP
  // Criteria: The sorted first element in the group
  const isRecommendedToKeep = (file, group) => {
    const sorted = [...group].sort((a, b) => {
      const scoreA = a.path.includes('/Documents') || a.path.includes('/Desktop') || a.path.includes('/Pictures') ? 2 : 1;
      const scoreB = b.path.includes('/Documents') || b.path.includes('/Desktop') || b.path.includes('/Pictures') ? 2 : 1;
      return scoreB - scoreA;
    });
    return sorted[0].id === file.id;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} id="duplicates-view">
      {/* Title */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Identical Duplicate Finder</h1>
          <p className="dashboard-subtitle">
            Find files with exact matching binary fingerprints. Keep the master copy, clear the noise.
          </p>
        </div>
        
        {selectedIds.length > 0 && (
          <button onClick={handleQueueSelected} className="btn btn-danger" id="btn-queue-duplicates">
            <Trash2 size={16} />
            <span>Stash Selected for Review ({selectedIds.length})</span>
          </button>
        )}
      </div>

      {duplicateGroups.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <CheckCircle size={40} style={{ color: 'var(--accent-emerald)', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Clean System Fingerprint</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            Zero identical duplicate files were detected in active directory spaces. Nice job!
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Top Bar Quick Controls */}
          <div className="glass-card" style={{ padding: '16px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
              Detected <strong style={{ color: 'var(--text-primary)' }}>{duplicateGroups.length} duplicate groups</strong>.
            </span>
            <button onClick={handleAutoSelectRecommended} className="btn btn-secondary btn-small">
              Reset Selections to Auto-Recommended
            </button>
          </div>

          {/* Duplicate Groups List */}
          {duplicateGroups.map((group, groupIdx) => {
            const size = group[0].size;
            const hash = group[0].hash;
            const extension = group[0].type;
            const totalSavedInGroup = size * (group.length - 1);
            const groupFileIds = group.map(f => f.id);

            return (
              <div key={hash} className="duplicate-group-box">
                <div className="duplicate-group-header">
                  <div className="duplicate-group-title">
                    <span className="badge badge-violet">{extension.toUpperCase()}</span>
                    <span>Hash Signature: <strong style={{ fontFamily: 'monospace' }}>{hash.substring(2)}</strong></span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>(Files: {group.length})</span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span style={{ fontSize: '12px', color: 'var(--accent-cyan)', marginRight: '10px' }}>
                      Potential reclaim: {formatBytes(totalSavedInGroup)}
                    </span>
                    <button 
                      onClick={() => handleSelectAll(groupFileIds)} 
                      className="btn btn-secondary btn-small"
                      style={{ padding: '2px 8px', fontSize: '10px' }}
                    >
                      Select All
                    </button>
                    <button 
                      onClick={() => handleSelectNone(groupFileIds)} 
                      className="btn btn-secondary btn-small"
                      style={{ padding: '2px 8px', fontSize: '10px' }}
                    >
                      Deselect
                    </button>
                  </div>
                </div>

                <div className="duplicate-grid">
                  {group.map((file) => {
                    const isKeep = isRecommendedToKeep(file, group);
                    const isChecked = selectedIds.includes(file.id);
                    
                    return (
                      <div 
                        key={file.id} 
                        className={`duplicate-item-card ${isChecked ? 'to-delete' : isKeep ? 'to-keep' : ''}`}
                      >
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                            <div className="duplicate-item-label">
                              {isKeep ? (
                                <span className="badge badge-emerald" style={{ fontSize: '9px' }}>Recommended Keep</span>
                              ) : (
                                <span className="badge badge-rose" style={{ fontSize: '9px' }}>Duplicate Copy</span>
                              )}
                            </div>
                            
                            {/* Checkbox for custom staging */}
                            <label style={{ display: 'inline-flex', alignItems: 'center', cursor: 'pointer' }}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => handleCheckboxToggle(file.id)}
                                style={{ 
                                  width: '18px', 
                                  height: '18px', 
                                  accentColor: 'var(--accent-rose)', 
                                  cursor: 'pointer' 
                                }}
                                id={`check-dup-${file.id}`}
                              />
                            </label>
                          </div>

                          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginTop: '10px' }}>
                            <div className="file-icon" style={{ color: isKeep ? 'var(--accent-emerald)' : 'var(--text-secondary)' }}>
                              <FileText size={24} />
                            </div>
                            <div className="file-info">
                              <div className="file-name" title={file.name}>{file.name}</div>
                              <div className="file-path" title={file.path}>{file.path}</div>
                            </div>
                          </div>
                        </div>

                        <div 
                          style={{ 
                            marginTop: '20px', 
                            display: 'flex', 
                            justifyContent: 'space-between', 
                            fontSize: '12px',
                            color: 'var(--text-secondary)',
                            borderTop: '1px solid var(--border-color)',
                            paddingTop: '10px'
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                            <Calendar size={12} />
                            {formatDate(file.createdAt)}
                          </span>
                          <span style={{ fontWeight: '700' }}>{formatBytes(file.size)}</span>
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
