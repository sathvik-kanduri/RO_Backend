package com.example.AWS_intro.services;



import com.example.AWS_intro.dto.ComplaintAssignRequest;
import com.example.AWS_intro.dto.ComplaintRequest;
import com.example.AWS_intro.dto.ComplaintResponse;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.enums.ComplaintStatus;
import com.example.AWS_intro.enums.IssueType;

import java.util.List;

public interface ComplaintService {

    List<ComplaintResponse> getComplaints(User currentUser, ComplaintStatus status, IssueType issueType);

    ComplaintResponse createComplaint(ComplaintRequest request, User currentUser);

    ComplaintResponse getComplaint(Long id, User currentUser);

    ComplaintResponse updateComplaint(Long id, ComplaintRequest request, User currentUser);

    void deleteComplaint(Long id, User currentUser);

    ComplaintResponse assignEngineer(Long id, ComplaintAssignRequest request);
}
