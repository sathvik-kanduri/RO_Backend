package com.example.AWS_intro.controllers;


import com.example.AWS_intro.dto.ChangePasswordRequest;
import com.example.AWS_intro.dto.RegisterRequest;
import com.example.AWS_intro.dto.UserProfileResponse;
import com.example.AWS_intro.dto.UserProfileUpdateRequest;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.services.AuthService;
import com.example.AWS_intro.services.UserService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/auth")
public class UserController {

    private final UserService userService;
    private final AuthService authService;

    public UserController(UserService userService, AuthService authService) {
        this.userService = userService;
        this.authService = authService;
    }

    /** GET /api/v1/auth/profile/ */
    @GetMapping("/profile")
    public ResponseEntity<UserProfileResponse> getProfile(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(userService.getProfile(currentUser));
    }

    /** PATCH /api/v1/auth/profile/update/ */
    @PatchMapping("/profile/update")
    public ResponseEntity<UserProfileResponse> updateProfile(
            @AuthenticationPrincipal User currentUser,
            @RequestBody UserProfileUpdateRequest request) {
        return ResponseEntity.ok(userService.updateProfile(currentUser, request));
    }

    /** GET /api/v1/auth/me/ */
    @GetMapping("/me")
    public ResponseEntity<UserProfileResponse> me(@AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(userService.getProfile(currentUser));
    }

    /** PATCH /api/v1/auth/me/ */
    @PatchMapping("/me")
    public ResponseEntity<UserProfileResponse> updateMe(
            @AuthenticationPrincipal User currentUser,
            @RequestBody UserProfileUpdateRequest request) {
        return ResponseEntity.ok(userService.updateProfile(currentUser, request));
    }

    /** PATCH /api/v1/auth/{id}/ — update any user by ID (is_active, is_on_duty, etc.) */
    @PatchMapping("/{id}")
    public ResponseEntity<UserProfileResponse> updateUserById(
            @PathVariable Long id,
            @RequestBody UserProfileUpdateRequest request,
            @AuthenticationPrincipal User currentUser) {
        return ResponseEntity.ok(userService.updateUserById(id, request, currentUser));
    }

    /** POST /api/v1/auth/set_password/ — change own password */
    @PostMapping("/set_password")
    public ResponseEntity<Map<String, String>> setPassword(
            @AuthenticationPrincipal User currentUser,
            @RequestBody ChangePasswordRequest request) {
        userService.changePassword(currentUser, request);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully."));
    }

    /** GET /api/v1/auth/users/ */
    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    /** GET /api/v1/auth/engineers/ */
    @GetMapping("/engineers")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<User>> getAllEngineers() {
        return ResponseEntity.ok(userService.getAllEngineers());
    }

    /** DELETE /api/v1/auth/{id}/admin-delete/ */
    @DeleteMapping("/{id}/admin-delete")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteUser(
            @PathVariable Long id,
            @AuthenticationPrincipal User currentUser) {
        userService.deleteUser(id, currentUser);
        return ResponseEntity.ok(Map.of("message", "User deleted successfully."));
    }

    /** POST /api/v1/auth/admin/create-user — Admin creates a user with a specific role */
    @PostMapping("/admin/create-user")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> adminCreateUser(@RequestBody RegisterRequest request) {
        User user = authService.adminCreateUser(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "User created successfully.",
                "id", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "role", user.getRole()
        ));
    }
}
