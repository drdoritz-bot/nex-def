package com.nex.nex.dm;

import com.nex.nex.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/dm")
public class DirectMessageController {

    private final DirectMessageService dmService;

    public DirectMessageController(DirectMessageService dmService) {
        this.dmService = dmService;
    }

    @GetMapping("/conversations")
    public ResponseEntity<ApiResponse<List<ConversationDto>>> getConversations(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(ApiResponse.ok(dmService.getConversations(UUID.fromString(userId))));
    }

    @PostMapping("/send/{receiverId}")
    public ResponseEntity<ApiResponse<DirectMessageDto>> send(
            @AuthenticationPrincipal String userId,
            @PathVariable UUID receiverId,
            @RequestBody SendDmRequest req) {
        DirectMessageDto dto = dmService.sendMessage(UUID.fromString(userId), receiverId, req.content());
        return ResponseEntity.ok(ApiResponse.ok(dto));
    }

    @GetMapping("/conversations/{conversationId}/messages")
    public ResponseEntity<ApiResponse<List<DirectMessageDto>>> getHistory(
            @AuthenticationPrincipal String userId,
            @PathVariable UUID conversationId,
            @RequestParam(defaultValue = "0") int page) {
        return ResponseEntity.ok(ApiResponse.ok(dmService.getHistory(conversationId, UUID.fromString(userId), page)));
    }

    @PatchMapping("/conversations/{conversationId}/read")
    public ResponseEntity<ApiResponse<Void>> markRead(
            @AuthenticationPrincipal String userId,
            @PathVariable UUID conversationId) {
        dmService.markRead(conversationId, UUID.fromString(userId));
        return ResponseEntity.ok(ApiResponse.ok("Mensagens marcadas como lidas", null));
    }

    @DeleteMapping("/messages/{messageId}")
    public ResponseEntity<ApiResponse<Void>> deleteMessage(
            @AuthenticationPrincipal String userId,
            @PathVariable UUID messageId) {
        dmService.deleteMessage(messageId, UUID.fromString(userId));
        return ResponseEntity.ok(ApiResponse.ok("Mensagem excluída", null));
    }
}
