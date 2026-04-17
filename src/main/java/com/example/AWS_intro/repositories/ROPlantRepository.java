package com.example.AWS_intro.repositories;


import com.example.AWS_intro.entities.ROPlant;
import com.example.AWS_intro.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ROPlantRepository extends JpaRepository<ROPlant, Long> {

    Optional<ROPlant> findByMacAddress(String macAddress);

    List<ROPlant> findByOwner(User owner);

    List<ROPlant> findAllByOrderByCreatedAtDesc();

    List<ROPlant> findByOwnerOrderByCreatedAtDesc(User owner);
}
