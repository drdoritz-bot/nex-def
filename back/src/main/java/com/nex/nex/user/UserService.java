package com.nex.nex.user;

import com.nex.nex.common.ConectaException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User findById(UUID id) {
        return userRepository.findById(id)
                .orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));
    }

    public User findByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));
    }

    public User findByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));
    }

    @Transactional
    public User updateProfile(UUID userId, UpdateProfileRequest req) {
        User user = findById(userId);
        if (req.username() != null && !req.username().equals(user.getUsername())) {
            if (userRepository.existsByUsername(req.username())) {
                throw ConectaException.conflict("Nome de usuário já está em uso");
            }
            user.setUsername(req.username());
        }
        if (req.bio() != null) user.setBio(req.bio());
        if (req.avatarUrl() != null) user.setAvatarUrl(req.avatarUrl());
        return userRepository.save(user);
    }

    @Transactional
    public void updateStatus(UUID userId, UserStatus status) {
        User user = findById(userId);
        user.setStatus(status);
        userRepository.save(user);
    }

    @Transactional
    public void changePassword(UUID userId, String currentPassword, String newPassword) {
        User user = findById(userId);
        if (!passwordEncoder.matches(currentPassword, user.getPasswordHash())) {
            throw ConectaException.badRequest("Senha atual incorreta");
        }
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    public UserProfileDto toProfileDto(User user) {
        return new UserProfileDto(
                user.getId(), user.getUsername(), user.getEmail(),
                user.getBio(), user.getAvatarUrl(), user.getStatus(),
                user.getCreatedAt()
        );
    }
}
