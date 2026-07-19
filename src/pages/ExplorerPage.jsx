import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Grid, 
  List, 
  Search, 
  Filter, 
  Trash2, 
  FileText, 
  Image, 
  Video, 
  ChevronLeft, 
  ChevronRight,
  Eye,
  X,
  TrendingDown,
  Archive,
  FileCode
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function ExplorerPage() {
  const { 
    files, 
    reviewBin, 
    stageForCleanup, 
    changeFileCategory, 
    formatBytes 
  } = useApp();

  const [viewMode, setViewMode] = useState('grid'); // grid | list
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest'); // newest | oldest | size-desc | size-asc | name-az | name-za
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedFile, setSelectedFile] = useState(null);

  const itemsPerPage = 8;

  const categories = [
    { key: 'all', label: 'All Files' },
    { key: 'screenshots', label: 'Screenshots' },
    { key: 'memes', label: 'Memes' },
    { key: 'documents', label: 'Documents' },
    { key: 'work', label: 'Work' },
    { key: 'study', label: 'Study' },
    { key: 'videos', label: 'Videos' },
    { key: 'temp', label: 'Temp Cache' }
  ];

  // Filter out files already staged for deletion to keep explorer focused
  const activeFiles = files.filter(f => !reviewBin.includes(f.id));

  // Category & search filter
  const filteredFiles = activeFiles.filter((f) => {
    const matchesCategory = categoryFilter === 'all' || f.category === categoryFilter;
    const matchesSearch = f.name.toLowerCase().includes(search.toLowerCase()) || 
                          f.path.toLowerCase().includes(search.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // Sort
  const sortedFiles = [...filteredFiles].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
    if (sortBy === 'oldest') return new Date(a.createdAt) - new Date(b.createdAt);
    if (sortBy === 'size-desc') return b.size - a.size;
    if (sortBy === 'size-asc') return a.size - b.size;
    if (sortBy === 'name-az') return a.name.localeCompare(b.name);
    if (sortBy === 'name-za') return b.name.localeCompare(a.name);
    return 0;
  });

  // Pagination
  const totalPages = Math.max(1, Math.ceil(sortedFiles.length / itemsPerPage));
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const paginatedFiles = sortedFiles.slice(indexOfFirstItem, indexOfLastItem);

  const handlePageChange = (pageNum) => {
    if (pageNum >= 1 && pageNum <= totalPages) {
      setCurrentPage(pageNum);
    }
  };

  const getFileIcon = (category, type) => {
    const size = 20;
    if (category === 'screenshots' || category === 'memes') {
      return <Image className="text-emerald-500" size={size} />;
    }
    if (category === 'videos') {
      return <Video className="text-indigo-500" size={size} />;
    }
    if (type === 'zip' || type === 'rar' || type === 'tar') {
      return <Archive className="text-amber-500" size={size} />;
    }
    if (type === 'js' || type === 'json' || type === 'css') {
      return <FileCode className="text-blue-500" size={size} />;
    }
    return <FileText className="text-slate-400" size={size} />;
  };

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="space-y-6 animate-fade-in" id="explorer-page">
      
      {/* Header */}
      <div className="flex justify-between items-center flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold font-display tracking-tight font-display">Smart File Explorer</h1>
          <p className="text-sm text-slate-500 dark:text-dark-textSecondary mt-1">
            Browse, inspect, and organize files with visual AI categorization overlays.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex bg-slate-100 dark:bg-dark-surface border border-slate-200 dark:border-dark-border p-1 rounded-xl">
          <button
            onClick={() => setViewMode('grid')}
            className={`p-2 rounded-lg transition-all ${
              viewMode === 'grid' 
                ? 'bg-white dark:bg-dark-surfaceHover shadow text-emerald-500' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
            aria-label="Grid View"
          >
            <Grid size={18} />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`p-2 rounded-lg transition-all ${
              viewMode === 'list' 
                ? 'bg-white dark:bg-dark-surfaceHover shadow text-emerald-500' 
                : 'text-slate-400 hover:text-slate-600'
            }`}
            aria-label="List View"
          >
            <List size={18} />
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Search */}
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-dark-textSecondary" />
          <input
            type="text"
            placeholder="Search filenames..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }}
            className="w-full bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-xl py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        {/* Sorting Dropdown */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="w-full bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-xl py-2.5 px-4 text-sm focus:outline-none focus:border-emerald-500 transition-colors appearance-none cursor-pointer"
          >
            <option value="newest">Sort by: Newest First</option>
            <option value="oldest">Sort by: Oldest First</option>
            <option value="size-desc">Sort by: Size (Large &rarr; Small)</option>
            <option value="size-asc">Sort by: Size (Small &rarr; Large)</option>
            <option value="name-az">Sort by: Name (A-Z)</option>
            <option value="name-za">Sort by: Name (Z-A)</option>
          </select>
        </div>

        {/* Custom Category selection info */}
        <div className="flex items-center justify-end text-xs font-semibold text-slate-400 dark:text-dark-textSecondary">
          Showing {filteredFiles.length} of {activeFiles.length} scanned items
        </div>
      </div>

      {/* Category Pills Slider */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {categories.map((cat) => (
          <button
            key={cat.key}
            onClick={() => { setCategoryFilter(cat.key); setCurrentPage(1); }}
            className={`px-4.5 py-2 rounded-full text-xs font-bold transition-all border whitespace-nowrap ${
              categoryFilter === cat.key
                ? 'bg-emerald-500 hover:bg-emerald-600 border-emerald-500 text-white shadow-md shadow-emerald-500/10'
                : 'bg-white dark:bg-dark-surface hover:bg-slate-50 dark:hover:bg-dark-surfaceHover border-slate-200 dark:border-dark-border text-slate-600 dark:text-dark-textSecondary'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Files Display Container */}
      {paginatedFiles.length === 0 ? (
        <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-16 text-center">
          <p className="text-sm font-semibold text-slate-400">No items match your filter rules.</p>
        </div>
      ) : viewMode === 'grid' ? (
        // Grid View
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {paginatedFiles.map((file) => (
            <motion.div
              layoutId={`card-${file.id}`}
              key={file.id}
              className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl p-5 flex flex-col justify-between h-48 hover:shadow-lg transition-all duration-300 relative group"
            >
              <div>
                <div className="flex justify-between items-start">
                  <div className="w-10 h-10 rounded-lg bg-slate-50 dark:bg-dark-surfaceHover flex items-center justify-center border border-slate-100 dark:border-dark-border">
                    {getFileIcon(file.category, file.type)}
                  </div>
                  
                  <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400 dark:text-dark-textSecondary">
                    {file.type}
                  </span>
                </div>

                <div className="mt-4">
                  <h4 className="text-sm font-bold truncate pr-6 text-slate-800 dark:text-dark-textPrimary font-display" title={file.name}>
                    {file.name}
                  </h4>
                  <p className="text-[10px] text-slate-400 dark:text-dark-textSecondary truncate font-mono mt-0.5">
                    {file.path}
                  </p>
                </div>
              </div>

              <div className="flex justify-between items-center mt-4 border-t border-slate-100 dark:border-dark-border pt-3">
                <span className="text-xs font-bold text-slate-700 dark:text-dark-textPrimary">
                  {formatBytes(file.size)}
                </span>
                
                <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => setSelectedFile(file)}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-dark-surfaceHover dark:hover:bg-dark-border rounded-lg text-slate-500 dark:text-dark-textSecondary transition-colors"
                    title="Inspect file"
                  >
                    <Eye size={14} />
                  </button>
                  <button
                    onClick={() => stageForCleanup(file.id)}
                    className="p-1.5 bg-red-500/10 hover:bg-red-500/20 rounded-lg text-red-500 transition-colors border border-red-500/10"
                    title="Stage for clean"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        // List View
        <div className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 dark:border-dark-border bg-slate-50/50 dark:bg-dark-surfaceHover/10">
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display">File Name</th>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Path</th>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Category</th>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Size</th>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display">Created</th>
                  <th className="p-4 text-xs font-bold uppercase tracking-wider text-slate-400 font-display text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFiles.map((file) => (
                  <tr 
                    key={file.id} 
                    className="border-b border-slate-100 dark:border-dark-border hover:bg-slate-50/50 dark:hover:bg-dark-surfaceHover/30 transition-colors"
                  >
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {getFileIcon(file.category, file.type)}
                        <span className="text-sm font-bold text-slate-800 dark:text-dark-textPrimary max-w-[200px] truncate" title={file.name}>
                          {file.name}
                        </span>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-xs font-mono text-slate-400 truncate max-w-[240px] block" title={file.path}>
                        {file.path}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                        file.category === 'screenshots' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20' :
                        file.category === 'memes' ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' :
                        file.category === 'work' ? 'bg-blue-500/10 text-blue-500 border-blue-500/20' :
                        file.category === 'study' ? 'bg-amber-500/10 text-amber-500 border-amber-500/20' :
                        'bg-slate-500/10 text-slate-500 border-slate-500/20'
                      }`}>
                        {file.category}
                      </span>
                    </td>
                    <td className="p-4 text-sm font-bold text-slate-700 dark:text-dark-textPrimary">
                      {formatBytes(file.size)}
                    </td>
                    <td className="p-4 text-xs text-slate-500 dark:text-dark-textSecondary">
                      {formatDate(file.createdAt)}
                    </td>
                    <td className="p-4 text-right">
                      <div className="inline-flex gap-2">
                        <button
                          onClick={() => setSelectedFile(file)}
                          className="p-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-dark-surfaceHover dark:hover:bg-dark-border text-slate-500 dark:text-dark-textSecondary rounded-lg transition-colors"
                        >
                          <Eye size={14} />
                        </button>
                        <button
                          onClick={() => stageForCleanup(file.id)}
                          className="p-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors border border-red-500/10"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Pagination component */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 dark:border-dark-border pt-4">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-xl text-xs font-bold text-slate-500 dark:text-dark-textSecondary hover:bg-slate-50 disabled:opacity-40 transition-colors"
          >
            <ChevronLeft size={16} />
            <span>Prev</span>
          </button>
          
          <span className="text-xs font-semibold text-slate-400 dark:text-dark-textSecondary">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-xl text-xs font-bold text-slate-500 dark:text-dark-textSecondary hover:bg-slate-50 disabled:opacity-40 transition-colors"
          >
            <span>Next</span>
            <ChevronRight size={16} />
          </button>
        </div>
      )}

      {/* File Details overlay / Modal */}
      <AnimatePresence>
        {selectedFile && (
          <div className="fixed inset-0 bg-slate-900/60 dark:bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white dark:bg-dark-surface border border-slate-200 dark:border-dark-border rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl p-6 relative"
            >
              <button
                onClick={() => setSelectedFile(null)}
                className="absolute top-4 right-4 p-1.5 hover:bg-slate-100 dark:hover:bg-dark-surfaceHover text-slate-400 rounded-lg"
                aria-label="Close modal"
              >
                <X size={18} />
              </button>

              <div className="flex gap-4 items-start border-b border-slate-100 dark:border-dark-border pb-4 mb-5">
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-dark-surfaceHover flex items-center justify-center border border-slate-100 dark:border-dark-border flex-shrink-0">
                  {getFileIcon(selectedFile.category, selectedFile.type)}
                </div>
                <div className="min-w-0">
                  <h3 className="text-lg font-bold font-display truncate text-slate-800 dark:text-dark-textPrimary">
                    {selectedFile.name}
                  </h3>
                  <span className="text-xs font-bold font-mono text-slate-400 dark:text-dark-textSecondary">
                    {selectedFile.type.toUpperCase()} • {formatBytes(selectedFile.size)}
                  </span>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <span className="text-slate-400 dark:text-dark-textSecondary font-bold block uppercase tracking-wider mb-1">
                    System Location Path
                  </span>
                  <p className="font-mono bg-slate-50 dark:bg-dark-surfaceHover p-3 rounded-xl border border-slate-100 dark:border-dark-border select-all word-break break-all">
                    {selectedFile.path}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-400 dark:text-dark-textSecondary font-bold block uppercase tracking-wider mb-1">
                      Created Date
                    </span>
                    <p className="font-bold text-slate-700 dark:text-dark-textPrimary">
                      {formatDate(selectedFile.createdAt)}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-400 dark:text-dark-textSecondary font-bold block uppercase tracking-wider mb-1">
                      Category Folder
                    </span>
                    <select
                      value={selectedFile.category}
                      onChange={(e) => handleMoveCategory(selectedFile.id, e.target.value)}
                      className="bg-white dark:bg-dark-surfaceHover border border-slate-200 dark:border-dark-border rounded-lg py-1 px-2.5 font-bold text-emerald-500 focus:outline-none cursor-pointer"
                    >
                      {categories.filter(c => c.key !== 'all').map(c => (
                        <option key={c.key} value={c.key}>{c.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <span className="text-slate-400 dark:text-dark-textSecondary font-bold block uppercase tracking-wider mb-1 flex items-center gap-1.5">
                    <TrendingDown size={14} className="text-emerald-500" />
                    <span>AI Classifier Reason</span>
                  </span>
                  <p className="p-3 bg-emerald-500/5 text-emerald-600 dark:text-emerald-400 border border-emerald-500/10 rounded-xl leading-relaxed">
                    {selectedFile.aiReason}
                  </p>
                </div>
              </div>

              <div className="flex gap-3 justify-end mt-6 border-t border-slate-100 dark:border-dark-border pt-4">
                <button
                  onClick={() => setSelectedFile(null)}
                  className="px-4 py-2 border border-slate-200 dark:border-dark-border hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-600 dark:text-dark-textSecondary transition-colors"
                >
                  Close Inspect
                </button>
                <button
                  onClick={() => { stageForCleanup(selectedFile.id); setSelectedFile(null); }}
                  className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-colors shadow-md shadow-red-500/10 flex items-center gap-1.5"
                >
                  <Trash2 size={14} />
                  <span>Stage Cleanup</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );

  function handleMoveCategory(fileId, newCat) {
    changeFileCategory(fileId, newCat);
    if (selectedFile) {
      setSelectedFile(prev => ({ ...prev, category: newCat }));
    }
  }
}
