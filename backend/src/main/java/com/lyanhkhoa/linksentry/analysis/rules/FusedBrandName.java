package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.function.BiPredicate;
import java.util.stream.Stream;

/**
 * Finds a brand name written together with something else in the registered name, as in
 * {@code vnpay01.com} or {@code zalopaylucky.com}.
 *
 * <p>Many genuine names contain a brand too, such as {@code tiktokcdn.com}, and so do
 * unrelated words. The rest of the name therefore has to be one of these:
 *
 * <ul>
 *   <li>only digits;
 *   <li>a bait word, such as {@code login} or {@code lucky}; or
 *   <li>anything, when the domain ending is an often-abused one and the brand name is long
 *       enough not to be part of an ordinary word.
 * </ul>
 *
 * <p>The brand must start or end the name: {@code myvietcombankreviews.net} never matches.
 * Subdomains are not read, because hosting companies generate names such as {@code acb8} there.
 */
public final class FusedBrandName {

    /** Shorter names, such as "vib" in "vibe", occur inside too many ordinary words. */
    private static final int MIN_LENGTH_BESIDE_OTHER_TEXT = 5;

    private final AnalysisRule abusedTld;
    private final List<String> baitWords;

    /**
     * @param abusedTld reports a domain ending that is cheap to register
     * @param baitWords lowercase words or hyphenated phrases that ask or attract
     */
    public FusedBrandName(AnalysisRule abusedTld, List<String> baitWords) {
        this.abusedTld = Objects.requireNonNull(abusedTld, "abusedTld");
        this.baitWords = baitWords.stream().map(word -> word.replace("-", "")).distinct().toList();
    }

    /** Whether the registered name joins this brand's name to digits, bait, or a cheap ending. */
    boolean isIn(NormalizedUrl url, Brand brand) {
        return anyRest(url, brand, (token, rest) -> withoutDigits(rest).isEmpty()
                || isBait(token, rest)
                || (token.length() >= MIN_LENGTH_BESIDE_OTHER_TEXT && abusedTld.analyze(url).isPresent()));
    }

    /** Whether the registered name joins this brand's name to a bait word. */
    boolean hasBait(NormalizedUrl url, Brand brand) {
        return anyRest(url, brand, this::isBait);
    }

    private boolean isBait(String token, String rest) {
        String word = withoutDigits(rest);
        return baitWords.stream().anyMatch(bait -> word.equals(bait)
                || (token.length() >= MIN_LENGTH_BESIDE_OTHER_TEXT
                        && bait.length() >= MIN_LENGTH_BESIDE_OTHER_TEXT
                        && (word.startsWith(bait) || word.endsWith(bait))));
    }

    /** Tests what remains of each hyphen-separated part once the brand name is taken off either end. */
    private static boolean anyRest(NormalizedUrl url, Brand brand, BiPredicate<String, String> test) {
        String domain = url.registrableDomain();
        if (domain == null) {
            return false;
        }
        String name = domain.substring(0, domain.indexOf('.'));
        return Arrays.stream(name.split("-")).anyMatch(part -> brand.tokens().stream()
                .filter(token -> part.length() > token.length())
                .anyMatch(token -> Stream.of(
                                part.startsWith(token) ? part.substring(token.length()) : "",
                                part.endsWith(token) ? part.substring(0, part.length() - token.length()) : "")
                        .anyMatch(rest -> !rest.isEmpty() && test.test(token, rest))));
    }

    private static String withoutDigits(String text) {
        return text.replaceAll("[0-9]", "");
    }
}
