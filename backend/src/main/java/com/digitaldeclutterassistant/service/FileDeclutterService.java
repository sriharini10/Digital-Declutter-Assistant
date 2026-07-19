package com.digitaldeclutterassistant.service;

import com.digitaldeclutterassistant.model.CleanupSuggestion;
import com.digitaldeclutterassistant.model.FileMetadata;
import com.digitaldeclutterassistant.repository.FileMetadataRepository;
import org.springframework.stereotype.Service;

import java.io.File;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class FileDeclutterService {

    private final FileMetadataRepository repository;

    // Constructor-based Dependency Injection
    public FileDeclutterService(FileMetadataRepository repository) {
        this.repository = repository;
    }

    // Module 6: Scan files from a folder path recursively and save to database
    public List<FileMetadata> scanFolder(String folderPath) {
        File folder = new File(folderPath);
        if (!folder.exists() || !folder.isDirectory()) {
            throw new IllegalArgumentException("Invalid directory path: " + folderPath);
        }

        List<FileMetadata> scannedFiles = new ArrayList<>();
        scanRecursive(folder, scannedFiles);

        // Save scanned file metadata to database
        List<FileMetadata> savedFiles = new ArrayList<>();
        for (FileMetadata file : scannedFiles) {
            // Check if file already exists by path to avoid key conflicts
            Optional<FileMetadata> existing = repository.findByPath(file.getFilePath());
            if (existing.isPresent()) {
                savedFiles.add(existing.get());
            } else {
                savedFiles.add(repository.save(file));
            }
        }

        // Module 8: Run duplicate detection algorithm post-scan
        detectDuplicates(savedFiles);

        return repository.findAll();
    }

    private void scanRecursive(File dir, List<FileMetadata> scannedList) {
        File[] files = dir.listFiles();
        if (files == null) return;

        for (File f : files) {
            if (f.isDirectory()) {
                // Optimization: Exclude massive build/metadata directories to keep scans fast
                String name = f.getName();
                if (name.equals(".git") || name.equals("node_modules") || name.equals("target") || name.equals(".idea")) {
                    continue;
                }
                scanRecursive(f, scannedList);
            } else {
                scannedList.add(mapToFileMetadata(f));
            }
        }
    }

    private FileMetadata mapToFileMetadata(File file) {
        FileMetadata meta = new FileMetadata();
        meta.setFileName(file.getName());
        meta.setFilePath(file.getAbsolutePath());
        meta.setFileType(getFileExtension(file.getName()));
        meta.setFileSize(file.length());
        
        // Convert file last modified timestamp to Java LocalDateTime
        LocalDateTime modifiedTime = LocalDateTime.ofInstant(
                Instant.ofEpochMilli(file.lastModified()), 
                ZoneId.systemDefault()
        );
        meta.setCreatedAt(modifiedTime);

        // Module 9: Set Category folder based on rule-based AI logic
        meta.setCategory(categorizeFile(file.getName()));
        meta.setDuplicateFlag(false);
        return meta;
    }

    // Module 9: Rule-based AI categorization based on file extensions
    public String categorizeFile(String fileName) {
        if (fileName == null) return "Others";
        String ext = getFileExtension(fileName).toLowerCase();

        switch (ext) {
            case "jpg":
            case "jpeg":
            case "png":
            case "gif":
            case "bmp":
            case "webp":
                return "Images";
            case "pdf":
            case "doc":
            case "docx":
            case "xls":
            case "xlsx":
            case "ppt":
            case "pptx":
            case "txt":
            case "csv":
                return "Documents";
            case "mp4":
            case "mkv":
            case "avi":
            case "mov":
            case "flv":
                return "Videos";
            case "mp3":
            case "wav":
            case "aac":
            case "flac":
            case "ogg":
                return "Audio";
            case "zip":
            case "rar":
            case "7z":
            case "tar":
            case "gz":
                return "Archives";
            case "java":
            case "py":
            case "js":
            case "ts":
            case "html":
            case "css":
            case "json":
            case "xml":
            case "sh":
            case "cpp":
            case "c":
                return "Code Files";
            default:
                return "Others";
        }
    }

    private String getFileExtension(String fileName) {
        int lastDotIndex = fileName.lastIndexOf('.');
        if (lastDotIndex == -1 || lastDotIndex == fileName.length() - 1) {
            return "unknown";
        }
        return fileName.substring(lastDotIndex + 1);
    }

    // Module 8: Detect duplicates based on identical file name and file size
    public void detectDuplicates(List<FileMetadata> filesList) {
        for (int i = 0; i < filesList.size(); i++) {
            FileMetadata f1 = filesList.get(i);
            boolean isDuplicate = false;

            for (int j = 0; j < filesList.size(); j++) {
                if (i == j) continue;
                FileMetadata f2 = filesList.get(j);

                if (f1.getFileName().equalsIgnoreCase(f2.getFileName()) && f1.getFileSize() == f2.getFileSize()) {
                    // Stash strategy: keep the oldest database ID as original, mark others as duplicates
                    if (f1.getId() != null && f2.getId() != null && f1.getId() > f2.getId()) {
                        isDuplicate = true;
                        break;
                    }
                }
            }

            if (f1.isDuplicateFlag() != isDuplicate) {
                repository.updateDuplicateFlag(f1.getId(), isDuplicate);
                f1.setDuplicateFlag(isDuplicate);
            }
        }
    }

    // Fetch methods delegating DB queries to the repository
    public List<FileMetadata> getAllFiles() {
        return repository.findAll();
    }

    public List<FileMetadata> getDuplicates() {
        return repository.findDuplicates();
    }

    public List<FileMetadata> getFilesByCategory(String category) {
        return repository.findByCategory(category);
    }

    // Module 10: Cleanup action suggestions rules engine
    public List<CleanupSuggestion> getCleanupSuggestions() {
        List<FileMetadata> allFiles = repository.findAll();
        List<CleanupSuggestion> suggestions = new ArrayList<>();

        for (FileMetadata file : allFiles) {
            // Rule 1: Duplicate entries
            if (file.isDuplicateFlag()) {
                suggestions.add(new CleanupSuggestion(
                        file.getFileName(),
                        file.getFilePath(),
                        "Redundant Duplicate Copy: Keep original, safe to delete.",
                        file.getFileSize(),
                        "High"
                ));
                continue; // Prevent double suggestion for same file
            }

            // Rule 2: Heavy files (> 100MB)
            if (file.getFileSize() >= 100000000) {
                suggestions.add(new CleanupSuggestion(
                        file.getFileName(),
                        file.getFilePath(),
                        "Heavy File Alert: Occupies over 100MB storage.",
                        file.getFileSize(),
                        "Medium"
                ));
            }

            // Rule 3: Temporary files
            String ext = file.getFileType().toLowerCase();
            if (ext.equals("tmp") || ext.equals("log") || ext.equals("msi") || ext.equals("exe")) {
                suggestions.add(new CleanupSuggestion(
                        file.getFileName(),
                        file.getFilePath(),
                        "Temporary Cache: Log/Setup package typically not needed after install.",
                        file.getFileSize(),
                        "Low"
                ));
            }

            // Rule 4: Old screenshots
            if (file.getFileName().toLowerCase().contains("screenshot")) {
                LocalDateTime thresholdDate = LocalDateTime.now().minusDays(15);
                if (file.getCreatedAt().isBefore(thresholdDate)) {
                    suggestions.add(new CleanupSuggestion(
                            file.getFileName(),
                            file.getFilePath(),
                            "Unused Screenshot: Captures older than 15 days.",
                            file.getFileSize(),
                            "Medium"
                    ));
                }
            }
        }

        return suggestions;
    }

    public void clearAllScannedData() {
        repository.deleteAll();
    }
}
