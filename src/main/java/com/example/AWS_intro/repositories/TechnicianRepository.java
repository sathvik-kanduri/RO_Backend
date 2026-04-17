package com.example.AWS_intro.repositories;

import com.example.AWS_intro.entities.Technician;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TechnicianRepository extends JpaRepository<Technician, Long> {
}