package com.nex.nex.auth;

import com.nex.nex.common.ConectaException;
import com.nex.nex.security.JwtUtil;
import com.nex.nex.user.User;
import com.nex.nex.user.UserRepository;
import com.nex.nex.user.UserService;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final UserService userService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder,
                       JwtUtil jwtUtil, UserService userService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.userService = userService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (!req.password().equals(req.confirmPassword())) {
            throw ConectaException.badRequest("As senhas não coincidem");
        }
        if (userRepository.existsByEmail(req.email())) {
            throw ConectaException.conflict("E-mail já cadastrado");
        }
        if (userRepository.existsByUsername(req.username())) {
            throw ConectaException.conflict("Nome de usuário já está em uso");
        }
        User user = new User();
        user.setUsername(req.username());
        user.setEmail(req.email());
        user.setPasswordHash(passwordEncoder.encode(req.password()));
        userRepository.save(user);
        return buildAuthResponse(user);
    }

    public AuthResponse login(LoginRequest req) {
        User user = userRepository.findByEmail(req.email())
                .orElseThrow(() -> ConectaException.badRequest("Credenciais inválidas"));
        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw ConectaException.badRequest("Credenciais inválidas");
        }
        if (!user.isActive()) {
            throw ConectaException.forbidden("Conta desativada");
        }
        return buildAuthResponse(user);
    }

    public AuthResponse refresh(String refreshToken) {
        if (!jwtUtil.isValid(refreshToken)) {
            throw ConectaException.badRequest("Token inválido ou expirado");
        }
        String userId = jwtUtil.extractSubject(refreshToken);
        User user = userService.findById(java.util.UUID.fromString(userId));
        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        String idStr = user.getId().toString();
        String role = user.getRole().name();
        return new AuthResponse(
                jwtUtil.generateToken(idStr, role),
                jwtUtil.generateRefreshToken(idStr, role),
                userService.toProfileDto(user)
        );
    }
}
