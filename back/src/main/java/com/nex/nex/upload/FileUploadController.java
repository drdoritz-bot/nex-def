package com.nex.nex.upload;

import com.nex.nex.common.ApiResponse;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/files")
public class FileUploadController {

    private final FileUploadService fileUploadService;

    public FileUploadController(FileUploadService fileUploadService) {
        this.fileUploadService = fileUploadService;
    }

    @PostMapping("/upload")
    public ResponseEntity<ApiResponse<FileDto>> upload(
            @RequestParam("file") MultipartFile file,
            @RequestParam("roomCode") String roomCode,
            @AuthenticationPrincipal String userId,
            @RequestParam(required = false) String guestName) {
        FileDto dto = fileUploadService.upload(file, roomCode, userId, guestName);
        return ResponseEntity.ok(ApiResponse.ok("Arquivo enviado", dto));
    }

    @GetMapping("/{fileId}/download")
    public ResponseEntity<Resource> download(@PathVariable UUID fileId) {
        Resource resource = fileUploadService.download(fileId);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + resource.getFilename() + "\"")
                .contentType(MediaType.APPLICATION_OCTET_STREAM)
                .body(resource);
    }

    @GetMapping("/rooms/{roomCode}")
    public ResponseEntity<ApiResponse<List<FileDto>>> getRoomFiles(@PathVariable String roomCode) {
        return ResponseEntity.ok(ApiResponse.ok(fileUploadService.getRoomFiles(roomCode)));
    }
}
