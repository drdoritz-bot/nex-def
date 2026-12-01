package com.nex.nex.livekit;

import com.nex.nex.common.ConectaException;
import com.nex.nex.room.RoomRepository;
import io.livekit.server.AccessToken;
import io.livekit.server.RoomJoin;
import io.livekit.server.RoomName;
import io.livekit.server.VideoGrant;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class LiveKitService {

    @Value("${livekit.api-key}")
    private String apiKey;

    @Value("${livekit.api-secret}")
    private String apiSecret;

    private final RoomRepository roomRepository;

    public LiveKitService(RoomRepository roomRepository) {
        this.roomRepository = roomRepository;
    }

    public String generateToken(String roomCode, String participantIdentity, String participantName) {
        roomRepository.findByCodeAndActiveTrue(roomCode)
                .orElseThrow(() -> ConectaException.notFound("Sala não encontrada ou encerrada"));

        AccessToken token = new AccessToken(apiKey, apiSecret);
        token.setName(participantName);
        token.setIdentity(participantIdentity);
        token.addGrants(new RoomJoin(true), new RoomName(roomCode));

        return token.toJwt();
    }
}
