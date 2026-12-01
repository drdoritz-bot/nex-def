package com.nex.nex.room;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface RoomParticipantRepository extends JpaRepository<RoomParticipant, UUID> {
    List<RoomParticipant> findByRoomIdAndActiveTrue(UUID roomId);
    Optional<RoomParticipant> findByRoomIdAndUserIdAndActiveTrue(UUID roomId, UUID userId);
    int countByRoomIdAndActiveTrue(UUID roomId);
}
