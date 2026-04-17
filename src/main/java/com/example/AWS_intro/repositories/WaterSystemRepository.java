package com.example.AWS_intro.repositories;

import com.example.AWS_intro.entities.WaterSystemData;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface WaterSystemRepository extends JpaRepository<WaterSystemData, Long> {

    Optional<WaterSystemData> findByDeviceId(String deviceId);

    void deleteByDeviceId(String deviceId);

    List<WaterSystemData> findByUsername(String username);
}
