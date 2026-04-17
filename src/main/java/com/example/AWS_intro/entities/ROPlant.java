package com.example.AWS_intro.entities;


import com.example.AWS_intro.enums.PlantStatus;
import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "ro_plants")
public class ROPlant {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "owner_id", nullable = true)
    private User owner;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String address;

    @Column
    private Double latitude;

    @Column
    private Double longitude;

    @Column(name = "capacity_lph", nullable = false)
    private Integer capacityLph = 500;

    @Column(name = "mac_address", unique = true, nullable = false, length = 17)
    private String macAddress;

    @Enumerated(EnumType.STRING)
    @Column(length = 20, nullable = false)
    private PlantStatus status = PlantStatus.OPERATIONAL;

    @Column(name = "installation_date")
    private LocalDate installationDate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    // Getters and Setters

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getOwner() { return owner; }
    public void setOwner(User owner) { this.owner = owner; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Integer getCapacityLph() { return capacityLph; }
    public void setCapacityLph(Integer capacityLph) { this.capacityLph = capacityLph; }

    public String getMacAddress() { return macAddress; }
    public void setMacAddress(String macAddress) { this.macAddress = macAddress; }

    public PlantStatus getStatus() { return status; }
    public void setStatus(PlantStatus status) { this.status = status; }

    public LocalDate getInstallationDate() { return installationDate; }
    public void setInstallationDate(LocalDate installationDate) { this.installationDate = installationDate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
}
