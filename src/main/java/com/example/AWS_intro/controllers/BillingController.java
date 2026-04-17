package com.example.AWS_intro.controllers;


import com.example.AWS_intro.dto.AMCSubscriptionRequest;
import com.example.AWS_intro.entities.AMCSubscription;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.services.BillingService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * AMC Subscription (billing) endpoints.
 *
 * Base path: /api/v1/billing
 *
 * Role-based filtering (ADMIN = all; USER = own subscriptions)
 * is handled in the service layer.
 */
@RestController
@RequestMapping("/billing")
public class BillingController {

    private final BillingService billingService;

    public BillingController(BillingService billingService) {
        this.billingService = billingService;
    }

    /**
     * GET /api/v1/billing/subscriptions/
     * List subscriptions visible to the current user.
     */
    @GetMapping("/subscriptions")
    public ResponseEntity<List<AMCSubscription>> getSubscriptions(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(billingService.getSubscriptions(currentUser));
    }

    /**
     * POST /api/v1/billing/subscriptions/
     * Create a new AMC subscription.
     * user is auto-set to current user; expiry_date auto-calculated:
     *   - Plan name contains "AMC" → 365 days
     *   - Otherwise → 180 days
     */
    @PostMapping("/subscriptions")
    public ResponseEntity<AMCSubscription> createSubscription(
            @RequestBody AMCSubscriptionRequest request,
            @AuthenticationPrincipal User currentUser) {
        AMCSubscription subscription = billingService.createSubscription(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(subscription);
    }
}
