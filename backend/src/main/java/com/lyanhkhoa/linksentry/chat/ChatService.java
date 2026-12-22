package com.lyanhkhoa.linksentry.chat;

import com.lyanhkhoa.linksentry.common.api.ResponseLocale;
import java.time.Clock;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;

/** Applies the on/off switch, the daily limits, and link redaction before the provider is called. */
@Service
public class ChatService {

    private final ChatProperties properties;
    private final DeepSeekChatClient client;
    private final Clock clock;

    // In memory, like the rate-limit buckets: the service runs as one instance.
    private LocalDate countedDay;
    private int freeCallsToday;
    private final Map<String, Integer> callsByCaller = new HashMap<>();

    public ChatService(ChatProperties properties, DeepSeekChatClient client, Clock clock) {
        this.properties = properties;
        this.client = client;
        this.clock = clock;
    }

    public String reply(ChatRequest request, ResponseLocale locale, ChatCaller caller) {
        if (!properties.enabled()) {
            throw new ChatUnavailableException();
        }
        takeDailyCall(caller);
        List<ChatRequest.Message> messages = request.messages().stream()
                .map(message -> new ChatRequest.Message(message.role(), LinkRedactor.redact(message.content())))
                .toList();
        return client.reply(messages, request.result(), locale);
    }

    private synchronized void takeDailyCall(ChatCaller caller) {
        LocalDate today = LocalDate.ofInstant(clock.instant(), ZoneOffset.UTC);
        if (!today.equals(countedDay)) {
            countedDay = today;
            freeCallsToday = 0;
            callsByCaller.clear();
        }
        int used = callsByCaller.getOrDefault(caller.key(), 0);
        if (used >= caller.dailyLimit()) {
            throw new ChatLimitException();
        }
        if (!caller.licensed()) {
            if (freeCallsToday >= properties.dailyLimit()) {
                throw new ChatUnavailableException();
            }
            freeCallsToday++;
        }
        callsByCaller.put(caller.key(), used + 1);
    }
}
