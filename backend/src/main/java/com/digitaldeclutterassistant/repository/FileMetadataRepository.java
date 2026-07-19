package com.digitaldeclutterassistant.repository;

import com.digitaldeclutterassistant.model.FileMetadata;
import java.util.List;
import java.util.Optional;

public interface FileMetadataRepository {
    // Saves a new file metadata record to the database
    FileMetadata save(FileMetadata file);

    // Retrieves all scanned files from the database
    List<FileMetadata> findAll();

    // Finds a file record by its database ID
    Optional<FileMetadata> findById(Integer id);

    // Finds a file record by its unique folder system path
    Optional<FileMetadata> findByPath(String path);

    // Retrieves files filtered by a target category
    List<FileMetadata> findByCategory(String category);

    // Retrieves all files marked as duplicates
    List<FileMetadata> findDuplicates();

    // Updates the duplicate flag status of a file
    void updateDuplicateFlag(Integer id, boolean duplicateFlag);

    // Deletes a file record by its ID
    void deleteById(Integer id);

    // Clears all file records (Useful for scans re-run)
    void deleteAll();
}
