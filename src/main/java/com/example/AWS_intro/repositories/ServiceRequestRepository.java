package com.example.AWS_intro.repositories;

import com.example.AWS_intro.entities.ROPlant;
import com.example.AWS_intro.entities.ServiceRequest;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.entities.WaterSystemData;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ServiceRequestRepository extends JpaRepository<ServiceRequest, Long> {

    Optional<ServiceRequest> findByTicketId(String ticketId);

    // All tickets for admin
    List<ServiceRequest> findAllByOrderByCreatedAtDesc();

    // Tickets assigned to a specific engineer
    List<ServiceRequest> findByAssignedEngineerOrderByCreatedAtDesc(User engineer);

    // Tickets for plants owned by a user
    List<ServiceRequest> findByPlantOrderByCreatedAtDesc(ROPlant plant);

    List<ServiceRequest> findByPlantInOrderByCreatedAtDesc(List<ROPlant> plants);


}
