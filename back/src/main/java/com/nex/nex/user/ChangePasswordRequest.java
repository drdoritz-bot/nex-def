package com.nex.nex.user;

public record ChangePasswordRequest(String currentPassword, String newPassword) {}
