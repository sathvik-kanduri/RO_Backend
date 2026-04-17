package com.example.AWS_intro.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public class WaterSystemRequest {

    private String deviceId;
    private Boolean lpi;
    private Boolean hpi;
    private Double tds;
    private Double pureTds;
    private Integer filterRange;
    private Integer filterLifeCycle;
    private LocalDate installationDate;
    private LocalTime time;
    private String engineerName;
    private String engineerId;
    private String regionalHead;
    private String imeiCode;
    private String wifiSsid;
    private String wifiPassword;
    private Long systemRunTime;
    private String username;
    private String address;
    private String malId;
    private Double latitude;
    private Double longitude;
    private String contactNumber1;
    private String contactNumber2;
    private String simNumber;
    private Boolean isActive;

    private Double rawTds;
    private Double purTds;

    public Boolean getActive() {
        return isActive;
    }

    public void setActive(Boolean active) {
        isActive = active;
    }

    public Double getRawTds() {
        return rawTds;
    }

    public void setRawTds(Double rawTds) {
        this.rawTds = rawTds;
    }

    public Double getPurTds() {
        return purTds;
    }

    public void setPurTds(Double purTds) {
        this.purTds = purTds;
    }

    public Integer getRawFilterRange() {
        return rawFilterRange;
    }

    public void setRawFilterRange(Integer rawFilterRange) {
        this.rawFilterRange = rawFilterRange;
    }

    public Integer getPurFilterRange() {
        return purFilterRange;
    }

    public void setPurFilterRange(Integer purFilterRange) {
        this.purFilterRange = purFilterRange;
    }

    public Double getRawWaterFlow() {
        return rawWaterFlow;
    }

    public void setRawWaterFlow(Double rawWaterFlow) {
        this.rawWaterFlow = rawWaterFlow;
    }

    public Double getWasteWaterFlow() {
        return wasteWaterFlow;
    }

    public void setWasteWaterFlow(Double wasteWaterFlow) {
        this.wasteWaterFlow = wasteWaterFlow;
    }

    public String getInstallationPlace() {
        return installationPlace;
    }

    public void setInstallationPlace(String installationPlace) {
        this.installationPlace = installationPlace;
    }

    public String getUserEmail() {
        return userEmail;
    }

    public void setUserEmail(String userEmail) {
        this.userEmail = userEmail;
    }

    public String getPowerStatus() {
        return powerStatus;
    }

    public void setPowerStatus(String powerStatus) {
        this.powerStatus = powerStatus;
    }

    public Boolean getStatus() {
        return status;
    }

    public void setStatus(Boolean status) {
        this.status = status;
    }

    private Integer rawFilterRange;
    private Integer purFilterRange;

    private Double rawWaterFlow;
    private Double wasteWaterFlow;

    private String installationPlace;

    private String userEmail;   // instead of malId

    private String powerStatus; // ON / OFF

    private Boolean status; // instead of isActive
    // Getters and Setters

    public String getDeviceId() { return deviceId; }
    public void setDeviceId(String deviceId) { this.deviceId = deviceId; }

    public Boolean getLpi() { return lpi; }
    public void setLpi(Boolean lpi) { this.lpi = lpi; }

    public Boolean getHpi() { return hpi; }
    public void setHpi(Boolean hpi) { this.hpi = hpi; }

    public Double getTds() { return tds; }
    public void setTds(Double tds) { this.tds = tds; }

    public Double getPureTds() { return pureTds; }
    public void setPureTds(Double pureTds) { this.pureTds = pureTds; }

    public Integer getFilterRange() { return filterRange; }
    public void setFilterRange(Integer filterRange) { this.filterRange = filterRange; }

    public Integer getFilterLifeCycle() { return filterLifeCycle; }
    public void setFilterLifeCycle(Integer filterLifeCycle) { this.filterLifeCycle = filterLifeCycle; }

    public LocalDate getInstallationDate() { return installationDate; }
    public void setInstallationDate(LocalDate installationDate) { this.installationDate = installationDate; }

    public LocalTime getTime() { return time; }
    public void setTime(LocalTime time) { this.time = time; }

    public String getEngineerName() { return engineerName; }
    public void setEngineerName(String engineerName) { this.engineerName = engineerName; }

    public String getEngineerId() { return engineerId; }
    public void setEngineerId(String engineerId) { this.engineerId = engineerId; }

    public String getRegionalHead() { return regionalHead; }
    public void setRegionalHead(String regionalHead) { this.regionalHead = regionalHead; }

    public String getImeiCode() { return imeiCode; }
    public void setImeiCode(String imeiCode) { this.imeiCode = imeiCode; }

    public String getWifiSsid() { return wifiSsid; }
    public void setWifiSsid(String wifiSsid) { this.wifiSsid = wifiSsid; }

    public String getWifiPassword() { return wifiPassword; }
    public void setWifiPassword(String wifiPassword) { this.wifiPassword = wifiPassword; }

    public Long getSystemRunTime() { return systemRunTime; }
    public void setSystemRunTime(Long systemRunTime) { this.systemRunTime = systemRunTime; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getMalId() { return malId; }
    public void setMalId(String malId) { this.malId = malId; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public String getContactNumber1() { return contactNumber1; }
    public void setContactNumber1(String contactNumber1) { this.contactNumber1 = contactNumber1; }

    public String getContactNumber2() { return contactNumber2; }
    public void setContactNumber2(String contactNumber2) { this.contactNumber2 = contactNumber2; }

    public String getSimNumber() { return simNumber; }
    public void setSimNumber(String simNumber) { this.simNumber = simNumber; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
