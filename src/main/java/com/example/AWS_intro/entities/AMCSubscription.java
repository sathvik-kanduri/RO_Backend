package com.example.AWS_intro.entities;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "amc_subscriptions")
public class AMCSubscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private com.example.AWS_intro.entities.User user;

    @ManyToOne
    @JoinColumn(name = "plant_id", nullable = false)
    private com.example.AWS_intro.entities.ROPlant plant;

    @Column(name = "plan_name", nullable = false, length = 100)
    private String planName;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal amount;

    @Column(name = "transaction_id", unique = true, nullable = false, length = 100)
    private String transactionId;

    @CreationTimestamp
    @Column(name = "start_date", updatable = false)
    private LocalDateTime startDate;

    @Column(name = "expiry_date")
    private LocalDateTime expiryDate;

    @Column(length = 20, nullable = false)
    private String status = "ACTIVE";

    /**
     * Auto-calculate expiry date before persisting.
     * AMC plans → 365 days; others → 180 days.
     */
    @PrePersist
    private void calculateExpiryDate() {
        LocalDateTime start = this.startDate != null ? this.startDate : LocalDateTime.now();
        if (this.planName != null && this.planName.toUpperCase().contains("AMC")) {
            this.expiryDate = start.plusDays(365);
        } else {
            this.expiryDate = start.plusDays(180);
        }
    }

    // Getters and Setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public ROPlant getPlant() { return plant; }
    public void setPlant(ROPlant plant) { this.plant = plant; }

    public String getPlanName() { return planName; }
    public void setPlanName(String planName) { this.planName = planName; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }

    public LocalDateTime getStartDate() { return startDate; }

    public LocalDateTime getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDateTime expiryDate) { this.expiryDate = expiryDate; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
