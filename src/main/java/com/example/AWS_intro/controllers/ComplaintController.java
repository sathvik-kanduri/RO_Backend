package com.example.AWS_intro.controllers;


import com.example.AWS_intro.dto.ComplaintAssignRequest;
import com.example.AWS_intro.dto.ComplaintRequest;
import com.example.AWS_intro.dto.ComplaintResponse;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.enums.ComplaintStatus;
import com.example.AWS_intro.enums.IssueType;
import com.example.AWS_intro.services.ComplaintService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Complaint management endpoints.
 *
 * Base path: /api/v1/complaints
 *
 * Workflow: OPEN → ASSIGNED → IN_PROGRESS → RESOLVED → CLOSED (or REVISIT)
 */
@RestController
@RequestMapping("/complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    public ComplaintController(ComplaintService complaintService) {
        this.complaintService = complaintService;
    }

    /**
     * GET /api/v1/complaints/
     * List complaints visible to the current user.
     *
     * Query params:
     *   ?status=OPEN        — filter by ComplaintStatus enum value
     *   ?issueType=LEAKAGE  — filter by IssueType enum value
     */
    @GetMapping
    public ResponseEntity<List<ComplaintResponse>> getComplaints(
            @AuthenticationPrincipal User currentUser,
            @RequestParam(required = false) ComplaintStatus status,
            @RequestParam(required = false) IssueType issueType) {
        return ResponseEntity.ok(complaintService.getComplaints(currentUser, status, issueType));
    }

    @PostMapping
    public ResponseEntity<ComplaintResponse> createComplaint(
            @RequestBody ComplaintRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(complaintService.createComplaint(request, currentUser));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ComplaintResponse> getComplaint(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(complaintService.getComplaint(id, currentUser));
    }

    @PatchMapping("/{id}")
    public ResponseEntity<ComplaintResponse> updateComplaint(
            @PathVariable Long id,
            @RequestBody ComplaintRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(complaintService.updateComplaint(id, request, currentUser));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteComplaint(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        complaintService.deleteComplaint(id, currentUser);
        return ResponseEntity.ok(Map.of("message", "Complaint deleted."));
    }

    @PatchMapping("/{id}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ComplaintResponse> assignEngineer(
            @PathVariable Long id,
            @RequestBody ComplaintAssignRequest request) {
        return ResponseEntity.ok(complaintService.assignEngineer(id, request));
    }
}
