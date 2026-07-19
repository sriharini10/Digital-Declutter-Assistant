import React from 'react';
import { useDeclutter } from '../context/DeclutterContext';
import { 
  Zap, 
  Target, 
  Activity, 
  Briefcase, 
  FolderLock, 
  Trash, 
  ShieldCheck,
  Search,
  Sparkles,
  ArrowRight,
  Database
} from 'lucide-react';

export default function InfoSection() {
  const { setCurrentTab, startScan, scanStatus } = useDeclutter();

  const handleLaunch = () => {
    setCurrentTab('scanner');
    if (scanStatus === 'idle') {
      startScan();
    }
  };

  const businessValues = [
    {
      icon: Database,
      title: 'Optimize Resources',
      desc: 'Saves storage expenses by cleaning gigabytes of duplicate files, uncompressed archives, and temporary download caches.',
      color: 'violet'
    },
    {
      icon: FolderLock,
      title: 'Data Safety & Privacy',
      desc: 'All operations execute locally in the client workspace. Safe confirmation checks ensure zero accidental data losses.',
      color: 'emerald'
    },
    {
      icon: Sparkles,
      title: 'Frictionless UX',
      desc: 'Designed with beautiful, interactive visualizations that turns boring file-system chores into an engaging, gamified experience.',
      color: 'cyan'
    }
  ];

  const steps = [
    { num: '01', title: 'Deep Scan', desc: 'Scan target directory structures and index file metadata.' },
    { num: '02', title: 'AI Classify', desc: 'Sort files into Screenshots, Memes, Work, and Study.' },
    { num: '03', title: 'Deduplicate', desc: 'Extract identical hash signatures to target copies.' },
    { num: '04', title: 'Staging Area', desc: 'Review cleanup recommendations inside the safe bin.' },
    { num: '05', title: 'Clean Space', desc: 'Confirm deletion to instantly reclaim gigabytes.' }
  ];

  return (
    <div className="pitch-container" id="pitch-container">
      {/* Hero Section */}
      <section className="pitch-hero">
        <div className="hackathon-badge">
          <Zap size={14} style={{ color: 'var(--accent-cyan)' }} />
          <span>Hackathon Demo Pitch</span>
        </div>
        
        <h1>
          Turn digital chaos into <br />
          <span>organized space in minutes.</span>
        </h1>
        
        <p className="pitch-tagline">
          An intelligent client-side utility that scans messy devices, sorts assets, highlights duplicate files, and recommends safe space-saving actions.
        </p>

        <div className="pitch-actions">
          <button 
            onClick={handleLaunch} 
            className="btn btn-primary"
            style={{ fontSize: '15px', padding: '14px 28px' }}
            id="cta-launch-scanner"
          >
            <span>Launch Scanner Engine</span>
            <ArrowRight size={18} />
          </button>
        </div>
      </section>

      {/* Concept Breakdown */}
      <section className="grid-2">
        <div className="glass-card">
          <div style={{ display: 'flex', gap: '14px', marginBottom: '16px' }}>
            <div className="icon-container rose">
              <Target size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '20px', marginBottom: '4px' }}>The Problem</h2>
              <span className="badge badge-rose">Device Bloat</span>
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.7' }}>
            Digital clutter is the modern equivalent of a messy room. Users accumulate hundreds of screenshots, installation wrappers (.msi/.exe), duplicate backup files, and meme photos. This leads to slowed operating systems, full storage notifications, cognitive exhaustion, and unsecured personal documents scattered across default folders.
          </p>
        </div>

        <div className="glass-card">
          <div style={{ display: 'flex', gap: '14px', marginBottom: '16px' }}>
            <div className="icon-container emerald">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h2 style={{ fontSize: '20px', marginBottom: '4px' }}>The Solution</h2>
              <span className="badge badge-emerald">Declutter AI</span>
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: '14px', lineHeight: '1.7' }}>
            Declutter.AI provides a fast, interactive engine that runs analytical checks. It automatically maps documents into contextual folders, identifies binary duplicate pairs using simulated hash matches, and flags unreferenced large files. Crucially, it puts safety first with a staged Review Bin—guaranteeing no files are touched without final authorization.
          </p>
        </div>
      </section>

      {/* Business Value */}
      <section>
        <h2 style={{ fontSize: '22px', marginBottom: '20px', textAlign: 'center' }}>Enterprise & User Value</h2>
        <div className="pitch-grid">
          {businessValues.map((val, idx) => {
            const Icon = val.icon;
            return (
              <div key={idx} className="glass-card value-card">
                <div className={`icon-container ${val.color}`}>
                  <Icon size={20} />
                </div>
                <h3>{val.title}</h3>
                <p>{val.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Workflow */}
      <section className="glass-card" style={{ padding: '36px' }}>
        <h2 style={{ fontSize: '22px', marginBottom: '8px', textAlign: 'center' }}>The Scanning Workflow</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '14px', textAlign: 'center', marginBottom: '40px' }}>
          A secure pipelines sequence processing file-system assets:
        </p>

        <div className="flow-step-wrapper">
          {steps.map((step, idx) => (
            <div key={idx} className="flow-step">
              <div className="flow-step-num">{step.num}</div>
              <h4 className="flow-step-title">{step.title}</h4>
              <p className="flow-step-desc">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
