package com.example.AWS_intro.entities;

import com.example.AWS_intro.enums.ComplaintStatus;
import com.example.AWS_intro.enums.IssueType;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "complaints")
public class Complaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "created_by_id", nullable = false)
    @JsonIgnoreProperties({"password", "isActive", "isStaff", "isSuperuser", "authorities",
            "accountNonExpired", "accountNonLocked", "credentialsNonExpired", "enabled"})
    private User createdBy;

    @ManyToOne
    @JoinColumn(name = "ro_plant_id", nullable = false)
    private ROPlant roPlant;

    @ManyToOne
    @JoinColumn(name = "assigned_engineer_id")
    @JsonIgnoreProperties({"password", "isActive", "isStaff", "isSuperuser", "authorities",
            "accountNonExpired", "accountNonLocked", "credentialsNonExpired", "enabled"})
    private User assignedEngineer;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private ComplaintStatus status = ComplaintStatus.OPEN;

    @Enumerated(EnumType.STRING)
    @Column(name = "issue_type", length = 20, nullable = false)
    private IssueType issueType = IssueType.OTHER;

    // ✅ JSON data (already correct)

    @Column(name = "checklist_data", columnDefinition = "TEXT")
    private String checklistData = "{}";

    @Column(length = 255)
    private String location;

    // ✅ Long text

    @Column(columnDefinition = "TEXT")
    private String description;

    // ✅ Base64 image (FIXED)

    @Column(columnDefinition = "TEXT")
    private String image;

    // ✅ Signature (FIXED)

    @Column(columnDefinition = "TEXT")
    private String signature;

    // ✅ JSON data

    @Column(name = "engineer_checklist_data", columnDefinition = "TEXT")
    private String engineerChecklistData = "{}";

    // ✅ Long text

    @Column(name = "solution_description", columnDefinition = "TEXT")
    private String solutionDescription;

    // ✅ FIXED

    @Column(name = "engineer_image", columnDefinition = "TEXT")
    private String engineerImage;

    // ✅ FIXED

    @Column(name = "engineer_signature", columnDefinition = "TEXT")
    private String engineerSignature;

    // ✅ Long text

    @Column(name = "revisit_reason", columnDefinition = "TEXT")
    private String revisitReason;

    // ✅ FIXED

    @Column(name = "revisit_image", columnDefinition = "TEXT")
    private String revisitImage;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;

    // Getters and Setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getCreatedBy() { return createdBy; }
    public void setCreatedBy(User createdBy) { this.createdBy = createdBy; }

    public ROPlant getRoPlant() { return roPlant; }
    public void setRoPlant(ROPlant roPlant) { this.roPlant = roPlant; }

    public User getAssignedEngineer() { return assignedEngineer; }
    public void setAssignedEngineer(User assignedEngineer) { this.assignedEngineer = assignedEngineer; }

    public ComplaintStatus getStatus() { return status; }
    public void setStatus(ComplaintStatus status) { this.status = status; }

    public IssueType getIssueType() { return issueType; }
    public void setIssueType(IssueType issueType) { this.issueType = issueType; }

    public String getChecklistData() { return checklistData; }
    public void setChecklistData(String checklistData) { this.checklistData = checklistData; }

    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getImage() { return image; }
    public void setImage(String image) { this.image = image; }

    public String getSignature() { return signature; }
    public void setSignature(String signature) { this.signature = signature; }

    public String getEngineerChecklistData() { return engineerChecklistData; }
    public void setEngineerChecklistData(String engineerChecklistData) { this.engineerChecklistData = engineerChecklistData; }

    public String getSolutionDescription() { return solutionDescription; }
    public void setSolutionDescription(String solutionDescription) { this.solutionDescription = solutionDescription; }

    public String getEngineerImage() { return engineerImage; }
    public void setEngineerImage(String engineerImage) { this.engineerImage = engineerImage; }

    public String getEngineerSignature() { return engineerSignature; }
    public void setEngineerSignature(String engineerSignature) { this.engineerSignature = engineerSignature; }

    public String getRevisitReason() { return revisitReason; }
    public void setRevisitReason(String revisitReason) { this.revisitReason = revisitReason; }

    public String getRevisitImage() { return revisitImage; }
    public void setRevisitImage(String revisitImage) { this.revisitImage = revisitImage; }

    public LocalDateTime getCreatedAt() { return createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public LocalDateTime getResolvedAt() { return resolvedAt; }
    public void setResolvedAt(LocalDateTime resolvedAt) { this.resolvedAt = resolvedAt; }
}