package com.example.AWS_intro.repositories;


import com.example.AWS_intro.entities.AMCSubscription;
import com.example.AWS_intro.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AMCSubscriptionRepository extends JpaRepository<AMCSubscription, Long> {

    // All subscriptions ordered by newest start date
    List<AMCSubscription> findAllByOrderByStartDateDesc();

    // Subscriptions for a specific user
    List<AMCSubscription> findByUserOrderByStartDateDesc(User user);

    boolean existsByTransactionId(String transactionId);
}
