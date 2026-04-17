package com.example.AWS_intro.dto;

import com.example.AWS_intro.entities.Complaint;
import com.example.AWS_intro.enums.ComplaintStatus;
import com.example.AWS_intro.enums.IssueType;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.Map;

public class ComplaintResponse {

    private static final ObjectMapper objectMapper = new ObjectMapper();

    private Long id;
    private ComplaintStatus status;
    private IssueType issueType;
    private String location;
    private String description;
    private String image;
    private String signature;
    private Map<String, String> checklistData;
    private Map<String, String> engineerChecklistData;
    private String solutionDescription;
    private String engineerImage;
    private String engineerSignature;
    private String revisitReason;
    private String revisitImage;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private LocalDateTime resolvedAt;

    // Flat virtual fields from nested objects
    private String plantName;
    private String roPlantMacAddress;
    private String plantOwnerName;
    private Long assignedEngineer;           // engineer ID (for truthy check on frontend)
    private String assignedEngineerName;

    public static ComplaintResponse from(Complaint c) {
        ComplaintResponse dto = new ComplaintResponse();
        dto.id = c.getId();
        dto.status = c.getStatus();
        dto.issueType = c.getIssueType();
        dto.location = c.getLocation();
        dto.description = c.getDescription();
        dto.image = c.getImage();
        dto.signature = c.getSignature();
        dto.checklistData = parseJson(c.getChecklistData());
        dto.engineerChecklistData = parseJson(c.getEngineerChecklistData());
        dto.solutionDescription = c.getSolutionDescription();
        dto.engineerImage = c.getEngineerImage();
        dto.engineerSignature = c.getEngineerSignature();
        dto.revisitReason = c.getRevisitReason();
        dto.revisitImage = c.getRevisitImage();
        dto.createdAt = c.getCreatedAt();
        dto.updatedAt = c.getUpdatedAt();
        dto.resolvedAt = c.getResolvedAt();

        if (c.getRoPlant() != null) {
            dto.plantName = c.getRoPlant().getName();
            dto.roPlantMacAddress = c.getRoPlant().getMacAddress();
            if (c.getRoPlant().getOwner() != null) {
                dto.plantOwnerName = c.getRoPlant().getOwner().getUsername();
            }
        }

        if (c.getAssignedEngineer() != null) {
            dto.assignedEngineer = c.getAssignedEngineer().getId();
            dto.assignedEngineerName = c.getAssignedEngineer().getUsername();
        }

        return dto;
    }

    private static Map<String, String> parseJson(String json) {
        if (json == null || json.isBlank() || json.equals("{}")) {
            return Collections.emptyMap();
        }
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return Collections.emptyMap();
        }
    }

    // ── Getters ──────────────────────────────────────────────────────────────

    public Long getId() { return id; }
    public ComplaintStatus getStatus() { return status; }
    public IssueType getIssueType() { return issueType; }
    public String getLocation() { return location; }
    public String getDescription() { return description; }
    public String getImage() { return image; }
    public String getSignature() { return signature; }
    public Map<String, String> getChecklistData() { return checklistData; }
    public Map<String, String> getEngineerChecklistData() { return engineerChecklistData; }
    public String getSolutionDescription() { return solutionDescription; }
    public String getEngineerImage() { return engineerImage; }
    public String getEngineerSignature() { return engineerSignature; }
    public String getRevisitReason() { return revisitReason; }
    public String getRevisitImage() { return revisitImage; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public String getPlantName() { return plantName; }
    public String getRoPlantMacAddress() { return roPlantMacAddress; }
    public String getPlantOwnerName() { return plantOwnerName; }
    public Long getAssignedEngineer() { return assignedEngineer; }
    public String getAssignedEngineerName() { return assignedEngineerName; }
}
