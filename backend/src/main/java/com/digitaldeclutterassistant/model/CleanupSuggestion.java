package com.digitaldeclutterassistant.model;

public class CleanupSuggestion {
    private String fileName;
    private String filePath;
    private String suggestionReason;
    private long potentialSavedSpace;
    private String priority; // High | Medium | Low

    // Constructors
    public CleanupSuggestion() {
    }

    public CleanupSuggestion(String fileName, String filePath, String suggestionReason, 
                             long potentialSavedSpace, String priority) {
        this.fileName = fileName;
        this.filePath = filePath;
        this.suggestionReason = suggestionReason;
        this.potentialSavedSpace = potentialSavedSpace;
        this.priority = priority;
    }

    // Getters and Setters
    public String getFileName() {
        return fileName;
    }

    public void setFileName(String fileName) {
        this.fileName = fileName;
    }

    public String getFilePath() {
        return filePath;
    }

    public void setFilePath(String filePath) {
        this.filePath = filePath;
    }

    public String getSuggestionReason() {
        return suggestionReason;
    }

    public void setSuggestionReason(String suggestionReason) {
        this.suggestionReason = suggestionReason;
    }

    public long getPotentialSavedSpace() {
        return potentialSavedSpace;
    }

    public void setPotentialSavedSpace(long potentialSavedSpace) {
        this.potentialSavedSpace = potentialSavedSpace;
    }

    public String getPriority() {
        return priority;
    }

    public void setPriority(String priority) {
        this.priority = priority;
    }

    @Override
    public String toString() {
        return "CleanupSuggestion{" +
                "fileName='" + fileName + '\'' +
                ", filePath='" + filePath + '\'' +
                ", suggestionReason='" + suggestionReason + '\'' +
                ", potentialSavedSpace=" + potentialSavedSpace +
                ", priority='" + priority + '\'' +
                '}';
    }
}
