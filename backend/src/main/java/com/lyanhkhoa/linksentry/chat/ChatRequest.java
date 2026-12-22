package com.lyanhkhoa.linksentry.chat;

import com.lyanhkhoa.linksentry.analysis.domain.RiskLevel;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/**
 * Body of {@code POST /api/v1/chat}.
 *
 * @param messages recent turns, oldest first; the last one is the question
 * @param result   scan result the visitor attached, or {@code null}
 */
public record ChatRequest(@NotEmpty @Size(max = 12) List<@NotNull @Valid Message> messages, @Valid Result result) {

    public enum Role {
        USER,
        ASSISTANT
    }

    public record Message(@NotNull Role role, @NotBlank @Size(max = 2000) String content) {}

    /**
     * Has no field for a link, a hostname, or finding text, so none can be sent on.
     *
     * @param ruleIds rules that fired; ids the server does not know are dropped
     */
    public record Result(
            @Min(0) @Max(100) int score,
            @NotNull RiskLevel riskLevel,
            @NotNull @Size(max = 20) List<@NotNull @Size(max = 64) String> ruleIds) {}
}
