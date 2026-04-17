package com.example.AWS_intro.dto;


import com.example.AWS_intro.enums.PlantStatus;

import java.time.LocalDate;

public class ROPlantRequest {
    private Long ownerId;           // Optional; admins can specify; users auto-assigned
    private String name;
    private String address;
    private Double latitude;
    private Double longitude;
    private Integer capacityLph;
    private String macAddress;
    private PlantStatus status;
    private LocalDate installationDate;

    public Long getOwnerId() { return ownerId; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }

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
}
