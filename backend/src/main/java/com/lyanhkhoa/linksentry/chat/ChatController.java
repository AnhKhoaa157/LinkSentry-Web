package com.lyanhkhoa.linksentry.chat;

import com.lyanhkhoa.linksentry.common.api.ResponseLocale;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public, stateless help chatbot. Rate limited per address by {@code common.ratelimit}. */
@RestController
@RequestMapping("/api/v1/chat")
@Tag(name = "Chat", description = "Optional AI help about LinkSentry")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {
        this.chatService = chatService;
    }

    @PostMapping
    @Operation(summary = "Answer a question about LinkSentry or an attached scan result")
    public ChatResponse chat(
            @Valid @RequestBody ChatRequest request,
            @RequestHeader(value = HttpHeaders.ACCEPT_LANGUAGE, required = false) String acceptLanguage) {
        String reply = chatService.reply(request, ResponseLocale.negotiate(acceptLanguage));
        return new ChatResponse(new ChatResponse.ChatData(reply));
    }
}
