package com.example.AWS_intro.controllers;

import com.example.AWS_intro.dto.LoginRequest;
import com.example.AWS_intro.dto.LoginResponse;
import com.example.AWS_intro.dto.RegisterRequest;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.services.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * Handles authentication endpoints.
 *
 * Base path: /api/v1/auth
 */
@RestController
@RequestMapping("/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    /**
     * POST /api/v1/auth/register/
     * Register a new user (role defaults to USER).
     */
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody RegisterRequest request) {
        User user = authService.register(request);
        System.out.println(user);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                        "message", "User registered successfully.",
                        "id", user.getId(),
                        "username", user.getUsername(),
                        "email", user.getEmail(),
                        "role", user.getRole()
                ));
    }

    /**
     * POST /api/v1/auth/login/
     * Login with username or email + password. Returns JWT tokens.
     */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@RequestBody LoginRequest request) {
        LoginResponse response = authService.login(request);
        return ResponseEntity.ok(response);
    }
}
