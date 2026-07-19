-- 1. Create the Database if it does not exist
CREATE DATABASE IF NOT EXISTS digital_declutter_db;
USE digital_declutter_db;

-- 2. Create the files table to store scanned file metadata
CREATE TABLE IF NOT EXISTS files (
    id INT AUTO_INCREMENT PRIMARY KEY,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL UNIQUE,
    file_type VARCHAR(50) NOT NULL,
    file_size BIGINT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    category VARCHAR(50) NOT NULL,
    duplicate_flag BOOLEAN DEFAULT FALSE
);

-- 3. Indexing for fast retrieval of files by category.
-- MySQL does not support CREATE INDEX IF NOT EXISTS, so only create it when absent.
SET @category_index_exists = (
    SELECT COUNT(*)
    FROM information_schema.statistics
    WHERE table_schema = 'digital_declutter_db'
      AND table_name = 'files'
      AND index_name = 'idx_files_category'
);
SET @category_index_sql = IF(
    @category_index_exists = 0,
    'CREATE INDEX idx_files_category ON files(category)',
    'SELECT 1'
);
PREPARE category_index_statement FROM @category_index_sql;
EXECUTE category_index_statement;
DEALLOCATE PREPARE category_index_statement;
