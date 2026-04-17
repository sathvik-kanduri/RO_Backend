package com.example.AWS_intro.services;


import com.example.AWS_intro.dto.ROPlantRequest;
import com.example.AWS_intro.entities.ROPlant;
import com.example.AWS_intro.entities.User;

import java.util.List;

public interface ROPlantService {

    List<ROPlant> getPlants(User currentUser);

    ROPlant getPlantByMac(String macAddress);

    ROPlant createPlant(ROPlantRequest request, User currentUser);

    void deletePlant(Long plantId, User currentUser);
}
