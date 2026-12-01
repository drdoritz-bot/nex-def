package com.nex.nex.friendship;

import com.nex.nex.common.ApiResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/friends")
public class FriendshipController {

    private final FriendshipService friendshipService;

    public FriendshipController(FriendshipService friendshipService) {
        this.friendshipService = friendshipService;
    }

    @PostMapping("/request/{receiverId}")
    public ResponseEntity<ApiResponse<FriendDto>> sendRequest(
            @AuthenticationPrincipal String userId,
            @PathVariable UUID receiverId) {
        FriendDto dto = friendshipService.sendRequest(UUID.fromString(userId), receiverId);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Solicitação enviada", dto));
    }

    @PatchMapping("/{friendshipId}/accept")
    public ResponseEntity<ApiResponse<FriendDto>> accept(
            @AuthenticationPrincipal String userId,
            @PathVariable UUID friendshipId) {
        return ResponseEntity.ok(ApiResponse.ok("Solicitação aceita",
                friendshipService.respondRequest(friendshipId, UUID.fromString(userId), true)));
    }

    @PatchMapping("/{friendshipId}/decline")
    public ResponseEntity<ApiResponse<FriendDto>> decline(
            @AuthenticationPrincipal String userId,
            @PathVariable UUID friendshipId) {
        return ResponseEntity.ok(ApiResponse.ok("Solicitação recusada",
                friendshipService.respondRequest(friendshipId, UUID.fromString(userId), false)));
    }

    @DeleteMapping("/{friendshipId}")
    public ResponseEntity<ApiResponse<Void>> remove(
            @AuthenticationPrincipal String userId,
            @PathVariable UUID friendshipId) {
        friendshipService.removeFriend(friendshipId, UUID.fromString(userId));
        return ResponseEntity.ok(ApiResponse.ok("Amizade removida", null));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<FriendDto>>> getFriends(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(ApiResponse.ok(friendshipService.getFriends(UUID.fromString(userId))));
    }

    @GetMapping("/pending")
    public ResponseEntity<ApiResponse<List<FriendDto>>> getPending(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(ApiResponse.ok(friendshipService.getPendingRequests(UUID.fromString(userId))));
    }

    @GetMapping("/sent")
    public ResponseEntity<ApiResponse<List<FriendDto>>> getSent(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(ApiResponse.ok(friendshipService.getSentRequests(UUID.fromString(userId))));
    }
}
