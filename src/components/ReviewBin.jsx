import React from 'react';
import { useDeclutter } from '../context/DeclutterContext';
import { 
  ShieldCheck, 
  Trash2, 
  RotateCcw, 
  AlertCircle,
  FileText,
  Trash
} from 'lucide-react';

export default function ReviewBin() {
  const { 
    files, 
    reviewBin, 
    restoreFile, 
    restoreAll, 
    deletePermanently, 
    emptyReviewBin, 
    formatBytes 
  } = useDeclutter();

  // Find files in review bin
  const stagedFiles = files.filter((f) => reviewBin.includes(f.id));

  // Compute total space locked in staging
  const stagedSpace = stagedFiles.reduce((sum, f) => sum + f.size, 0);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }} id="review-bin-view">
      {/* Title */}
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Review & Cleanup Center</h1>
          <p className="dashboard-subtitle">
            Staged items awaiting authorization. Review matches prior to physical device disk release.
          </p>
        </div>

        {stagedFiles.length > 0 && (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button onClick={restoreAll} className="btn btn-secondary" id="btn-restore-all">
              <RotateCcw size={16} />
              <span>Restore All</span>
            </button>
            <button onClick={emptyReviewBin} className="btn btn-danger" id="btn-purge-all">
              <Trash2 size={16} />
              <span>Permanently Delete All</span>
            </button>
          </div>
        )}
      </div>

      {/* Trust reassurance banner */}
      <div className="review-bin-banner" id="review-safety-banner">
        <div className="review-bin-banner-icon">
          <ShieldCheck size={28} />
        </div>
        <div className="review-bin-banner-text">
          <h3>Local Isolation Staging Active</h3>
          <p>
            No filesystem data is touched. Files queued below are isolated in local application memory states. Deletions require explicit double confirmation and are executed safely.
          </p>
        </div>
      </div>

      {stagedFiles.length === 0 ? (
        <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
          <ShieldCheck size={44} style={{ color: 'var(--accent-emerald)', marginBottom: '16px' }} />
          <h2 style={{ fontSize: '20px', marginBottom: '8px' }}>Staging Bin Clear</h2>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '450px', margin: '0 auto' }}>
            There are no files queued for deletion. Explore the Dashboard or Duplicate Finder to stage unwanted files.
          </p>
        </div>
      ) : (
        <div className="glass-card" style={{ padding: 0, overflow: 'hidden' }}>
          {/* Table list */}
          <div className="review-table-container">
            <table className="review-table">
              <thead>
                <tr>
                  <th>File Name & Path</th>
                  <th>Classification</th>
                  <th>File Size</th>
                  <th style={{ textAlign: 'right' }}>Staged Actions</th>
                </tr>
              </thead>
              <tbody>
                {stagedFiles.map((file) => (
                  <tr key={file.id} id={`staged-row-${file.id}`}>
                    <td>
                      <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                        <div style={{ color: 'var(--text-secondary)' }}>
                          <FileText size={18} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontWeight: '600', fontSize: '14px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '350px' }}>
                            {file.name}
                          </div>
                          <div style={{ fontFamily: 'monospace', fontSize: '10px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '400px' }}>
                            {file.path}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className={`badge badge-${
                        file.category === 'screenshots' ? 'cyan' : 
                        file.category === 'memes' ? 'rose' : 
                        file.category === 'work' ? 'emerald' : 
                        file.category === 'study' ? 'orange' : 'violet'
                      }`}>
                        {file.category}
                      </span>
                    </td>
                    <td style={{ fontWeight: '700', fontSize: '13px' }}>
                      {formatBytes(file.size)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          onClick={() => restoreFile(file.id)}
                          className="btn btn-secondary btn-small"
                          style={{ padding: '6px 10px', fontSize: '11px' }}
                          title="Remove from Deletion Queue"
                          id={`btn-restore-file-${file.id}`}
                        >
                          <RotateCcw size={12} style={{ marginRight: '4px' }} />
                          Restore
                        </button>
                        <button
                          onClick={() => deletePermanently(file.id)}
                          className="btn btn-outline-danger btn-small"
                          style={{ padding: '6px 10px', fontSize: '11px' }}
                          title="Delete Permanently"
                          id={`btn-delete-perm-${file.id}`}
                        >
                          <Trash size={12} style={{ marginRight: '4px' }} />
                          Purge
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Table summary footer */}
          <div 
            style={{ 
              padding: '20px 24px', 
              background: 'rgba(255,255,255,0.01)', 
              borderTop: '1px solid var(--border-color)', 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center' 
            }}
          >
            <span style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
              Staged: <strong style={{ color: 'var(--text-primary)' }}>{stagedFiles.length} files</strong>
            </span>
            <span style={{ fontSize: '14px', color: 'var(--accent-cyan)', fontWeight: '700' }}>
              Potential savings: {formatBytes(stagedSpace)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
