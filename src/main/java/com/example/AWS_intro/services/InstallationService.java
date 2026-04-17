package com.example.AWS_intro.services;


import com.example.AWS_intro.entities.Installation;
import com.example.AWS_intro.entities.InstallationRequest;
import com.example.AWS_intro.repositories.InstallationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class InstallationService {

    @Autowired
    private InstallationRepository installationRepository;

    public Installation createFromRequest(InstallationRequest req) {
        Installation installation = new Installation();
        installation.setUserId(req.getUserId());
        installation.setFullName(req.getFullName());
        installation.setPhoneNumber(req.getPhoneNumber());
        installation.setEmail(req.getEmail());
        installation.setAddress(req.getAddress());
        installation.setCity(req.getCity());
        installation.setPincode(req.getPincode());
        installation.setPlanName(req.getPlanName());
        installation.setPlanPrice(req.getPlanPrice());
        installation.setPropertyType(req.getPropertyType());
        installation.setWaterSource(req.getWaterSource());
        installation.setScheduledDate(req.getScheduledDate());
        installation.setDeviceId(req.getDeviceId());
        installation.setUserRole(req.getUserRole());
        installation.setWifiSsid(req.getWifiSsid());
        installation.setSimNumber(req.getSimNumber());
        installation.setImeiNumber(req.getImeiNumber());
        installation.setFilterRange(req.getFilterRange());
        installation.setRegionalHead(req.getRegionalHead());
        installation.setLocation(req.getLocation());
        installation.setTime(req.getTime());
        installation.setLatitude(req.getLatitude());
        installation.setLongitude(req.getLongitude());
        return installationRepository.save(installation);
    }

    public Installation updateInstallation(Long id, Installation newData) {

        Installation existing = installationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Installation not found"));

        existing.setUserId(newData.getUserId());
        existing.setFullName(newData.getFullName());
        existing.setPhoneNumber(newData.getPhoneNumber());
        existing.setEmail(newData.getEmail());
        existing.setAddress(newData.getAddress());
        existing.setCity(newData.getCity());
        existing.setPincode(newData.getPincode());
        existing.setPlanName(newData.getPlanName());
        existing.setPlanPrice(newData.getPlanPrice());
        existing.setPropertyType(newData.getPropertyType());
        existing.setWaterSource(newData.getWaterSource());
        existing.setStatus(newData.getStatus());
        existing.setScheduledDate(newData.getScheduledDate());
        existing.setTechnicianId(newData.getTechnicianId());
        existing.setDeviceId(newData.getDeviceId());
        existing.setUserRole(newData.getUserRole());
        existing.setWifiSsid(newData.getWifiSsid());
        existing.setSimNumber(newData.getSimNumber());
        existing.setImeiNumber(newData.getImeiNumber());
        existing.setFilterRange(newData.getFilterRange());
        existing.setRegionalHead(newData.getRegionalHead());
        existing.setLocation(newData.getLocation());
        existing.setTime(newData.getTime());
        existing.setLatitude(newData.getLatitude());
        existing.setLongitude(newData.getLongitude());

        return installationRepository.save(existing);
    }

    public List<Installation> getAllInstallations() {
        return installationRepository.findAll();
    }

    public Installation getInstallation(Long id) {
        return installationRepository.findById(id).orElse(null);
    }

    public void deleteInstallation(Long id) {
        installationRepository.deleteById(id);
    }

    public List<Installation> getByUserId(Long userId) {
        return installationRepository.findAllByUserId(userId);
    }
}
