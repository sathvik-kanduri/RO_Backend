package com.example.AWS_intro.controllers;

import com.example.AWS_intro.dto.WaterSystemRequest;
import com.example.AWS_intro.entities.WaterSystemData;
import com.example.AWS_intro.services.WaterSystemService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/ro_systems")
public class WaterSystemController {

    private final WaterSystemService service;

    public WaterSystemController(WaterSystemService service) {
        this.service = service;
    }

    /** GET /ro_systems */
    @GetMapping
    public ResponseEntity<List<WaterSystemData>> getAllDevices() {
        return ResponseEntity.ok(service.getAll());
    }

    /** POST /ro_systems */
    @PostMapping
    public ResponseEntity<WaterSystemData> createDevice(@RequestBody WaterSystemRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(request));
    }

    /** GET /ro_systems/{deviceId} */
    @GetMapping("/{deviceId}")
    public ResponseEntity<WaterSystemData> getDevice(@PathVariable String deviceId) {
        return ResponseEntity.ok(service.getByDeviceId(deviceId));
    }

    /** PUT /devices/{deviceId} */
    @PutMapping("/{deviceId}")
    public ResponseEntity<WaterSystemData> updateDevice(
            @PathVariable String deviceId,
            @RequestBody WaterSystemRequest request) {
        return ResponseEntity.ok(service.update(deviceId, request));
    }

    /** DELETE /devices/{deviceId} */
    @DeleteMapping("/{deviceId}")
    public ResponseEntity<Map<String, String>> deleteDevice(@PathVariable String deviceId) {
        service.delete(deviceId);
        return ResponseEntity.ok(Map.of("message", "Device deleted successfully."));
    }

    @GetMapping("/user/{username}")
    public ResponseEntity<List<WaterSystemData>> getByUsername(@PathVariable String username) {
        return ResponseEntity.ok(service.getByUsername(username));
    }
}
