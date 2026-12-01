package com.nex.nex.chat;

import com.nex.nex.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@Controller
@RestController
@RequestMapping("/api/chat")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    // WebSocket: client sends to /app/chat.send
    @MessageMapping("/chat.send")
    public void handleMessage(@Payload SendMessageRequest req, Principal principal) {
        String userId = principal != null ? principal.getName() : null;
        chatService.sendMessage(req, userId);
    }

    // REST: get message history
    @GetMapping("/rooms/{code}/history")
    public ResponseEntity<ApiResponse<List<ChatMessage>>> getHistory(
            @PathVariable String code,
            @RequestParam(defaultValue = "0") int page) {
        return ResponseEntity.ok(ApiResponse.ok(chatService.getHistory(code, page)));
    }

    // REST: delete own message
    @DeleteMapping("/messages/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteMessage(
            @PathVariable UUID id,
            @AuthenticationPrincipal String userId) {
        chatService.deleteMessage(id, userId);
        return ResponseEntity.ok(ApiResponse.ok("Mensagem excluída", null));
    }
}
