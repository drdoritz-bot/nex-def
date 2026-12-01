package com.nex.nex.chat;

public record SendMessageRequest(String roomCode, String content, String guestName) {}
