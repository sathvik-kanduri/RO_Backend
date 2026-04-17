package com.example.AWS_intro.services.impl;

import com.example.AWS_intro.dto.WaterSystemRequest;
import com.example.AWS_intro.entities.WaterSystemData;
import com.example.AWS_intro.repositories.InstallationRepository;
import com.example.AWS_intro.repositories.WaterSystemRepository;
import com.example.AWS_intro.services.WaterSystemService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class WaterSystemServiceImpl implements WaterSystemService {

    private final WaterSystemRepository repository;

    private final InstallationRepository installationRepository;

    public WaterSystemServiceImpl(WaterSystemRepository repository,
                                  InstallationRepository installationRepository) {
        this.repository = repository;
        this.installationRepository = installationRepository;
    }
    @Override
    public List<WaterSystemData> getAll() {
        return repository.findAll();
    }

    @Override
    public WaterSystemData create(WaterSystemRequest request) {
        if (repository.findByDeviceId(request.getDeviceId()).isPresent()) {
            throw new IllegalArgumentException("Device already exists: " + request.getDeviceId());
        }
        // ✅ CHECK IF DEVICE IS INSTALLED
        if (!installationRepository.existsByDeviceId(request.getDeviceId())) {
            throw new IllegalArgumentException(
                    "Device is not installed. Cannot accept data for device: " + request.getDeviceId()
            );
        }

        // Existing check
        if (repository.findByDeviceId(request.getDeviceId()).isPresent()) {
            throw new IllegalArgumentException("Device already exists: " + request.getDeviceId());
        }

        WaterSystemData data = new WaterSystemData();

        data.setDeviceId(request.getDeviceId());
        data.setLpi(request.getLpi());
        data.setHpi(request.getHpi());
        data.setTds(request.getTds());
        data.setPureTds(request.getPureTds());
        data.setFilterRange(request.getFilterRange());
        data.setFilterLifeCycle(request.getFilterLifeCycle());
        data.setInstallationDate(request.getInstallationDate());
        data.setTime(request.getTime());
        data.setEngineerName(request.getEngineerName());
        data.setEngineerId(request.getEngineerId());
        data.setRegionalHead(request.getRegionalHead());
        data.setImeiCode(request.getImeiCode());
        data.setWifiSsid(request.getWifiSsid());
        data.setWifiPassword(request.getWifiPassword());
        data.setSystemRunTime(request.getSystemRunTime());
        data.setUsername(request.getUsername());
        data.setAddress(request.getAddress());
        data.setMalId(request.getMalId());
        data.setLatitude(request.getLatitude());
        data.setLongitude(request.getLongitude());
        data.setContactNumber1(request.getContactNumber1());
        data.setContactNumber2(request.getContactNumber2());
        data.setSimNumber(request.getSimNumber());
        data.setIsActive(request.getIsActive());

        data.setRawTds(request.getRawTds());
        data.setPurTds(request.getPurTds());

        data.setRawFilterRange(request.getRawFilterRange());
        data.setPurFilterRange(request.getPurFilterRange());

        data.setRawWaterFlow(request.getRawWaterFlow());
        data.setWasteWaterFlow(request.getWasteWaterFlow());

        data.setInstallationPlace(request.getInstallationPlace());

        data.setUserEmail(request.getUserEmail());

        data.setPowerStatus(request.getPowerStatus());

        data.setIsActive(request.getStatus()); // or rename field
        return repository.save(data);
    }

    @Override
    public WaterSystemData getByDeviceId(String deviceId) {
        return repository.findByDeviceId(deviceId)
                .orElseThrow(() -> new IllegalArgumentException("Device not found: " + deviceId));
    }

    @Override
    public WaterSystemData update(String deviceId, WaterSystemRequest request) {
        WaterSystemData data = repository.findByDeviceId(deviceId)
                .orElseThrow(() -> new IllegalArgumentException("Device not found: " + deviceId));

        if (!installationRepository.existsByDeviceId(deviceId)) {
            throw new IllegalArgumentException("Device not installed: " + deviceId);
        }

        if (request.getLpi() != null) data.setLpi(request.getLpi());
        if (request.getHpi() != null) data.setHpi(request.getHpi());
        if (request.getTds() != null) data.setTds(request.getTds());
        if (request.getPureTds() != null) data.setPureTds(request.getPureTds());
        if (request.getFilterRange() != null) data.setFilterRange(request.getFilterRange());
        if (request.getFilterLifeCycle() != null) data.setFilterLifeCycle(request.getFilterLifeCycle());
        if (request.getInstallationDate() != null) data.setInstallationDate(request.getInstallationDate());
        if (request.getTime() != null) data.setTime(request.getTime());
        if (request.getEngineerName() != null) data.setEngineerName(request.getEngineerName());
        if (request.getEngineerId() != null) data.setEngineerId(request.getEngineerId());
        if (request.getRegionalHead() != null) data.setRegionalHead(request.getRegionalHead());
        if (request.getImeiCode() != null) data.setImeiCode(request.getImeiCode());
        if (request.getWifiSsid() != null) data.setWifiSsid(request.getWifiSsid());
        if (request.getWifiPassword() != null) data.setWifiPassword(request.getWifiPassword());
        if (request.getSystemRunTime() != null) data.setSystemRunTime(request.getSystemRunTime());
        if (request.getUsername() != null) data.setUsername(request.getUsername());
        if (request.getAddress() != null) data.setAddress(request.getAddress());
        if (request.getMalId() != null) data.setMalId(request.getMalId());
        if (request.getLatitude() != null) data.setLatitude(request.getLatitude());
        if (request.getLongitude() != null) data.setLongitude(request.getLongitude());
        if (request.getContactNumber1() != null) data.setContactNumber1(request.getContactNumber1());
        if (request.getContactNumber2() != null) data.setContactNumber2(request.getContactNumber2());
        if (request.getSimNumber() != null) data.setSimNumber(request.getSimNumber());
        if (request.getIsActive() != null) data.setIsActive(request.getIsActive());
        if (request.getRawTds() != null) data.setRawTds(request.getRawTds());
        if (request.getPurTds() != null) data.setPurTds(request.getPurTds());

        if (request.getRawFilterRange() != null) data.setRawFilterRange(request.getRawFilterRange());
        if (request.getPurFilterRange() != null) data.setPurFilterRange(request.getPurFilterRange());

        if (request.getRawWaterFlow() != null) data.setRawWaterFlow(request.getRawWaterFlow());
        if (request.getWasteWaterFlow() != null) data.setWasteWaterFlow(request.getWasteWaterFlow());

        if (request.getInstallationPlace() != null) data.setInstallationPlace(request.getInstallationPlace());

        if (request.getUserEmail() != null) data.setUserEmail(request.getUserEmail());

        if (request.getPowerStatus() != null) data.setPowerStatus(request.getPowerStatus());

        if (request.getStatus() != null) data.setIsActive(request.getStatus());

        return repository.save(data);
    }

    @Override
    @Transactional
    public void delete(String deviceId) {
        if (!repository.findByDeviceId(deviceId).isPresent()) {
            throw new IllegalArgumentException("Device not found: " + deviceId);
        }
        repository.deleteByDeviceId(deviceId);
    }

    @Override
    public List<WaterSystemData> getByUsername(String username) {
        return repository.findByUsername(username);
    }
}
