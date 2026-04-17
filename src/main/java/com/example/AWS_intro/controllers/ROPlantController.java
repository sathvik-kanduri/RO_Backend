package com.example.AWS_intro.controllers;

import com.example.AWS_intro.dto.ROPlantRequest;
import com.example.AWS_intro.entities.ROPlant;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.services.ROPlantService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/plants")
public class ROPlantController {

    private final ROPlantService plantService;

    public ROPlantController(ROPlantService plantService) {
        this.plantService = plantService;
    }

    /** GET /api/v1/plants/ */
    @GetMapping
    public ResponseEntity<List<ROPlant>> getPlants(@AuthenticationPrincipal User currentUser) {

        return ResponseEntity.ok(plantService.getPlants(currentUser));
    }

    /** GET /api/v1/plants/{macAddress} */
    @GetMapping("/{macAddress}")
    public ResponseEntity<ROPlant> getPlantByMac(@PathVariable String macAddress) {
        return ResponseEntity.ok(plantService.getPlantByMac(macAddress));
    }

    /** POST /api/v1/plants/ */
    @PostMapping
    public ResponseEntity<ROPlant> createPlant(
            @RequestBody ROPlantRequest request,
            @AuthenticationPrincipal User currentUser) {
        ROPlant plant = plantService.createPlant(request, currentUser);
        return ResponseEntity.status(HttpStatus.CREATED).body(plant);
    }

    /** DELETE /api/v1/plants/{id}/ */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deletePlant(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        plantService.deletePlant(id, currentUser);
        return ResponseEntity.ok(Map.of("message", "Plant deleted successfully."));
    }
}
