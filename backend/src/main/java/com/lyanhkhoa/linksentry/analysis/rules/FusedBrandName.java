package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.function.BiPredicate;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/**
 * Finds a brand name written together with something else in the registered name, as in
 * {@code vnpay01.com} or {@code zalopaylucky.com}.
 *
 * <p>Many genuine names contain a brand too, such as {@code tiktokcdn.com}, and so do
 * unrelated words. The rest of the name therefore has to be one of these:
 *
 * <ul>
 *   <li>only digits, or the country, as in {@code shopeevn.com};
 *   <li>a bait word, such as {@code login} or {@code lucky}; or
 *   <li>anything, when the domain ending is an often-abused one and the brand name is long
 *       enough not to be part of an ordinary word;
 *   <li>two more letters after a long name: {@code dichvuconghs.com}. {@link BrandLookalikeRule}
 *       reads one more letter as a typing mistake; or
 *   <li>more letters that end in a garbled "bank", as in {@code vcbntlbink.com}.
 * </ul>
 *
 * <p>The country may also stand on the far side of another word: {@code kekhaithuedientuvn.com}.
 *
 * <p>The brand must start or end the name: {@code myvietcombankreviews.net} never matches. A brand
 * with {@link Brand#readInsideNames()} may stand anywhere: {@code helpmetamaskteam.com}.
 * Subdomains are not read, because hosting companies generate names such as {@code acb8} there.
 */
public final class FusedBrandName {

    /** Shorter names, such as "vib" in "vibe", occur inside too many ordinary words. */
    private static final int MIN_LENGTH_BESIDE_OTHER_TEXT = 5;

    /** Beside bait a name may be shorter, as in "quymotangtruongvcbf.com". */
    private static final int MIN_LENGTH_BESIDE_LONGER_BAIT = 4;

    /** With two more letters, a long name is still that name: "dichvuconghs.com". */
    private static final int MIN_LENGTH_BESIDE_TWO_LETTERS = 10;

    /** Ordinary words that are a name and two letters: "dịch vụ công ty" is a service for companies. */
    private static final Set<String> ORDINARY_NAMES = Set.of("dichvucongty");

    /** "vn" or "vietnam" before or after a name, with the digits that often follow it. */
    private static final Pattern COUNTRY_FIRST = Pattern.compile("^(?:vietnam|vn)");

    /** Copies of "Digibank" in many spellings: "diogebink", "dlgrcbonk", "tinbing". "Vibrant Bank" is no copy. */
    private static final Pattern GARBLED_BANK = Pattern.compile("^[a-z0-9]{3,}b(?!ank$)[aeio]n[cgk]$");

    private static final Pattern COUNTRY_LAST = Pattern.compile("(?:vietnam|vn)[0-9]*$");

    /** Digits after a name that bait stands before: "nganhangtpbank68". */
    private static final Pattern DIGITS_LAST = Pattern.compile("[0-9]+$");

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

    /** Whether the registered name joins this brand's name to digits, the country, bait, or a cheap ending. */
    boolean isIn(NormalizedUrl url, Brand brand) {
        return isInside(url, brand) || hasTwoMoreLetters(url, brand) || anyRest(url, brand, (token, rest) -> withoutDigits(rest).isEmpty()
                || isBait(token, rest)
                || GARBLED_BANK.matcher(rest).matches()
                || (token.length() >= MIN_LENGTH_BESIDE_OTHER_TEXT && abusedTld.analyze(url).isPresent()));
    }

    /** Off for a brand whose name must not be read loosely, see {@link Brand#typoEdits()}. */
    private static boolean hasTwoMoreLetters(NormalizedUrl url, Brand brand) {
        String domain = url.registrableDomain();
        if (brand.typoEdits() == 0 || domain == null) {
            return false;
        }
        String name = domain.substring(0, domain.indexOf('.'));
        return !ORDINARY_NAMES.contains(name)
                && brand.tokens().stream()
                        .anyMatch(token -> token.length() >= MIN_LENGTH_BESIDE_TWO_LETTERS
                                && name.length() == token.length() + 2
                                && name.startsWith(token));
    }

    private static boolean isInside(NormalizedUrl url, Brand brand) {
        String domain = url.registrableDomain();
        if (!brand.readInsideNames() || domain == null) {
            return false;
        }
        String name = domain.substring(0, domain.indexOf('.'));
        return brand.tokens().stream()
                .anyMatch(token -> token.length() >= MIN_LENGTH_BESIDE_OTHER_TEXT && name.contains(token));
    }

    /** Whether the registered name joins this brand's name to a bait word. */
    boolean hasBait(NormalizedUrl url, Brand brand) {
        return anyRest(url, brand, this::isBait);
    }

    /** Whether one hyphen-separated part of the label is a bait word, with or without digits. */
    boolean standsBesideBait(String label) {
        return Arrays.stream(label.split("-")).map(FusedBrandName::withoutDigits).anyMatch(baitWords::contains);
    }

    private boolean isBait(String token, String rest) {
        String word = withoutDigits(rest);
        return baitWords.stream().anyMatch(bait -> word.equals(bait)
                || (token.length() >= MIN_LENGTH_BESIDE_LONGER_BAIT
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
                .filter(token -> part.length() > token.length() && part.contains(token))
                .anyMatch(token -> Stream.of(
                                part,
                                COUNTRY_FIRST.matcher(part).replaceFirst(""),
                                COUNTRY_LAST.matcher(part).replaceFirst(""),
                                DIGITS_LAST.matcher(part).replaceFirst(""))
                        .flatMap(text -> rests(text, token))
                        .anyMatch(rest -> test.test(token, rest))));
    }

    /** What stands after the brand name, and what stands before it. */
    private static Stream<String> rests(String text, String token) {
        Stream<String> after = text.startsWith(token) ? Stream.of(text.substring(token.length())) : Stream.empty();
        Stream<String> before =
                text.endsWith(token) ? Stream.of(text.substring(0, text.length() - token.length())) : Stream.empty();
        return Stream.concat(after, before);
    }

    private static String withoutDigits(String text) {
        return text.replaceAll("[0-9]", "");
    }
}
