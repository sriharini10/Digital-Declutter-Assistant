import React, { useState } from 'react';
import { useDeclutter } from '../context/DeclutterContext';
import { 
  FolderOpen, 
  Trash2, 
  ExternalLink,
  ChevronDown,
  ArrowRight,
  FileImage,
  FileText,
  Video,
  FileCode,
  Archive,
  MoreVertical,
  HelpCircle
} from 'lucide-react';

export default function FileOrganizer() {
  const { 
    files, 
    reviewBin,
    queueForDelete, 
    formatBytes, 
    changeCategory 
  } = useDeclutter();

  const [activeCategory, setActiveCategory] = useState('all');
  const [activeDropdownId, setActiveDropdownId] = useState(null);

  const categories = [
    { key: 'all', label: 'All Files' },
    { key: 'screenshots', label: 'Screenshots' },
    { key: 'memes', label: 'Memes' },
    { key: 'documents', label: 'Documents' },
    { key: 'work', label: 'Work Files' },
    { key: 'study', label: 'Study Materials' },
    { key: 'videos', label: 'Videos' },
    { key: 'temp', label: 'Temp Downloads' }
  ];

  // Helper to count files per category (excluding files already in review bin)
  const getCategoryCount = (catKey) => {
    if (catKey === 'all') {
      return files.filter(f => !reviewBin.includes(f.id)).length;
    }
    return files.filter(f => f.category === catKey && !reviewBin.includes(f.id)).length;
  };

  // Filter files based on selected category (excluding items in review bin)
  const filteredFiles = files.filter((f) => {
    if (reviewBin.includes(f.id)) return false;
    if (activeCategory === 'all') return true;
    return f.category === activeCategory;
  });

  const getFileIcon = (type, category) => {
    const size = 20;
    if (category === 'screenshots' || category === 'memes') {
      return <FileImage size={size} style={{ color: 'var(--accent-cyan)' }} />;
    }
    if (category === 'videos') {
      return <Video size={size} style={{ color: 'var(--accent-violet)' }} />;
    }
    if (type === 'zip' || type === 'rar' || type === 'tar') {
      return <Archive size={size} style={{ color: 'var(--accent-orange)' }} />;
    }
    if (type === 'js' || type === 'json' || type === 'css' || type === 'html') {
      return <FileCode size={size} style={{ color: 'var(--accent-emerald)' }} />;
    }
    return <FileText size={size} style={{ color: 'var(--text-secondary)' }} />;
  };

  const handleToggleDropdown = (e, fileId) => {
    e.stopPropagation();
    setActiveDropdownId((prev) => (prev === fileId ? null : fileId));
  };

  const handleMoveCategory = (fileId, newCat) => {
    changeCategory(fileId, newCat);
    setActiveDropdownId(null);
  };

  // Close dropdown on clicking elsewhere
  React.useEffect(() => {
    const closeAll = () => setActiveDropdownId(null);
    window.addEventListener('click', closeAll);
    return () => window.removeEventListener('click', closeAll);
  }, []);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} id="organizer-view">
      {/* Title */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>AI Smart Folders</h1>
          <p className="dashboard-subtitle">
            Files classified automatically by context, content headers, and visual layouts.
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs" id="organizer-filter-tabs">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => setActiveCategory(cat.key)}
            className={`filter-tab ${activeCategory === cat.key ? 'active' : ''}`}
            id={`filter-tab-${cat.key}`}
          >
            {cat.label}
            <span 
              style={{ 
                marginLeft: '8px', 
                fontSize: '11px', 
                opacity: 0.8,
                background: activeCategory === cat.key ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)',
                padding: '1px 5px',
                borderRadius: '8px'
              }}
            >
              {getCategoryCount(cat.key)}
            </span>
          </button>
        ))}
      </div>

      {/* File Grid */}
      {filteredFiles.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <FolderOpen size={40} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Folder Empty</h2>
          <p style={{ color: 'var(--text-secondary)' }}>
            There are no scanned files inside the "{categories.find(c => c.key === activeCategory).label}" smart folder.
          </p>
        </div>
      ) : (
        <div className="file-grid" id="organizer-file-grid">
          {filteredFiles.map((file) => (
            <div key={file.id} className="glass-card file-card" id={`file-card-${file.id}`}>
              <div>
                <div className="file-header">
                  <div className="file-icon">
                    {getFileIcon(file.type, file.category)}
                  </div>
                  
                  <div className="file-info">
                    <h4 className="file-name" title={file.name}>{file.name}</h4>
                    <p className="file-path" title={file.path}>{file.path}</p>
                  </div>

                  {/* Move dropdown toggle */}
                  <div style={{ marginLeft: 'auto', position: 'relative' }}>
                    <button
                      onClick={(e) => handleToggleDropdown(e, file.id)}
                      className="btn btn-secondary btn-small"
                      style={{ padding: '4px', background: 'transparent', border: 'none', color: 'var(--text-muted)' }}
                      aria-label="Move category dropdown"
                      id={`btn-dropdown-${file.id}`}
                    >
                      <MoreVertical size={16} />
                    </button>

                    {activeDropdownId === file.id && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '24px',
                          right: 0,
                          background: 'var(--bg-secondary)',
                          border: '1px solid var(--border-color)',
                          borderRadius: 'var(--radius-sm)',
                          boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                          zIndex: 10,
                          minWidth: 150,
                          padding: '6px 0'
                        }}
                      >
                        <div style={{ padding: '4px 10px', fontSize: '10px', color: 'var(--text-muted)', fontWeight: '700', textTransform: 'uppercase' }}>
                          Move Folder To:
                        </div>
                        {categories
                          .filter(c => c.key !== 'all' && c.key !== file.category)
                          .map(c => (
                            <button
                              key={c.key}
                              onClick={() => handleMoveCategory(file.id, c.key)}
                              style={{
                                display: 'block',
                                width: '100%',
                                padding: '6px 12px',
                                textAlign: 'left',
                                border: 'none',
                                background: 'transparent',
                                color: 'var(--text-secondary)',
                                fontSize: '12px',
                                cursor: 'pointer'
                              }}
                              className="dropdown-item-move"
                            >
                              {c.label}
                            </button>
                          ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="file-meta">
                  <span style={{ fontWeight: '700' }}>{formatBytes(file.size)}</span>
                  <span style={{ margin: '0 8px', color: 'var(--text-muted)' }}>|</span>
                  <span>{file.type.toUpperCase()} file</span>
                </div>

                {/* AI Rationale tag */}
                <div className="file-ai-tag">
                  {file.aiReason}
                </div>
              </div>

              {/* Action row */}
              <div className="file-actions">
                <button
                  onClick={() => queueForDelete(file.id)}
                  className="btn btn-outline-danger btn-small"
                  title="Queue for Deletion Review"
                  id={`btn-queue-delete-${file.id}`}
                >
                  <Trash2 size={13} />
                  <span>Queue Deletion</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
