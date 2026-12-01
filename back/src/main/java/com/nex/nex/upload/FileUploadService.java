package com.nex.nex.upload;

import com.nex.nex.common.ConectaException;
import com.nex.nex.room.Room;
import com.nex.nex.room.RoomRepository;
import com.nex.nex.user.User;
import com.nex.nex.user.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Arrays;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class FileUploadService {

    @Value("${upload.dir}")
    private String uploadDir;

    @Value("${upload.max-size-bytes}")
    private long maxSizeBytes;

    @Value("${upload.allowed-types}")
    private String allowedTypes;

    private final UploadedFileRepository fileRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;

    public FileUploadService(UploadedFileRepository fileRepository,
                             RoomRepository roomRepository,
                             UserRepository userRepository) {
        this.fileRepository = fileRepository;
        this.roomRepository = roomRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public FileDto upload(MultipartFile file, String roomCode, String userId, String guestName) {
        validateFile(file);

        Room room = roomRepository.findByCodeAndActiveTrue(roomCode)
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada"));

        String storedName = UUID.randomUUID() + "_" + sanitizeFilename(file.getOriginalFilename());
        Path targetPath = Paths.get(uploadDir).resolve(storedName);

        try {
            Files.createDirectories(targetPath.getParent());
            Files.copy(file.getInputStream(), targetPath, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw ConectaException.badRequest("Erro ao salvar arquivo");
        }

        UploadedFile entity = new UploadedFile();
        entity.setOriginalName(file.getOriginalFilename());
        entity.setStoredName(storedName);
        entity.setContentType(file.getContentType());
        entity.setSizeBytes(file.getSize());
        entity.setRoom(room);

        if (userId != null) {
            userRepository.findById(UUID.fromString(userId)).ifPresent(entity::setUploader);
        } else {
            entity.setUploaderGuestName(guestName != null ? guestName : "Visitante");
        }

        fileRepository.save(entity);
        return toDto(entity);
    }

    public Resource download(UUID fileId) {
        UploadedFile entity = fileRepository.findById(fileId)
                .orElseThrow(() -> ConectaException.notFound("Arquivo não encontrado"));
        try {
            Path path = Paths.get(uploadDir).resolve(entity.getStoredName()).normalize();
            Resource resource = new UrlResource(path.toUri());
            if (!resource.exists()) throw ConectaException.notFound("Arquivo não encontrado no servidor");
            return resource;
        } catch (MalformedURLException e) {
            throw ConectaException.notFound("Arquivo inválido");
        }
    }

    public List<FileDto> getRoomFiles(String roomCode) {
        Room room = roomRepository.findByCodeAndActiveTrue(roomCode)
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada"));
        return fileRepository.findByRoomIdOrderByCreatedAtDesc(room.getId())
                .stream().map(this::toDto).toList();
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) throw ConectaException.badRequest("Arquivo vazio");
        if (file.getSize() > maxSizeBytes) throw ConectaException.badRequest("Arquivo excede o tamanho máximo de 50MB");

        Set<String> allowed = Set.of(allowedTypes.split(","));
        String ct = file.getContentType();
        if (ct == null || !allowed.contains(ct)) {
            throw ConectaException.badRequest("Tipo de arquivo não permitido: " + ct);
        }
    }

    private String sanitizeFilename(String name) {
        if (name == null) return "file";
        return name.replaceAll("[^a-zA-Z0-9._-]", "_");
    }

    private FileDto toDto(UploadedFile f) {
        return new FileDto(f.getId(), f.getOriginalName(), f.getContentType(),
                f.getSizeBytes(), f.getUploaderName(),
                "/api/files/" + f.getId() + "/download", f.getCreatedAt());
    }
}
