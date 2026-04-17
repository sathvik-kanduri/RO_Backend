package com.example.AWS_intro.services;




import com.example.AWS_intro.dto.ServiceRequestRequest;
import com.example.AWS_intro.entities.ServiceRequest;
import com.example.AWS_intro.entities.User;

import java.util.List;

public interface ServiceRequestService {

    List<ServiceRequest> getTickets(User currentUser);

    ServiceRequest createTicket(ServiceRequestRequest request, User currentUser);


}
