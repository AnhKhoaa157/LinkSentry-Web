package com.lyanhkhoa.linksentry.analysis.rules;

import java.util.Arrays;
import java.util.List;
import java.util.regex.Pattern;

/**
 * Whole words that ask for a sign-in or a check, between the hyphens of a name, as in
 * {@code halifax-secure-verify.com}.
 *
 * <p>Organisations keep their sign-in page under their own name, so {@code verify} alone is enough. They do
 * register names with {@code support} or {@code secure}: of such words a name must have two.
 *
 * @param alone  lowercase words of which one is enough
 * @param paired lowercase words of which two different ones are needed
 */
public record RequestWords(List<String> alone, List<String> paired) {

    /** Scam names are numbered: "verify2-account.com". */
    private static final Pattern LAST_DIGITS = Pattern.compile("[0-9]+$");

    public RequestWords {
        alone = List.copyOf(alone);
        paired = List.copyOf(paired);
    }

    /** Whether a name with a hyphen asks for something; {@code verify.com} may be anything. */
    boolean areIn(String name) {
        if (name.indexOf('-') < 0) {
            return false;
        }
        List<String> parts = Arrays.stream(name.split("-"))
                .map(part -> LAST_DIGITS.matcher(part).replaceFirst(""))
                .distinct()
                .toList();
        return parts.stream().anyMatch(alone::contains) || parts.stream().filter(paired::contains).count() > 1;
    }
}
