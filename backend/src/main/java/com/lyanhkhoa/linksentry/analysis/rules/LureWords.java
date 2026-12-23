package com.lyanhkhoa.linksentry.analysis.rules;

import java.util.List;
import java.util.Locale;
import java.util.stream.Stream;

/** Words that scam pages ask with, matched whole, with or without their hyphens and with digits beside them. */
final class LureWords {

    private final List<String> words;

    /** @param words lowercase words or hyphenated phrases */
    LureWords(List<String> words) {
        this.words = words.stream()
                .flatMap(word -> Stream.of(word, word.replace("-", "")))
                .distinct()
                .map(word -> "-" + word + "-")
                .toList();
    }

    boolean appearIn(String text) {
        String separated = "-" + text.toLowerCase(Locale.ROOT).replaceAll("[^a-z]+", "-") + "-";
        return words.stream().anyMatch(separated::contains);
    }
}
