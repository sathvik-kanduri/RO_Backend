package com.example.AWS_intro.services.impl;


import com.example.AWS_intro.dto.AMCSubscriptionRequest;
import com.example.AWS_intro.entities.AMCSubscription;
import com.example.AWS_intro.entities.ROPlant;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.enums.UserRole;
import com.example.AWS_intro.repositories.AMCSubscriptionRepository;
import com.example.AWS_intro.repositories.ROPlantRepository;
import com.example.AWS_intro.services.BillingService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class BillingServiceImpl implements BillingService {

    private final AMCSubscriptionRepository subscriptionRepository;
    private final ROPlantRepository plantRepository;

    public BillingServiceImpl(AMCSubscriptionRepository subscriptionRepository,
                               ROPlantRepository plantRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.plantRepository = plantRepository;
    }

    @Override
    public List<AMCSubscription> getSubscriptions(User currentUser) {
        if (currentUser.getRole() == UserRole.ADMIN) {
            return subscriptionRepository.findAllByOrderByStartDateDesc();
        }
        return subscriptionRepository.findByUserOrderByStartDateDesc(currentUser);
    }

    @Override
    public AMCSubscription createSubscription(AMCSubscriptionRequest request, User currentUser) {
        if (subscriptionRepository.existsByTransactionId(request.getTransactionId())) {
            throw new IllegalArgumentException("Transaction ID already exists.");
        }

        ROPlant plant = plantRepository.findByMacAddress(request.getPlantMacAddress())
                .orElseThrow(() -> new IllegalArgumentException("Plant not found for MAC: " + request.getPlantMacAddress()));

        AMCSubscription subscription = new AMCSubscription();
        subscription.setUser(currentUser);    // always set to current user
        subscription.setPlant(plant);
        subscription.setPlanName(request.getPlanName());
        subscription.setAmount(request.getAmount());
        subscription.setTransactionId(request.getTransactionId());
        // expiry_date and start_date are auto-set by @PrePersist / @CreationTimestamp

        return subscriptionRepository.save(subscription);
    }
}
