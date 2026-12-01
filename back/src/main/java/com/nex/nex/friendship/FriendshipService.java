package com.nex.nex.friendship;

import com.nex.nex.common.ConectaException;
import com.nex.nex.notification.NotificationService;
import com.nex.nex.notification.NotificationType;
import com.nex.nex.user.User;
import com.nex.nex.user.UserRepository;
import org.springframework.context.annotation.Lazy;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class FriendshipService {

    private final FriendshipRepository friendshipRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public FriendshipService(FriendshipRepository friendshipRepository,
                             UserRepository userRepository,
                             @Lazy NotificationService notificationService) {
        this.friendshipRepository = friendshipRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public FriendDto sendRequest(UUID requesterId, UUID receiverId) {
        if (requesterId.equals(receiverId)) throw ConectaException.badRequest("Você não pode adicionar a si mesmo");

        User requester = userRepository.findById(requesterId).orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));
        User receiver = userRepository.findById(receiverId).orElseThrow(() -> ConectaException.notFound("Usuário não encontrado"));

        friendshipRepository.findBetween(requesterId, receiverId).ifPresent(f -> {
            throw ConectaException.conflict("Já existe uma relação entre estes usuários");
        });

        Friendship f = new Friendship();
        f.setRequester(requester);
        f.setReceiver(receiver);
        friendshipRepository.save(f);

        notificationService.create(receiverId, NotificationType.FRIEND_REQUEST,
                requester.getUsername() + " enviou uma solicitação de amizade", requesterId.toString());

        return toDto(f, requesterId);
    }

    @Transactional
    public FriendDto respondRequest(UUID friendshipId, UUID userId, boolean accept) {
        Friendship f = friendshipRepository.findById(friendshipId)
                .orElseThrow(() -> ConectaException.notFound("Solicitação não encontrada"));

        if (!f.getReceiver().getId().equals(userId)) throw ConectaException.forbidden("Ação não permitida");
        if (f.getStatus() != FriendshipStatus.PENDING) throw ConectaException.badRequest("Solicitação já foi respondida");

        f.setStatus(accept ? FriendshipStatus.ACCEPTED : FriendshipStatus.DECLINED);
        friendshipRepository.save(f);

        if (accept) {
            notificationService.create(f.getRequester().getId(), NotificationType.FRIEND_ACCEPTED,
                    f.getReceiver().getUsername() + " aceitou sua solicitação de amizade", userId.toString());
        }

        return toDto(f, userId);
    }

    @Transactional
    public void removeFriend(UUID friendshipId, UUID userId) {
        Friendship f = friendshipRepository.findById(friendshipId)
                .orElseThrow(() -> ConectaException.notFound("Amizade não encontrada"));
        if (!f.getRequester().getId().equals(userId) && !f.getReceiver().getId().equals(userId)) {
            throw ConectaException.forbidden("Ação não permitida");
        }
        friendshipRepository.delete(f);
    }

    @Transactional(readOnly = true)
    public List<FriendDto> getFriends(UUID userId) {
        return friendshipRepository.findAcceptedFriendships(userId).stream()
                .map(f -> toDto(f, userId)).toList();
    }

    @Transactional(readOnly = true)
    public List<FriendDto> getPendingRequests(UUID userId) {
        return friendshipRepository.findPendingRequests(userId).stream()
                .map(f -> toDto(f, userId)).toList();
    }

    @Transactional(readOnly = true)
    public List<FriendDto> getSentRequests(UUID userId) {
        return friendshipRepository.findSentRequests(userId).stream()
                .map(f -> toDto(f, userId)).toList();
    }

    private FriendDto toDto(Friendship f, UUID viewerId) {
        boolean isSender = f.getRequester().getId().equals(viewerId);
        User other = isSender ? f.getReceiver() : f.getRequester();
        return new FriendDto(f.getId(), other.getId(), other.getUsername(),
                other.getAvatarUrl(), other.getStatus(), f.getStatus(), isSender);
    }
}
