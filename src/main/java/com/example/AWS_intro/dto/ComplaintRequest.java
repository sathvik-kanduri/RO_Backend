package com.example.AWS_intro.dto;


import com.example.AWS_intro.enums.ComplaintStatus;
import com.example.AWS_intro.enums.IssueType;

public class ComplaintRequest {
    // Plant is identified by macAddress (mirrors Django's SlugRelatedField on mac_address)
    private String roPlantMacAddress;
    private IssueType issueType;
    private String checklistData;   // JSON string
    private String location;
    private String description;
    private String image;           // file path / URL after upload
    private String signature;

    // Engineer-filled fields (used during update)
    private ComplaintStatus status;
    private String engineerChecklistData; // JSON string
    private String solutionDescription;
    private String engineerImage;
    private String engineerSignature;
    private String revisitReason;
    private String revisitImage;

    public String getRoPlantMacAddress() { return roPlantMacAddress; }
    public void setRoPlantMacAddress(String roPlantMacAddress) { this.roPlantMacAddress = roPlantMacAddress; }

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

    public ComplaintStatus getStatus() { return status; }
    public void setStatus(ComplaintStatus status) { this.status = status; }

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
}
