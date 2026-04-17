package com.example.AWS_intro.services.impl;


import com.example.AWS_intro.dto.ComplaintAssignRequest;
import com.example.AWS_intro.dto.ComplaintRequest;
import com.example.AWS_intro.dto.ComplaintResponse;
import com.example.AWS_intro.entities.Complaint;
import com.example.AWS_intro.entities.ROPlant;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.enums.ComplaintStatus;
import com.example.AWS_intro.enums.IssueType;
import com.example.AWS_intro.enums.UserRole;
import com.example.AWS_intro.repositories.ComplaintRepository;
import com.example.AWS_intro.repositories.ROPlantRepository;
import com.example.AWS_intro.repositories.UserRepository;
import com.example.AWS_intro.services.ComplaintService;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ComplaintServiceImpl implements ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final ROPlantRepository plantRepository;
    private final UserRepository userRepository;

    public ComplaintServiceImpl(ComplaintRepository complaintRepository,
                                ROPlantRepository plantRepository,
                                UserRepository userRepository) {
        this.complaintRepository = complaintRepository;
        this.plantRepository = plantRepository;
        this.userRepository = userRepository;
    }

    @Override
    public List<ComplaintResponse> getComplaints(User currentUser, ComplaintStatus status, IssueType issueType) {
        List<Complaint> complaints;

        if (currentUser.getRole() == UserRole.ADMIN) {
            if (status != null) complaints = complaintRepository.findByStatusOrderByCreatedAtDesc(status);
            else if (issueType != null) complaints = complaintRepository.findByIssueTypeOrderByCreatedAtDesc(issueType);
            else complaints = complaintRepository.findAllByOrderByCreatedAtDesc();
        } else if (currentUser.getRole() == UserRole.ENGINEER) {
            if (status != null)
                complaints = complaintRepository.findByAssignedEngineerAndStatusOrderByCreatedAtDesc(currentUser, status);
            else
                complaints = complaintRepository.findByAssignedEngineerOrderByCreatedAtDesc(currentUser);
        } else {
            if (status != null)
                complaints = complaintRepository.findByCreatedByAndStatusOrderByCreatedAtDesc(currentUser, status);
            else
                complaints = complaintRepository.findByCreatedByOrderByCreatedAtDesc(currentUser);
        }

        return complaints.stream().map(ComplaintResponse::from).collect(Collectors.toList());
    }

    @Override
    public ComplaintResponse createComplaint(ComplaintRequest request, User currentUser) {
        ROPlant plant = plantRepository.findByMacAddress(request.getRoPlantMacAddress())
                .orElseThrow(() -> new IllegalArgumentException("Plant not found for MAC: " + request.getRoPlantMacAddress()));

        if (currentUser.getRole() != UserRole.ADMIN && !plant.getOwner().getId().equals(currentUser.getId())) {
            throw new SecurityException("You can only raise complaints for your own plants.");
        }

        Complaint complaint = new Complaint();
        complaint.setCreatedBy(currentUser);
        complaint.setRoPlant(plant);
        complaint.setIssueType(request.getIssueType() != null ? request.getIssueType() : IssueType.OTHER);
        complaint.setChecklistData(request.getChecklistData() != null ? request.getChecklistData() : "{}");
        complaint.setLocation(request.getLocation());
        complaint.setDescription(request.getDescription());
        complaint.setImage(request.getImage());
        complaint.setSignature(request.getSignature());

        return ComplaintResponse.from(complaintRepository.save(complaint));
    }

    @Override
    public ComplaintResponse getComplaint(Long id, User currentUser) {
        return ComplaintResponse.from(findAndAuthorize(id, currentUser));
    }

    @Override
    public ComplaintResponse updateComplaint(Long id, ComplaintRequest request, User currentUser) {
        Complaint complaint = findAndAuthorize(id, currentUser);

        if (request.getStatus() != null) {
            complaint.setStatus(request.getStatus());
            if (request.getStatus() == ComplaintStatus.RESOLVED && complaint.getResolvedAt() == null) {
                complaint.setResolvedAt(LocalDateTime.now());
            }
        }
        if (request.getEngineerChecklistData() != null)
            complaint.setEngineerChecklistData(request.getEngineerChecklistData());
        if (request.getSolutionDescription() != null)
            complaint.setSolutionDescription(request.getSolutionDescription());
        if (request.getEngineerImage() != null)
            complaint.setEngineerImage(request.getEngineerImage());
        if (request.getEngineerSignature() != null)
            complaint.setEngineerSignature(request.getEngineerSignature());
        if (request.getRevisitReason() != null)
            complaint.setRevisitReason(request.getRevisitReason());
        if (request.getRevisitImage() != null)
            complaint.setRevisitImage(request.getRevisitImage());
        if (request.getLocation() != null)
            complaint.setLocation(request.getLocation());
        if (request.getDescription() != null)
            complaint.setDescription(request.getDescription());

        return ComplaintResponse.from(complaintRepository.save(complaint));
    }

    @Override
    public void deleteComplaint(Long id, User currentUser) {
        Complaint complaint = findAndAuthorize(id, currentUser);
        complaintRepository.delete(complaint);
    }

    @Override
    public ComplaintResponse assignEngineer(Long id, ComplaintAssignRequest request) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found."));

        User engineer = userRepository.findById(request.getAssignedEngineerId())
                .orElseThrow(() -> new IllegalArgumentException("Engineer not found."));

        if (engineer.getRole() != UserRole.ENGINEER) {
            throw new IllegalArgumentException("Assigned user must have ENGINEER role.");
        }

        complaint.setAssignedEngineer(engineer);
        complaint.setStatus(ComplaintStatus.ASSIGNED);

        return ComplaintResponse.from(complaintRepository.save(complaint));
    }

    /**
     * Fetch complaint and verify the current user is allowed to access it.
     */
    private Complaint findAndAuthorize(Long id, User currentUser) {
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Complaint not found."));

        if (currentUser.getRole() == UserRole.ADMIN) return complaint;

        if (currentUser.getRole() == UserRole.ENGINEER) {
            if (complaint.getAssignedEngineer() == null ||
                    !complaint.getAssignedEngineer().getId().equals(currentUser.getId())) {
                throw new SecurityException("Access denied.");
            }
            return complaint;
        }

        // USER
        if (!complaint.getCreatedBy().getId().equals(currentUser.getId())) {
            throw new SecurityException("Access denied.");
        }
        return complaint;
    }
}
