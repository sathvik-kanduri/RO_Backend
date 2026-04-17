package com.example.AWS_intro.dto;

import com.fasterxml.jackson.annotation.JsonProperty;

public class LoginRequest {
    // Accepts "username" from frontend; used as identifier (username or email)
    @JsonProperty("username")
    private String identifier;
    private String password;

    public String getIdentifier() { return identifier; }
    public void setIdentifier(String identifier) { this.identifier = identifier; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
}
