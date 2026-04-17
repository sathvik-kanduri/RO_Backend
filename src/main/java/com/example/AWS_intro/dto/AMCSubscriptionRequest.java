package com.example.AWS_intro.dto;

import java.math.BigDecimal;

public class AMCSubscriptionRequest {
    // Plant identified by macAddress (mirrors Django's SlugRelatedField)
    private String plantMacAddress;
    private String planName;
    private BigDecimal amount;
    private String transactionId;

    public String getPlantMacAddress() { return plantMacAddress; }
    public void setPlantMacAddress(String plantMacAddress) { this.plantMacAddress = plantMacAddress; }

    public String getPlanName() { return planName; }
    public void setPlanName(String planName) { this.planName = planName; }

    public BigDecimal getAmount() { return amount; }
    public void setAmount(BigDecimal amount) { this.amount = amount; }

    public String getTransactionId() { return transactionId; }
    public void setTransactionId(String transactionId) { this.transactionId = transactionId; }
}
