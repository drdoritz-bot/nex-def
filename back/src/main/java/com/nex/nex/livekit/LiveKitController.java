package com.nex.nex.livekit;

import com.nex.nex.common.ApiResponse;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/livekit")
public class LiveKitController {

    private final LiveKitService liveKitService;

    public LiveKitController(LiveKitService liveKitService) {
        this.liveKitService = liveKitService;
    }

    @GetMapping("/token")
    public ResponseEntity<ApiResponse<String>> getToken(
            @RequestParam String roomCode,
            @AuthenticationPrincipal String userId,
            @RequestParam(required = false) String displayName) {
        // identity = userId for registered users, or a guest UUID
        String identity = userId != null ? userId : "guest-" + java.util.UUID.randomUUID();
        String name = displayName != null ? displayName : identity;
        String token = liveKitService.generateToken(roomCode, identity, name);
        return ResponseEntity.ok(ApiResponse.ok(token));
    }
}
