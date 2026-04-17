package com.example.AWS_intro.repositories;


import com.example.AWS_intro.entities.Complaint;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.enums.ComplaintStatus;
import com.example.AWS_intro.enums.IssueType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {

    // All complaints for admin, ordered newest first
    List<Complaint> findAllByOrderByCreatedAtDesc();

    // Complaints assigned to a specific engineer
    List<Complaint> findByAssignedEngineerOrderByCreatedAtDesc(User engineer);

    // Complaints raised by a specific user
    List<Complaint> findByCreatedByOrderByCreatedAtDesc(User user);

    // Filter by status
    List<Complaint> findByStatusOrderByCreatedAtDesc(ComplaintStatus status);

    // Filter by issue type
    List<Complaint> findByIssueTypeOrderByCreatedAtDesc(IssueType issueType);

    // Filter by assigned engineer and status
    List<Complaint> findByAssignedEngineerAndStatusOrderByCreatedAtDesc(User engineer, ComplaintStatus status);

    // Filter by created_by and status
    List<Complaint> findByCreatedByAndStatusOrderByCreatedAtDesc(User user, ComplaintStatus status);

    // Count active complaints for an engineer (for profile active_tickets)
    long countByAssignedEngineerAndStatusIn(User engineer, List<ComplaintStatus> statuses);
}
