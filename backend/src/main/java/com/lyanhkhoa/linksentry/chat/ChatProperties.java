package com.lyanhkhoa.linksentry.chat;

import jakarta.validation.constraints.Min;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Help chatbot policy, bound from {@code linksentry.chat.*}. Uses the DeepSeek
 * key and model of {@code linksentry.ai-explanation.deepseek}.
 *
 * @param enabled    turns the chatbot on; requires a DeepSeek key and model
 * @param dailyLimit provider calls allowed per UTC day across all visitors without
 *                   a license, so a public endpoint has a bounded cost
 */
@Validated
@ConfigurationProperties(prefix = "linksentry.chat")
public record ChatProperties(boolean enabled, @Min(1) int dailyLimit) {}
