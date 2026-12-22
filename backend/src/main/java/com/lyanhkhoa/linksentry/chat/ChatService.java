package com.lyanhkhoa.linksentry.chat;

import com.lyanhkhoa.linksentry.common.api.ResponseLocale;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.List;
import org.springframework.stereotype.Service;

/** Applies the on/off switch, the daily cost limit, and link redaction before the provider is called. */
@Service
public class ChatService {

    private final ChatProperties properties;
    private final DeepSeekChatClient client;
    private final Clock clock;

    // In memory, like the rate-limit buckets: the service runs as one instance.
    private LocalDate countedDay;
    private int callsToday;

    public ChatService(ChatProperties properties, DeepSeekChatClient client, Clock clock) {
        this.properties = properties;
        this.client = client;
        this.clock = clock;
    }

    public String reply(ChatRequest request, ResponseLocale locale) {
        if (!properties.enabled() || !takeDailyCall()) {
            throw new ChatUnavailableException();
        }
        List<ChatRequest.Message> messages = request.messages().stream()
                .map(message -> new ChatRequest.Message(message.role(), LinkRedactor.redact(message.content())))
                .toList();
        return client.reply(messages, request.result(), locale);
    }

    private synchronized boolean takeDailyCall() {
        LocalDate today = LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC);
        if (!today.equals(countedDay)) {
            countedDay = today;
            callsToday = 0;
        }
        if (callsToday >= properties.dailyLimit()) {
            return false;
        }
        callsToday++;
        return true;
    }
}
