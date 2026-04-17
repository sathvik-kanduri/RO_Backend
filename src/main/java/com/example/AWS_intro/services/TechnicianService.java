package com.example.AWS_intro.services;

import com.example.AWS_intro.entities.Technician;
import com.example.AWS_intro.repositories.TechnicianRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class TechnicianService {

    private final TechnicianRepository repo;

    public TechnicianService(TechnicianRepository repo) {
        this.repo = repo;
    }

    // CREATE
    public Technician save(Technician user) {
        return repo.save(user);
    }

    // READ ALL
    public List<Technician> getAll() {
        return repo.findAll();
    }

    // READ BY ID
    public Technician getById(Long id) {
        return repo.findById(id).orElse(null);
    }

    // UPDATE
    public Technician update(Long id, Technician newUser) {
        return repo.findById(id).map(user -> {
            user.setFullName(newUser.getFullName());
            user.setEmailAddress(newUser.getEmailAddress());
            user.setPhoneNumber(newUser.getPhoneNumber());
            user.setDeviceModel(newUser.getDeviceModel());
            user.setSimNum(newUser.getSimNum());
            user.setImeiNumber(newUser.getImeiNumber());
            return repo.save(user);
        }).orElse(null);
    }

    // DELETE
    public void delete(Long id) {
        repo.deleteById(id);
    }
}
