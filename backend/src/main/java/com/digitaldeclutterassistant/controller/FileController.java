package com.digitaldeclutterassistant.controller;

import com.digitaldeclutterassistant.model.CleanupSuggestion;
import com.digitaldeclutterassistant.model.FileMetadata;
import com.digitaldeclutterassistant.service.FileDeclutterService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/files")
@CrossOrigin(origins = "*") // Allows access from any frontend origin (useful for local development/demos)
public class FileController {

    private final FileDeclutterService service;

    // Constructor-based Dependency Injection
    public FileController(FileDeclutterService service) {
        this.service = service;
    }

    // POST /api/files/scan?folderPath=...
    // Triggers folder scanning, populates database, and runs deduplication check
    @PostMapping("/scan")
    public ResponseEntity<List<FileMetadata>> scanFolder(@RequestParam String folderPath) {
        if (folderPath == null || folderPath.trim().isEmpty()) {
            return ResponseEntity.badRequest().build();
        }
        List<FileMetadata> files = service.scanFolder(folderPath);
        return ResponseEntity.ok(files);
    }

    // GET /api/files
    // Retrieves list of all scanned files
    @GetMapping
    public ResponseEntity<List<FileMetadata>> getAllFiles() {
        return ResponseEntity.ok(service.getAllFiles());
    }

    // GET /api/files/duplicates
    // Retrieves list of all identified duplicates
    @GetMapping("/duplicates")
    public ResponseEntity<List<FileMetadata>> getDuplicates() {
        return ResponseEntity.ok(service.getDuplicates());
    }

    // GET /api/files/category/{category}
    // Retrieves list of files filtered by category folder (e.g. Images, Documents, Videos)
    @GetMapping("/category/{category}")
    public ResponseEntity<List<FileMetadata>> getFilesByCategory(@PathVariable String category) {
        List<FileMetadata> files = service.getFilesByCategory(category);
        return ResponseEntity.ok(files);
    }

    // GET /api/files/suggestions
    // Retrieves cleanup recommendations for the scanned folders
    @GetMapping("/suggestions")
    public ResponseEntity<List<CleanupSuggestion>> getCleanupSuggestions() {
        return ResponseEntity.ok(service.getCleanupSuggestions());
    }

    // DELETE /api/files/clear
    // Helper endpoint to reset all scanned records
    @DeleteMapping("/clear")
    public ResponseEntity<String> clearAllData() {
        service.clearAllScannedData();
        return ResponseEntity.ok("Database table cleared successfully.");
    }
}
