import React, { createContext, useContext, useState, useEffect } from 'react';
import { sampleFiles } from '../data/sampleFiles';

const DeclutterContext = createContext();

export const useDeclutter = () => {
  const context = useContext(DeclutterContext);
  if (!context) {
    throw new Error('useDeclutter must be used within a DeclutterProvider');
  }
  return context;
};

export const DeclutterProvider = ({ children }) => {
  const [files, setFiles] = useState(sampleFiles);
  const [scanStatus, setScanStatus] = useState('idle'); // idle | scanning | completed
  const [scanProgress, setScanProgress] = useState(0);
  const [currentScanningFile, setCurrentScanningFile] = useState('');
  const [reviewBin, setReviewBin] = useState([]); // List of file IDs marked for deletion
  const [deletedFiles, setDeletedFiles] = useState([]); // Permanently deleted files list
  const [notifications, setNotifications] = useState([]);
  const [currentTab, setCurrentTab] = useState('info'); // info | dashboard | scanner | organizer | duplicates | review

  // Sound/Vibe triggers
  const addNotification = (message, type = 'success') => {
    const id = Date.now();
    setNotifications((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 4000);
  };

  const removeNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  // Simulating the AI scan process
  const startScan = () => {
    setScanStatus('scanning');
    setScanProgress(0);
    setReviewBin([]);
    // Restore files back to full list for rerun
    setFiles(sampleFiles);

    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.floor(Math.random() * 8) + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
        setScanStatus('completed');
        addNotification('System scan completed! AI categorization active.', 'success');
      }
      setScanProgress(progress);
      
      // Select a random file to show in the streaming scanning log
      const randomIndex = Math.floor(Math.random() * sampleFiles.length);
      setCurrentScanningFile(sampleFiles[randomIndex].path);
    }, 150);
  };

  const resetScan = () => {
    setScanStatus('idle');
    setScanProgress(0);
    setCurrentScanningFile('');
    setFiles(sampleFiles);
    setReviewBin([]);
    setDeletedFiles([]);
    addNotification('Scan state reset. All files restored.', 'info');
  };

  // Mark file for deletion (add to Review Bin)
  const queueForDelete = (fileId) => {
    const file = files.find(f => f.id === fileId);
    if (!file) return;

    if (!reviewBin.includes(fileId)) {
      setReviewBin((prev) => [...prev, fileId]);
      addNotification(`"${file.name}" added to review bin.`, 'warning');
    }
  };

  // Remove from Review Bin (Keep file)
  const restoreFile = (fileId) => {
    const file = files.find(f => f.id === fileId);
    if (!file) return;

    setReviewBin((prev) => prev.filter((id) => id !== fileId));
    addNotification(`Restored "${file.name}" from deletion list.`, 'info');
  };

  // Restore all files currently in review bin
  const restoreAll = () => {
    const count = reviewBin.length;
    if (count === 0) return;
    setReviewBin([]);
    addNotification(`Restored all ${count} files.`, 'info');
  };

  // Permanently delete a single file
  const deletePermanently = (fileId) => {
    const fileToDelete = files.find((f) => f.id === fileId);
    if (!fileToDelete) return;

    // Remove from files lists
    setFiles((prev) => prev.filter((f) => f.id !== fileId));
    setReviewBin((prev) => prev.filter((id) => id !== fileId));
    
    // Add to deletion history
    setDeletedFiles((prev) => [...prev, fileToDelete]);
    addNotification(`Permanently deleted "${fileToDelete.name}".`, 'success');
  };

  // Permanently delete multiple files
  const deleteGroupPermanently = (fileIds) => {
    const filesToDelete = files.filter((f) => fileIds.includes(f.id));
    if (filesToDelete.length === 0) return;

    setFiles((prev) => prev.filter((f) => !fileIds.includes(f.id)));
    setReviewBin((prev) => prev.filter((id) => !fileIds.includes(id)));
    setDeletedFiles((prev) => [...prev, ...filesToDelete]);

    const totalSavedSize = filesToDelete.reduce((sum, f) => sum + f.size, 0);
    const sizeFormatted = formatBytes(totalSavedSize);
    
    addNotification(`Cleaned up ${filesToDelete.length} files (${sizeFormatted} space freed).`, 'success');
  };

  // Clean all files in review bin
  const emptyReviewBin = () => {
    if (reviewBin.length === 0) return;
    deleteGroupPermanently(reviewBin);
  };

  // Change file's category manually
  const changeCategory = (fileId, newCategory) => {
    setFiles((prev) =>
      prev.map((f) => {
        if (f.id === fileId) {
          return {
            ...f,
            category: newCategory,
            aiReason: `Manually re-organized to ${newCategory.charAt(0).toUpperCase() + newCategory.slice(1)}.`
          };
        }
        return f;
      })
    );
    addNotification('File category updated.', 'info');
  };

  // --- Smart Suggestion Filters ---

  // Helper: check if file is duplicate (has another file in active list with same hash)
  const isDuplicateFile = (file) => {
    if (reviewBin.includes(file.id)) return false;
    return files.some((f) => f.hash === file.hash && f.id !== file.id && !reviewBin.includes(f.id));
  };

  // Group duplicates by hash
  const getDuplicateGroups = () => {
    const groups = {};
    files.forEach((f) => {
      if (reviewBin.includes(f.id)) return;
      if (!groups[f.hash]) {
        groups[f.hash] = [];
      }
      groups[f.hash].push(f);
    });

    // Return groups that have more than 1 file
    return Object.values(groups).filter((g) => g.length > 1);
  };

  // Stale downloads (older than 30 days, in temp or downloads simulated path)
  const getStaleDownloads = () => {
    const thresholdDate = new Date('2026-06-18T23:06:05'); // 30 days before current system time July 18, 2026
    return files.filter((f) => {
      if (reviewBin.includes(f.id)) return false;
      const fileDate = new Date(f.createdAt);
      return fileDate < thresholdDate && (f.category === 'temp' || f.path.includes('/Downloads'));
    });
  };

  // Large files (> 100MB)
  const getLargeFiles = () => {
    return files.filter((f) => {
      if (reviewBin.includes(f.id)) return false;
      return f.size >= 100000000; // 100 MB
    });
  };

  // Suggest cleanups one-click actions
  const getOneClickSuggestions = () => {
    const suggestions = [];

    // Duplicates suggestions: Suggest deleting the copies in Downloads, keeping the ones in Desktop/Documents
    const dupGroups = getDuplicateGroups();
    let dupPotentialCount = 0;
    let dupPotentialSize = 0;
    const dupIdsToClean = [];

    dupGroups.forEach((group) => {
      // Keep the one in documents/desktop/pictures if available, otherwise keep first one
      const sorted = [...group].sort((a, b) => {
        const scoreA = a.path.includes('/Documents') || a.path.includes('/Desktop') || a.path.includes('/Pictures') ? 2 : 1;
        const scoreB = b.path.includes('/Documents') || b.path.includes('/Desktop') || b.path.includes('/Pictures') ? 2 : 1;
        return scoreB - scoreA; // highest score first (the one we want to keep)
      });
      // Keep sorted[0], delete all others
      for (let i = 1; i < sorted.length; i++) {
        dupPotentialCount++;
        dupPotentialSize += sorted[i].size;
        dupIdsToClean.push(sorted[i].id);
      }
    });

    if (dupPotentialCount > 0) {
      suggestions.push({
        id: 'clean_duplicates',
        title: 'Redundant Duplicates',
        description: `Delete ${dupPotentialCount} redundant file copies scattered in downloads.`,
        spaceSaved: dupPotentialSize,
        count: dupPotentialCount,
        fileIds: dupIdsToClean,
        badge: 'High Value',
        icon: 'Copy'
      });
    }

    // Stale downloads suggestions
    const staleList = getStaleDownloads();
    const staleSize = staleList.reduce((sum, f) => sum + f.size, 0);
    if (staleList.length > 0) {
      suggestions.push({
        id: 'clean_stale',
        title: 'Stale Downloads',
        description: `Clean installers & temp archives unused for 30+ days.`,
        spaceSaved: staleSize,
        count: staleList.length,
        fileIds: staleList.map(f => f.id),
        badge: 'Recommended',
        icon: 'DownloadCloud'
      });
    }

    // Meme clutter (Old memes > 60 days)
    const oldMemes = files.filter(f => {
      if (reviewBin.includes(f.id)) return false;
      const fileDate = new Date(f.createdAt);
      const threshold = new Date('2026-05-18T23:06:05'); // 60 days
      return f.category === 'memes' && fileDate < threshold;
    });
    const memesSize = oldMemes.reduce((sum, f) => sum + f.size, 0);
    if (oldMemes.length > 0) {
      suggestions.push({
        id: 'clean_memes',
        title: 'Forgotten Memes',
        description: `Discard ${oldMemes.length} viral images downloaded months ago.`,
        spaceSaved: memesSize,
        count: oldMemes.length,
        fileIds: oldMemes.map(f => f.id),
        badge: 'Low Risk',
        icon: 'Image'
      });
    }

    return suggestions;
  };

  // Helper to format bytes
  const formatBytes = (bytes, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  return (
    <DeclutterContext.Provider
      value={{
        files,
        scanStatus,
        scanProgress,
        currentScanningFile,
        reviewBin,
        deletedFiles,
        notifications,
        currentTab,
        setCurrentTab,
        startScan,
        resetScan,
        queueForDelete,
        restoreFile,
        restoreAll,
        deletePermanently,
        deleteGroupPermanently,
        emptyReviewBin,
        changeCategory,
        getDuplicateGroups,
        getStaleDownloads,
        getLargeFiles,
        getOneClickSuggestions,
        formatBytes
      }}
    >
      {children}
    </DeclutterContext.Provider>
  );
};
