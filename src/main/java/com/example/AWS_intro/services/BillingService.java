package com.example.AWS_intro.services;



import com.example.AWS_intro.dto.AMCSubscriptionRequest;
import com.example.AWS_intro.entities.AMCSubscription;
import com.example.AWS_intro.entities.User;

import java.util.List;

public interface BillingService {

    List<AMCSubscription> getSubscriptions(User currentUser);

    AMCSubscription createSubscription(AMCSubscriptionRequest request, User currentUser);
}
