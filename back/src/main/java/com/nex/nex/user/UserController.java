package com.nex.nex.user;

import com.nex.nex.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileDto>> getMe(@AuthenticationPrincipal String userId) {
        User user = userService.findById(UUID.fromString(userId));
        return ResponseEntity.ok(ApiResponse.ok(userService.toProfileDto(user)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<UserProfileDto>> getProfile(@PathVariable UUID id) {
        User user = userService.findById(id);
        return ResponseEntity.ok(ApiResponse.ok(userService.toProfileDto(user)));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<UserProfileDto>> searchByUsername(@RequestParam String username) {
        User user = userService.findByUsername(username);
        return ResponseEntity.ok(ApiResponse.ok(userService.toProfileDto(user)));
    }

    @PatchMapping("/me")
    public ResponseEntity<ApiResponse<UserProfileDto>> updateProfile(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody UpdateProfileRequest req) {
        User updated = userService.updateProfile(UUID.fromString(userId), req);
        return ResponseEntity.ok(ApiResponse.ok("Perfil atualizado", userService.toProfileDto(updated)));
    }

    @PatchMapping("/me/status")
    public ResponseEntity<ApiResponse<Void>> updateStatus(
            @AuthenticationPrincipal String userId,
            @RequestParam UserStatus status) {
        userService.updateStatus(UUID.fromString(userId), status);
        return ResponseEntity.ok(ApiResponse.ok("Status atualizado", null));
    }

    @PostMapping("/me/change-password")
    public ResponseEntity<ApiResponse<Void>> changePassword(
            @AuthenticationPrincipal String userId,
            @RequestBody ChangePasswordRequest req) {
        userService.changePassword(UUID.fromString(userId), req.currentPassword(), req.newPassword());
        return ResponseEntity.ok(ApiResponse.ok("Senha alterada com sucesso", null));
    }
}
