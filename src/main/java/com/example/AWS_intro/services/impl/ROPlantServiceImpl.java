package com.example.AWS_intro.services.impl;


import com.example.AWS_intro.dto.ROPlantRequest;
import com.example.AWS_intro.entities.ROPlant;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.enums.UserRole;
import com.example.AWS_intro.repositories.ROPlantRepository;
import com.example.AWS_intro.repositories.UserRepository;
import com.example.AWS_intro.services.ROPlantService;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ROPlantServiceImpl implements ROPlantService {

    private final ROPlantRepository plantRepository;
    private final UserRepository userRepository;

    public ROPlantServiceImpl(ROPlantRepository plantRepository, UserRepository userRepository) {
        this.plantRepository = plantRepository;
        this.userRepository = userRepository;
    }

    @Override
    public ROPlant getPlantByMac(String macAddress) {
        return plantRepository.findByMacAddress(macAddress)
                .orElseThrow(() -> new IllegalArgumentException("Plant not found for MAC: " + macAddress));
    }

    @Override
    public List<ROPlant> getPlants(User currentUser) {
        if (currentUser.getRole() == UserRole.ADMIN || currentUser.getRole() == UserRole.ENGINEER) {
            return plantRepository.findAllByOrderByCreatedAtDesc();
        }
        // USER sees only their own plants
        return plantRepository.findByOwnerOrderByCreatedAtDesc(currentUser);
    }

    @Override
    public ROPlant createPlant(ROPlantRequest request, User currentUser) {
        ROPlant plant = new ROPlant();
        plant.setName(request.getName());
        plant.setAddress(request.getAddress());
        plant.setLatitude(request.getLatitude());
        plant.setLongitude(request.getLongitude());
        plant.setMacAddress(request.getMacAddress());

        if (request.getCapacityLph() != null) {
            plant.setCapacityLph(request.getCapacityLph());
        }
        if (request.getStatus() != null) {
            plant.setStatus(request.getStatus());
        }
        if (request.getInstallationDate() != null) {
            plant.setInstallationDate(request.getInstallationDate());
        }

        // Admins can assign any owner; regular users are forced to own the plant themselves
        if (currentUser.getRole() == UserRole.ADMIN && request.getOwnerId() != null) {
            User owner = userRepository.findById(request.getOwnerId())
                    .orElseThrow(() -> new IllegalArgumentException("Owner not found."));
            plant.setOwner(owner);
        } else {
            plant.setOwner(currentUser);
        }

        return plantRepository.save(plant);
    }

    @Override
    public void deletePlant(Long plantId, User currentUser) {
        ROPlant plant = plantRepository.findById(plantId)
                .orElseThrow(() -> new IllegalArgumentException("Plant not found."));
        plantRepository.delete(plant);
    }
}
