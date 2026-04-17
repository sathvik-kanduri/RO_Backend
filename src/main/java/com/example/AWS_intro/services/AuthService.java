package com.example.AWS_intro.services;


import com.example.AWS_intro.dto.LoginRequest;
import com.example.AWS_intro.dto.LoginResponse;
import com.example.AWS_intro.dto.RegisterRequest;
import com.example.AWS_intro.entities.User;

public interface AuthService {

    User register(RegisterRequest request);

    LoginResponse login(LoginRequest request);

    User adminCreateUser(RegisterRequest request);
}
