package com.example.AWS_intro.controllers;

import com.example.AWS_intro.entities.Technician;
import com.example.AWS_intro.services.TechnicianService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/Technician")
public class TechnicianController {

    private final TechnicianService service;

    public TechnicianController(TechnicianService service) {
        this.service = service;
    }

    // CREATE
    @PostMapping
    public Technician create(@RequestBody Technician user) {
        return service.save(user);
    }

    // READ ALL
    @GetMapping
    public List<Technician> getAll() {
        return service.getAll();
    }

    // READ BY ID
    @GetMapping("/{id}")
    public Technician getById(@PathVariable Long id) {
        return service.getById(id);
    }

    // UPDATE
    @PutMapping("/{id}")
    public Technician update(@PathVariable Long id, @RequestBody Technician user) {
        return service.update(id, user);
    }

    // DELETE
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.delete(id);
    }
}
