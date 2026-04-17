package com.example.AWS_intro.controllers;


import com.example.AWS_intro.dto.ServiceRequestRequest;
import com.example.AWS_intro.entities.ServiceRequest;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.services.ServiceRequestService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;


@RestController
@RequestMapping("/tickets")
public class ServiceRequestController {

    private final ServiceRequestService ticketService;

    public ServiceRequestController(ServiceRequestService ticketService) {
        this.ticketService = ticketService;
    }


    @GetMapping
    public ResponseEntity<List<ServiceRequest>> getTickets(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(ticketService.getTickets(currentUser));
    }


    @PostMapping
    public ResponseEntity<ServiceRequest> createTicket(
            @RequestBody ServiceRequestRequest request,
            @AuthenticationPrincipal User currentUser) {
        ServiceRequest ticket = ticketService.createTicket(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(ticket);
    }
}
