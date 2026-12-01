package com.nex.nex.room;

import com.nex.nex.common.ApiResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<RoomDto>> createRoom(
            @AuthenticationPrincipal String userId,
            @Valid @RequestBody CreateRoomRequest req) {
        RoomDto room = roomService.createRoom(userId, req);
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok("Sala criada", room));
    }

    @GetMapping("/{code}/info")
    public ResponseEntity<ApiResponse<RoomDto>> getRoomInfo(@PathVariable String code) {
        return ResponseEntity.ok(ApiResponse.ok(roomService.getRoomInfo(code)));
    }

    @PostMapping("/{code}/join")
    public ResponseEntity<ApiResponse<RoomDto>> joinRoom(
            @PathVariable String code,
            @AuthenticationPrincipal String userId,
            @RequestParam(required = false) String guestName) {
        RoomDto room = roomService.joinRoom(code, userId, guestName);
        return ResponseEntity.ok(ApiResponse.ok("Entrou na sala", room));
    }

    @PostMapping("/{code}/leave")
    public ResponseEntity<ApiResponse<Void>> leaveRoom(
            @PathVariable String code,
            @AuthenticationPrincipal String userId) {
        roomService.leaveRoom(code, userId);
        return ResponseEntity.ok(ApiResponse.ok("Saiu da sala", null));
    }

    @DeleteMapping("/{code}")
    public ResponseEntity<ApiResponse<Void>> closeRoom(
            @PathVariable String code,
            @AuthenticationPrincipal String userId) {
        roomService.closeRoom(code, userId);
        return ResponseEntity.ok(ApiResponse.ok("Sala encerrada", null));
    }
}
