package com.example.AWS_intro.services.impl;


import com.example.AWS_intro.dto.LoginRequest;
import com.example.AWS_intro.dto.LoginResponse;
import com.example.AWS_intro.dto.RegisterRequest;
import com.example.AWS_intro.dto.UserProfileResponse;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.enums.UserRole;
import com.example.AWS_intro.repositories.UserRepository;
import com.example.AWS_intro.security.JwtUtil;
import com.example.AWS_intro.services.AuthService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthServiceImpl(UserRepository userRepository,
                           PasswordEncoder passwordEncoder,
                           JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    @Override
    public User register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already taken.");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered.");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setRole(UserRole.USER); // default role

        return userRepository.save(user);
    }

    @Override
    public LoginResponse login(LoginRequest request) {
        String identifier = request.getIdentifier();

        // Try username first (case-insensitive), then email
        Optional<User> userOpt = userRepository.findByUsernameIgnoreCase(identifier);
        if (userOpt.isEmpty()) {
            userOpt = userRepository.findByEmailIgnoreCase(identifier);
        }


        User user = userOpt.orElseThrow(() ->
                new IllegalArgumentException("Invalid credentials."));

        System.out.println("RAW PASSWORD: " + request.getPassword());
        System.out.println("DB PASSWORD: " + user.getPassword());

        boolean match = passwordEncoder.matches(request.getPassword(), user.getPassword());
        System.out.println("PASSWORD MATCH: " + match);

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Invalid credentials.");
        }

        if (!user.getIsActive()) {
            throw new IllegalArgumentException("Account is disabled.");
        }

        // Update last_login timestamp
        user.setLastLogin(LocalDateTime.now());
        userRepository.save(user);

        String accessToken = jwtUtil.generateAccessToken(user.getUsername());
        String refreshToken = jwtUtil.generateRefreshToken(user.getUsername());

        UserProfileResponse profile = mapToProfileResponse(user, null);
        return new LoginResponse(accessToken, refreshToken, profile);
    }

    @Override
    public User adminCreateUser(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already taken.");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already registered.");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setPhoneNumber(request.getPhoneNumber());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());
        user.setRole(request.getRole() != null ? request.getRole() : UserRole.USER);

        return userRepository.save(user);
    }

    private UserProfileResponse mapToProfileResponse(User user, Long activeTickets) {
        UserProfileResponse dto = new UserProfileResponse();
        dto.setId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setFirstName(user.getFirstName());
        dto.setLastName(user.getLastName());
        dto.setEmail(user.getEmail());
        dto.setRole(user.getRole());
        dto.setPhoneNumber(user.getPhoneNumber());
        dto.setCity(user.getCity());
        dto.setAddress(user.getAddress());
        dto.setDepartment(user.getDepartment());
        dto.setSkills(user.getSkills());
        dto.setDateJoined(user.getDateJoined());
        dto.setLastLogin(user.getLastLogin());
        dto.setIsOnDuty(user.getIsOnDuty());
        dto.setActiveTickets(activeTickets);
        return dto;
    }
}
