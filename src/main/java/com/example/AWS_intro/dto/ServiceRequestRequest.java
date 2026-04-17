package com.example.AWS_intro.dto;


import com.example.AWS_intro.enums.TicketPriority;

public class ServiceRequestRequest {
    // Plant identified by its database id
    private Long plantId;
    // Optional: only admin sets this; others are auto-assigned
    private Long assignedEngineerId;
    private String issueType;
    private String description;
    private TicketPriority priority;

    public Long getPlantId() { return plantId; }
    public void setPlantId(Long plantId) { this.plantId = plantId; }

    public Long getAssignedEngineerId() { return assignedEngineerId; }
    public void setAssignedEngineerId(Long assignedEngineerId) { this.assignedEngineerId = assignedEngineerId; }

    public String getIssueType() { return issueType; }
    public void setIssueType(String issueType) { this.issueType = issueType; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public TicketPriority getPriority() { return priority; }
    public void setPriority(TicketPriority priority) { this.priority = priority; }
}
