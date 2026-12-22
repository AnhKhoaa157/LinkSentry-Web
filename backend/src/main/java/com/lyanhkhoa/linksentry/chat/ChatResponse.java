package com.lyanhkhoa.linksentry.chat;

/** Envelope of {@code POST /api/v1/chat}. */
public record ChatResponse(ChatData data) {

    /** @param reply plain text written by the AI provider; never markup */
    public record ChatData(String reply) {}
}
