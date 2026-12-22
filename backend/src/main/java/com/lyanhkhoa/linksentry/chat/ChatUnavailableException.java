package com.lyanhkhoa.linksentry.chat;

/** The chatbot is off, over its daily limit, or its provider failed. The client is never told which. */
public final class ChatUnavailableException extends RuntimeException {

    private static final long serialVersionUID = 1L;

    public ChatUnavailableException() {
        super("The chatbot is not available.");
    }
}
