package com.example.AWS_intro.services;

import com.example.AWS_intro.dto.WaterSystemRequest;
import com.example.AWS_intro.entities.WaterSystemData;

import java.util.List;

public interface WaterSystemService {

    List<WaterSystemData> getAll();

    WaterSystemData create(WaterSystemRequest request);

    WaterSystemData getByDeviceId(String deviceId);

    WaterSystemData update(String deviceId, WaterSystemRequest request);

    void delete(String deviceId);

    List<WaterSystemData> getByUsername(String username);
}
