package com.example.AWS_intro.services;


import com.example.AWS_intro.dto.ChangePasswordRequest;
import com.example.AWS_intro.dto.UserProfileResponse;
import com.example.AWS_intro.dto.UserProfileUpdateRequest;
import com.example.AWS_intro.entities.User;

import java.util.List;

public interface UserService {

    UserProfileResponse getProfile(User currentUser);

    UserProfileResponse updateProfile(User currentUser, UserProfileUpdateRequest request);

    UserProfileResponse updateUserById(Long userId, UserProfileUpdateRequest request, User currentUser);

    void changePassword(User currentUser, ChangePasswordRequest request);

    List<User> getAllUsers();

    List<User> getAllEngineers();

    void deleteUser(Long userId, User currentUser);
}
