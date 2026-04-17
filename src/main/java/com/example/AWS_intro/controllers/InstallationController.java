package com.example.AWS_intro.controllers;


import com.example.AWS_intro.entities.Installation;
import com.example.AWS_intro.entities.InstallationRequest;
import com.example.AWS_intro.services.InstallationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/installations")
public class InstallationController {

    @Autowired
    private InstallationService installationService;

    @PostMapping
    public Installation createInstallation(@RequestBody InstallationRequest request) {
        return installationService.createFromRequest(request);
    }

    @GetMapping("/user/{userId}")
    public List<Installation> getByUserId(@PathVariable Long userId) {
        return installationService.getByUserId(userId);
    }

    @PutMapping("/{id}")
    public Installation updateInstallation(@PathVariable Long id, @RequestBody Installation installation) {
        return installationService.updateInstallation(id, installation);
    }

    @GetMapping
    public List<Installation> getInstallations() {
        return installationService.getAllInstallations();
    }

    @GetMapping("/{id}")
    public Installation getInstallation(@PathVariable Long id) {
        return installationService.getInstallation(id);
    }

    @DeleteMapping("/{id}")
    public String deleteInstallation(@PathVariable Long id) {
        installationService.deleteInstallation(id);
        return "Installation deleted";
    }
}
