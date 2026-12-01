package com.nex.nex.notification;

import com.nex.nex.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificationDto>>> getAll(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(ApiResponse.ok(notificationService.getAll(UUID.fromString(userId))));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<ApiResponse<Long>> unreadCount(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(ApiResponse.ok(notificationService.countUnread(UUID.fromString(userId))));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<ApiResponse<Void>> markAllRead(@AuthenticationPrincipal String userId) {
        notificationService.markAllRead(UUID.fromString(userId));
        return ResponseEntity.ok(ApiResponse.ok("Notificações marcadas como lidas", null));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<ApiResponse<Void>> markRead(
            @AuthenticationPrincipal String userId,
            @PathVariable UUID id) {
        notificationService.markRead(id, UUID.fromString(userId));
        return ResponseEntity.ok(ApiResponse.ok("Notificação lida", null));
    }
}
