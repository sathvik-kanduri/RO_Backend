package com.example.AWS_intro.repositories;

import com.example.AWS_intro.entities.Installation;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface InstallationRepository extends JpaRepository<Installation, Long> {
    List<Installation> findAllByUserId(Long userId);

    boolean existsByDeviceId(String deviceId);
}