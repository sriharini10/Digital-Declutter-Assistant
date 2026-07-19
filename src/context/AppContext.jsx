import React, { createContext, useContext, useState, useEffect } from 'react';
import { api } from '../services/api';
import toast from 'react-hot-toast';

const AppContext = createContext();

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [files, setFiles] = useState([]);
  const [scanStatus, setScanStatus] = useState('idle'); // idle | scanning | completed
  const [scanProgress, setScanProgress] = useState(0);
  const [currentScanningFile, setCurrentScanningFile] = useState('');
  const [reviewBin, setReviewBin] = useState([]);
  const [deletedHistory, setDeletedHistory] = useState([]);
  const [settings, setSettings] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  // Load initial settings and active session
  useEffect(() => {
    const initializeSession = async () => {
      try {
        const currentUser = api.auth.getCurrentUser();
        const initialSettings = api.settings.get();
        setSettings(initialSettings);
        
        if (currentUser) {
          setUser(currentUser);
          const allFiles = await api.files.getAll();
          setFiles(allFiles);
        }
      } catch (err) {
        console.error('Failed to initialize session', err);
      } finally {
        setIsLoading(false);
      }
    };
    initializeSession();
  }, []);

  const handleLogin = async (email, password) => {
    const session = await api.auth.login(email, password);
    setUser(session);
    const allFiles = await api.files.getAll();
    setFiles(allFiles);
    setReviewBin([]);
    setScanStatus('idle');
    toast.success(`Welcome back, ${session.name}!`);
    return session;
  };

  const handleRegister = async (name, email, password) => {
    const session = await api.auth.register(name, email, password);
    setUser(session);
    const allFiles = await api.files.getAll();
    setFiles(allFiles);
    setReviewBin([]);
    setScanStatus('idle');
    toast.success(`Welcome to Declutter.AI, ${name}!`);
    return session;
  };

  const handleLogout = async () => {
    await api.auth.logout();
    setUser(null);
    setFiles([]);
    setReviewBin([]);
    setScanStatus('idle');
    toast.success('Logged out successfully.');
  };

  const handleUpdateProfile = async (name, avatar) => {
    const updated = await api.auth.updateProfile(name, avatar);
    setUser(updated);
    toast.success('Profile updated successfully.');
  };

  // Directory Scan Simulation
  const startDirectoryScan = () => {
    setScanStatus('scanning');
    setScanProgress(0);
    setReviewBin([]);

    // Reset local files from master copies first to simulate fresh analysis
    api.files.resetDatabase();
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 8) + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        
        // Finalize
        api.files.getAll().then(allFiles => {
          setFiles(allFiles);
          setScanStatus('completed');
          toast.success('System scanning diagnostics finished!');
        });
      }
      setScanProgress(progress);
      
      // Pick a random directory file trace to stream in the radar logger
      if (files.length > 0) {
        const randomIndex = Math.floor(Math.random() * files.length);
        setCurrentScanningFile(files[randomIndex].path);
      } else {
        setCurrentScanningFile(`C:/Users/Guest/Downloads/item_${progress}.tmp`);
      }
    }, 150);
  };

  const resetScanState = () => {
    setScanStatus('idle');
    setScanProgress(0);
    setCurrentScanningFile('');
    setReviewBin([]);
    const resetFiles = api.files.resetDatabase();
    setFiles(resetFiles);
    toast.success('Scan state reset. Demo files restored.');
  };

  // Staging controls
  const stageForCleanup = (fileId) => {
    if (!reviewBin.includes(fileId)) {
      setReviewBin(prev => [...prev, fileId]);
      toast('File staged for cleanup review.', { icon: '📥' });
    }
  };

  const restoreFromStaging = (fileId) => {
    setReviewBin(prev => prev.filter(id => id !== fileId));
    toast('Removed from staging list.', { icon: '↩️' });
  };

  const restoreAllStaged = () => {
    const count = reviewBin.length;
    setReviewBin([]);
    toast.success(`Restored ${count} staged files.`);
  };

  // Permanent Delete
  const purgeStagedFiles = async () => {
    const targetIds = [...reviewBin];
    if (targetIds.length === 0) return;

    // Fetch details for historical space totals prior to purging
    const itemsToDelete = files.filter(f => targetIds.includes(f.id));
    const sizeSaved = itemsToDelete.reduce((sum, f) => sum + f.size, 0);

    await api.files.deleteMany(targetIds);
    setReviewBin([]);
    
    // Update local files state
    setFiles(prev => prev.filter(f => !targetIds.includes(f.id)));
    // Add to history
    setDeletedHistory(prev => [...prev, ...itemsToDelete]);
    
    toast.success(`Deduplicated ${targetIds.length} files. Saved ${formatBytes(sizeSaved)}.`);
  };

  // Change category manually
  const changeFileCategory = async (fileId, newCategory) => {
    await api.files.updateCategory(fileId, newCategory);
    setFiles(prev => prev.map(f => {
      if (f.id === fileId) {
        return {
          ...f,
          category: newCategory,
          aiReason: `Manually categorized to ${newCategory}`
        };
      }
      return f;
    }));
    toast.success(`Category updated.`);
  };

  // Update general preferences
  const handleUpdateSettings = (newSettings) => {
    const updated = api.settings.update(newSettings);
    setSettings(updated);
    toast.success('Settings saved.');
  };

  // Storage Formatting helper
  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <AppContext.Provider
      value={{
        user,
        files,
        scanStatus,
        scanProgress,
        currentScanningFile,
        reviewBin,
        deletedHistory,
        settings,
        isLoading,
        handleLogin,
        handleRegister,
        handleLogout,
        handleUpdateProfile,
        startDirectoryScan,
        resetScanState,
        stageForCleanup,
        restoreFromStaging,
        restoreAllStaged,
        purgeStagedFiles,
        changeFileCategory,
        handleUpdateSettings,
        formatBytes
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
