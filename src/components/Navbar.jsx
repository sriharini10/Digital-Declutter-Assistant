import React, { useState } from 'react';
import { useDeclutter } from '../context/DeclutterContext';
import { 
  BarChart2, 
  FolderOpen, 
  Copy, 
  Trash2, 
  Info, 
  ShieldAlert, 
  Cpu, 
  Menu, 
  X,
  Zap
} from 'lucide-react';

export default function Navbar() {
  const { currentTab, setCurrentTab, reviewBin, scanStatus } = useDeclutter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { id: 'info', label: 'Pitch & Concept', icon: Info },
    { id: 'scanner', label: 'Smart File Scanner', icon: Cpu, statusText: scanStatus === 'completed' ? 'Ready' : scanStatus === 'scanning' ? 'Active' : 'Start' },
    { id: 'dashboard', label: 'Space Dashboard', icon: BarChart2, disabled: scanStatus !== 'completed' },
    { id: 'organizer', label: 'AI Smart Folders', icon: FolderOpen, disabled: scanStatus !== 'completed' },
    { id: 'duplicates', label: 'Duplicate Finder', icon: Copy, disabled: scanStatus !== 'completed' },
    { id: 'review', label: 'Review & Action', icon: Trash2, badge: reviewBin.length, highlight: reviewBin.length > 0 }
  ];

  const handleTabClick = (tabId, isDisabled) => {
    if (isDisabled) return;
    setCurrentTab(tabId);
    setMobileMenuOpen(false);
  };

  const getActiveText = () => {
    const activeItem = navItems.find(item => item.id === currentTab);
    return activeItem ? activeItem.label : 'Declutter Assistant';
  };

  return (
    <>
      {/* Mobile Top bar */}
      <div className="mobile-nav-bar" id="mobile-nav-bar">
        <div className="sidebar-logo">
          <Zap size={20} className="sidebar-logo-icon" />
          <span className="sidebar-logo-text">Declutter.AI</span>
        </div>
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
          className="btn btn-secondary btn-small"
          style={{ padding: '8px' }}
          aria-label="Toggle Navigation Menu"
        >
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar Panel */}
      <aside className={`sidebar ${mobileMenuOpen ? 'open' : ''}`} id="sidebar-navigation">
        <div>
          <div className="sidebar-logo">
            <Zap size={24} className="sidebar-logo-icon" />
            <span className="sidebar-logo-text">Declutter.AI</span>
          </div>

          <nav className="nav-links">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentTab === item.id;
              const isDisabled = item.disabled;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleTabClick(item.id, isDisabled)}
                  className={`nav-link ${isActive ? 'active' : ''}`}
                  disabled={isDisabled}
                  style={{
                    opacity: isDisabled ? 0.35 : 1,
                    cursor: isDisabled ? 'not-allowed' : 'pointer',
                    width: '100%',
                    border: 'none',
                    display: 'flex',
                    alignItems: 'center'
                  }}
                  title={isDisabled ? 'Please complete scanning first' : ''}
                  id={`nav-tab-${item.id}`}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  
                  {item.badge !== undefined && item.badge > 0 && (
                    <span className="badge-count" style={{ backgroundColor: item.highlight ? 'var(--accent-rose)' : 'rgba(255,255,255,0.08)' }}>
                      {item.badge}
                    </span>
                  )}
                  {item.statusText && (
                    <span 
                      className={`badge ${
                        scanStatus === 'completed' ? 'badge-emerald' : 
                        scanStatus === 'scanning' ? 'badge-cyan' : 'badge-violet'
                      }`} 
                      style={{ marginLeft: 'auto', fontSize: '9px', padding: '2px 6px' }}
                    >
                      {item.statusText}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div className="trust-badge" id="trust-badge">
            <ShieldAlert size={20} />
            <div>
              <p style={{ fontWeight: '700', color: 'var(--text-primary)', marginBottom: '2px' }}>Staged Actions</p>
              <p>Nothing is deleted without your final approval. Confirmed files are sent to a review staging directory.</p>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
