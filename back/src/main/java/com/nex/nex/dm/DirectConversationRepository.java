package com.nex.nex.dm;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface DirectConversationRepository extends JpaRepository<DirectConversation, UUID> {

    @Query("SELECT c FROM DirectConversation c WHERE (c.userA.id = :a AND c.userB.id = :b) OR (c.userA.id = :b AND c.userB.id = :a)")
    Optional<DirectConversation> findBetween(@Param("a") UUID a, @Param("b") UUID b);

    @Query("SELECT c FROM DirectConversation c WHERE c.userA.id = :userId OR c.userB.id = :userId ORDER BY c.lastMessageAt DESC NULLS LAST")
    List<DirectConversation> findByUserId(@Param("userId") UUID userId);
}
