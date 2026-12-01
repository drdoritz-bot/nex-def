package com.nex.nex.auth;

import com.nex.nex.user.UserProfileDto;

public record AuthResponse(String accessToken, String refreshToken, UserProfileDto user) {}
