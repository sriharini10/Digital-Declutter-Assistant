package com.digitaldeclutterassistant.repository;

import com.digitaldeclutterassistant.model.FileMetadata;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Timestamp;
import java.util.List;
import java.util.Optional;

@Repository
public class FileMetadataRepositoryImpl implements FileMetadataRepository {

    private final JdbcTemplate jdbcTemplate;

    // Constructor-based Dependency Injection
    public FileMetadataRepositoryImpl(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    // RowMapper to map relational MySQL columns into a FileMetadata Java Object
    private static final class FileMetadataRowMapper implements RowMapper<FileMetadata> {
        @Override
        public FileMetadata mapRow(ResultSet rs, int rowNum) throws SQLException {
            FileMetadata file = new FileMetadata();
            file.setId(rs.getInt("id"));
            file.setFileName(rs.getString("file_name"));
            file.setFilePath(rs.getString("file_path"));
            file.setFileType(rs.getString("file_type"));
            file.setFileSize(rs.getLong("file_size"));
            
            Timestamp timestamp = rs.getTimestamp("created_at");
            if (timestamp != null) {
                file.setCreatedAt(timestamp.toLocalDateTime());
            }
            
            file.setCategory(rs.getString("category"));
            file.setDuplicateFlag(rs.getBoolean("duplicate_flag"));
            return file;
        }
    }

    @Override
    public FileMetadata save(FileMetadata file) {
        String sql = "INSERT INTO files (file_name, file_path, file_type, file_size, category, duplicate_flag) " +
                     "VALUES (?, ?, ?, ?, ?, ?)";
        
        jdbcTemplate.update(sql, 
                file.getFileName(), 
                file.getFilePath(), 
                file.getFileType(), 
                file.getFileSize(), 
                file.getCategory(), 
                file.isDuplicateFlag());

        // Fetch and return the newly saved file (includes generated ID)
        return findByPath(file.getFilePath()).orElse(file);
    }

    @Override
    public List<FileMetadata> findAll() {
        String sql = "SELECT * FROM files";
        return jdbcTemplate.query(sql, new FileMetadataRowMapper());
    }

    @Override
    public Optional<FileMetadata> findById(Integer id) {
        String sql = "SELECT * FROM files WHERE id = ?";
        try {
            FileMetadata file = jdbcTemplate.queryForObject(sql, new FileMetadataRowMapper(), id);
            return Optional.ofNullable(file);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public Optional<FileMetadata> findByPath(String path) {
        String sql = "SELECT * FROM files WHERE file_path = ?";
        try {
            FileMetadata file = jdbcTemplate.queryForObject(sql, new FileMetadataRowMapper(), path);
            return Optional.ofNullable(file);
        } catch (EmptyResultDataAccessException e) {
            return Optional.empty();
        }
    }

    @Override
    public List<FileMetadata> findByCategory(String category) {
        String sql = "SELECT * FROM files WHERE category = ?";
        return jdbcTemplate.query(sql, new FileMetadataRowMapper(), category);
    }

    @Override
    public List<FileMetadata> findDuplicates() {
        String sql = "SELECT * FROM files WHERE duplicate_flag = true";
        return jdbcTemplate.query(sql, new FileMetadataRowMapper());
    }

    @Override
    public void updateDuplicateFlag(Integer id, boolean duplicateFlag) {
        String sql = "UPDATE files SET duplicate_flag = ? WHERE id = ?";
        jdbcTemplate.update(sql, duplicateFlag, id);
    }

    @Override
    public void deleteById(Integer id) {
        String sql = "DELETE FROM files WHERE id = ?";
        jdbcTemplate.update(sql, id);
    }

    @Override
    public void deleteAll() {
        String sql = "DELETE FROM files";
        jdbcTemplate.update(sql);
    }
}
