package com.example.AWS_intro.services.impl;


import com.example.AWS_intro.dto.ServiceRequestRequest;
import com.example.AWS_intro.entities.ROPlant;
import com.example.AWS_intro.entities.ServiceRequest;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.enums.UserRole;
import com.example.AWS_intro.repositories.ROPlantRepository;
import com.example.AWS_intro.repositories.ServiceRequestRepository;
import com.example.AWS_intro.repositories.UserRepository;
import com.example.AWS_intro.services.ServiceRequestService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ServiceRequestServiceImpl implements ServiceRequestService {

    private final ServiceRequestRepository ticketRepository;
    private final ROPlantRepository plantRepository;
    private final UserRepository userRepository;

    public ServiceRequestServiceImpl(ServiceRequestRepository ticketRepository,
                                     ROPlantRepository plantRepository,
                                     UserRepository userRepository) {
        this.ticketRepository = ticketRepository;
        this.plantRepository = plantRepository;
        this.userRepository = userRepository;
    }

    @Override
    public List<ServiceRequest> getTickets(User currentUser) {
        if (currentUser.getRole() == UserRole.ADMIN) {
            return ticketRepository.findAllByOrderByCreatedAtDesc();
        }

        if (currentUser.getRole() == UserRole.ENGINEER) {
            return ticketRepository.findByAssignedEngineerOrderByCreatedAtDesc(currentUser);
        }

        // USER: see only tickets for their plants
        List<ROPlant> ownedPlants = plantRepository.findByOwner(currentUser);
        if (ownedPlants.isEmpty()) return List.of();
        return ticketRepository.findByPlantInOrderByCreatedAtDesc(ownedPlants);
    }

    @Override
    public ServiceRequest createTicket(ServiceRequestRequest request, User currentUser) {
        ROPlant plant = plantRepository.findById(request.getPlantId())
                .orElseThrow(() -> new IllegalArgumentException("Plant not found."));

        ServiceRequest ticket = new ServiceRequest();
        ticket.setPlant(plant);
        ticket.setRaisedBy(currentUser);
        ticket.setIssueType(request.getIssueType());
        ticket.setDescription(request.getDescription());

        if (request.getPriority() != null) {
            ticket.setPriority(request.getPriority());
        }

        if (request.getAssignedEngineerId() != null && currentUser.getRole() == UserRole.ADMIN) {
            User engineer = userRepository.findById(request.getAssignedEngineerId())
                    .orElseThrow(() -> new IllegalArgumentException("Engineer not found."));
            ticket.setAssignedEngineer(engineer);
        }

        return ticketRepository.save(ticket);
    }
}
