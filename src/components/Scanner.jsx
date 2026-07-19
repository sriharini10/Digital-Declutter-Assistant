import React, { useState, useEffect, useRef } from 'react';
import { useDeclutter } from '../context/DeclutterContext';
import { Cpu, RotateCcw, ArrowRight, CheckCircle, Terminal } from 'lucide-react';

export default function Scanner() {
  const { 
    scanStatus, 
    scanProgress, 
    currentScanningFile, 
    startScan, 
    resetScan, 
    setCurrentTab,
    files
  } = useDeclutter();

  const [logHistory, setLogHistory] = useState([]);
  const logEndRef = useRef(null);

  // Stream scanning files into history when scanning is active
  useEffect(() => {
    if (scanStatus === 'scanning') {
      if (currentScanningFile) {
        setLogHistory(prev => [...prev.slice(-15), `[AI INDEXER] Indexed: ${currentScanningFile}`]);
      }
    } else if (scanStatus === 'idle') {
      setLogHistory([]);
    } else if (scanStatus === 'completed') {
      setLogHistory(prev => [
        ...prev,
        '---------------------------------------',
        `[SYSTEM] Scan finished successfully.`,
        `[AI MODEL] Sorted ${files.length} items into folders.`,
        `[DEDUPLICATOR] Analyzed hashes, active duplicates found.`,
        `[READY] Tap "Proceed to Dashboard" to review.`
      ]);
    }
  }, [currentScanningFile, scanStatus]);

  // Scroll to bottom of terminal log
  useEffect(() => {
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logHistory]);

  return (
    <div className="glass-card" style={{ maxWidth: '850px', margin: '0 auto', width: '100%' }} id="scanner-view">
      <div style={{ display: 'flex', gap: '14px', marginBottom: '30px', alignItems: 'center' }}>
        <div className="icon-container violet">
          <Cpu size={22} />
        </div>
        <div>
          <h2 style={{ fontSize: '22px' }}>AI-Powered File Scanner</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
            Metadata analysis and binary fingerprint scanning for files, screenshots, and downloads.
          </p>
        </div>
      </div>

      <div className="radar-wrapper">
        <div className="radar-circle">
          {scanStatus === 'scanning' && <div className="radar-sweep"></div>}
          <div className="radar-pulse-dot"></div>
          <div className="radar-pulse-dot-2"></div>
          
          <div className="donut-label">
            <span className="donut-val">
              {scanStatus === 'idle' ? '0%' : scanStatus === 'scanning' ? `${scanProgress}%` : '100%'}
            </span>
            <br />
            <span className="donut-txt" style={{ fontSize: '10px' }}>
              {scanStatus === 'idle' ? 'Pending' : scanStatus === 'scanning' ? 'Scanning' : 'Finished'}
            </span>
          </div>
        </div>

        {/* Progress bar */}
        {scanStatus !== 'idle' && (
          <div style={{ width: '100%', maxWidth: '500px', marginBottom: '30px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '8px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Overall Progress</span>
              <span style={{ fontWeight: '700', color: 'var(--accent-cyan)' }}>{scanProgress}%</span>
            </div>
            <div className="progress-bar-outer">
              <div className="progress-bar-inner" style={{ width: `${scanProgress}%` }}></div>
            </div>
          </div>
        )}

        {/* Terminal Log */}
        {scanStatus !== 'idle' && (
          <div style={{ width: '100%', maxWidth: '700px', marginBottom: '30px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '12px' }}>
              <Terminal size={14} />
              <span>Scanning Logs (Local Session)</span>
            </div>
            <div className="stream-log-container">
              {logHistory.map((log, idx) => (
                <div key={idx} className="stream-line">
                  {log}
                </div>
              ))}
              <div ref={logEndRef} />
              <div className="stream-log-overlay"></div>
            </div>
          </div>
        )}

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '16px' }}>
          {scanStatus === 'idle' && (
            <button onClick={startScan} className="btn btn-primary" id="btn-start-scan">
              <Cpu size={16} />
              <span>Start Device Scan</span>
            </button>
          )}

          {scanStatus === 'scanning' && (
            <button className="btn btn-secondary" disabled style={{ cursor: 'wait' }} id="btn-scanning-active">
              <span className="badge badge-cyan" style={{ marginRight: '6px', animation: 'pulse-dot 1.2s infinite' }}>Scan Active</span>
              <span>Analyzing Directories...</span>
            </button>
          )}

          {scanStatus === 'completed' && (
            <>
              <button onClick={() => setCurrentTab('dashboard')} className="btn btn-accent" id="btn-goto-dashboard">
                <span>Proceed to Dashboard</span>
                <ArrowRight size={16} />
              </button>
              
              <button onClick={startScan} className="btn btn-secondary" id="btn-rescan">
                <RotateCcw size={16} />
                <span>Re-scan</span>
              </button>
            </>
          )}

          {scanStatus !== 'idle' && (
            <button onClick={resetScan} className="btn btn-secondary" id="btn-reset-scan">
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
