package com.example.AWS_intro.services.impl;


import com.example.AWS_intro.dto.ChangePasswordRequest;
import com.example.AWS_intro.dto.UserProfileResponse;
import com.example.AWS_intro.dto.UserProfileUpdateRequest;
import com.example.AWS_intro.entities.User;
import com.example.AWS_intro.enums.ComplaintStatus;
import com.example.AWS_intro.enums.UserRole;
import com.example.AWS_intro.repositories.ComplaintRepository;
import com.example.AWS_intro.repositories.UserRepository;
import com.example.AWS_intro.services.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;
    private final PasswordEncoder passwordEncoder;

    public UserServiceImpl(UserRepository userRepository, ComplaintRepository complaintRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.complaintRepository = complaintRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public UserProfileResponse getProfile(User currentUser) {
        Long activeTickets = null;
        if (currentUser.getRole() == UserRole.ENGINEER) {
            activeTickets = complaintRepository.countByAssignedEngineerAndStatusIn(
                    currentUser,
                    Arrays.asList(ComplaintStatus.OPEN, ComplaintStatus.ASSIGNED, ComplaintStatus.IN_PROGRESS)
            );
        }
        return mapToProfile(currentUser, activeTickets);
    }

    @Override
    public UserProfileResponse updateProfile(User currentUser, UserProfileUpdateRequest request) {
        applyUpdates(currentUser, request);
        userRepository.save(currentUser);
        return mapToProfile(currentUser, null);
    }

    @Override
    public UserProfileResponse updateUserById(Long userId, UserProfileUpdateRequest request, User currentUser) {
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        applyUpdates(target, request);
        userRepository.save(target);
        return mapToProfile(target, null);
    }

    @Override
    public void changePassword(User currentUser, ChangePasswordRequest request) {
        if (!passwordEncoder.matches(request.getCurrentPassword(), currentUser.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect.");
        }
        if (!request.getNewPassword().equals(request.getReNewPassword())) {
            throw new IllegalArgumentException("New passwords do not match.");
        }
        currentUser.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(currentUser);
    }

    @Override
    public List<User> getAllUsers() {
        return userRepository.findAllByOrderByDateJoinedDesc();
    }

    @Override
    public List<User> getAllEngineers() {
        return userRepository.findByRole(UserRole.ENGINEER);
    }

    @Override
    public void deleteUser(Long userId, User currentUser) {
        if (currentUser.getRole() != UserRole.ADMIN) {
            throw new SecurityException("Only admins can delete users.");
        }
        if (currentUser.getId().equals(userId)) {
            throw new IllegalArgumentException("Admin cannot delete their own account.");
        }
        User target = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found."));
        userRepository.delete(target);
    }

    private void applyUpdates(User user, UserProfileUpdateRequest request) {
        if (request.getFirstName() != null) user.setFirstName(request.getFirstName());
        if (request.getLastName() != null) user.setLastName(request.getLastName());
        if (request.getPhoneNumber() != null) user.setPhoneNumber(request.getPhoneNumber());
        if (request.getCity() != null) user.setCity(request.getCity());
        if (request.getAddress() != null) user.setAddress(request.getAddress());
        if (request.getIsOnDuty() != null) user.setIsOnDuty(request.getIsOnDuty());
        if (request.getIsActive() != null) user.setIsActive(request.getIsActive());
        if (request.getSkills() != null) user.setSkills(request.getSkills());
        if (request.getDepartment() != null) user.setDepartment(request.getDepartment());
    }

    private UserProfileResponse mapToProfile(User user, Long activeTickets) {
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
