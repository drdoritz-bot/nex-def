package com.nex.nex.moderation;

import com.nex.nex.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/rooms/{roomCode}/moderation")
public class ModerationController {

    private final ModerationService moderationService;

    public ModerationController(ModerationService moderationService) {
        this.moderationService = moderationService;
    }

    @PostMapping("/kick/{participantId}")
    public ResponseEntity<ApiResponse<Void>> kick(
            @PathVariable String roomCode,
            @PathVariable UUID participantId,
            @AuthenticationPrincipal String userId) {
        moderationService.kickParticipant(roomCode, participantId, UUID.fromString(userId));
        return ResponseEntity.ok(ApiResponse.ok("Participante expulso", null));
    }

    @PostMapping("/promote/{participantId}")
    public ResponseEntity<ApiResponse<Void>> promote(
            @PathVariable String roomCode,
            @PathVariable UUID participantId,
            @AuthenticationPrincipal String userId) {
        moderationService.promoteToModerator(roomCode, participantId, UUID.fromString(userId));
        return ResponseEntity.ok(ApiResponse.ok("Participante promovido a moderador", null));
    }

    @PostMapping("/demote/{participantId}")
    public ResponseEntity<ApiResponse<Void>> demote(
            @PathVariable String roomCode,
            @PathVariable UUID participantId,
            @AuthenticationPrincipal String userId) {
        moderationService.demoteModerator(roomCode, participantId, UUID.fromString(userId));
        return ResponseEntity.ok(ApiResponse.ok("Moderador rebaixado", null));
    }
}
