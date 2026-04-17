package com.example.AWS_intro.entities;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalTime;

@Entity
@Table(name = "water_system_data")
public class WaterSystemData {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long sno;

    @Column(name = "device_id", nullable = false, length = 15)
    private String deviceId;

    @Column(name = "lpi")
    private Boolean lpi;

    @Column(name = "hpi")
    private Boolean hpi;

    @Column(name = "tds")
    private Double tds;

    @Column(name = "pure_tds")
    private Double pureTds;

    @Column(name = "filter_range")
    private Integer filterRange;

    @Column(name = "filter_life_cycle")
    private Integer filterLifeCycle;

    @Column(name = "installation_date")
    private LocalDate installationDate;

    @Column(name = "time")
    private LocalTime time;

    @Column(name = "engineer_name", length = 100)
    private String engineerName;

    @Column(name = "engineer_id", length = 50)
    private String engineerId;

    @Column(name = "regional_head", length = 100)
    private String regionalHead;

    @Column(name = "imei_code", length = 20)
    private String imeiCode;

    @Column(name = "wifi_ssid", length = 100)
    private String wifiSsid;

    @Column(name = "wifi_password", length = 100)
    private String wifiPassword;

    @Column(name = "system_run_time")
    private Long systemRunTime;

    @Column(name = "username", length = 100)
    private String username;

    @Column(name = "address", columnDefinition = "TEXT")
    private String address;

    @Column(name = "mal_id", length = 50)
    private String malId;

    @Column(name = "latitude")
    private Double latitude;

    @Column(name = "longitude")
    private Double longitude;

    @Column(name = "contact_number1", length = 15)
    private String contactNumber1;

    @Column(name = "contact_number2", length = 15)
    private String contactNumber2;

    @Column(name = "sim_number", length = 50)
    private String simNumber;

    @Column(name = "is_active")
    private Boolean isActive;


    @Column(name = "raw_tds")
    private Double rawTds;

    @Column(name = "pur_tds")
    private Double purTds;

    @Column(name = "raw_filter_range")
    private Integer rawFilterRange;

    @Column(name = "pur_filter_range")
    private Integer purFilterRange;

    @Column(name = "raw_water_flow")
    private Double rawWaterFlow;

    @Column(name = "waste_water_flow")
    private Double wasteWaterFlow;

    @Column(name = "installation_place")
    private String installationPlace;

    @Column(name = "user_email")
    private String userEmail;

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

    @Column(name = "power_status")
    private String powerStatus;

    @Column(name = "status")
    private Boolean status;

    // Getters and Setters

    public Long getSno() { return sno; }
    public void setSno(Long sno) { this.sno = sno; }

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
