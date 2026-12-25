package com.lyanhkhoa.linksentry.analysis.rules;

import com.ibm.icu.text.SpoofChecker;
import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.DomainFeatures;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;

/**
 * Flags a hostname label that is a conservative, deterministic lookalike of a
 * configured {@link Brand} token, on a domain that brand does not control.
 *
 * <p>This rule is deliberately narrower and weaker-signalled than
 * {@link BrandDomainMismatchRule}: it never runs for a brand that rule already
 * identified via an exact token match, and it only fires on five bounded,
 * explainable obfuscation techniques — never a broad fuzzy-match or a stripped
 * "non-ASCII" heuristic:
 *
 * <ol>
 *   <li><strong>Mistyped name.</strong> A hostname label is one insertion, deletion,
 *       substitution, or adjacent-character transposition away from a configured token of
 *       length 5 or more (e.g. {@code v1etcombank} or {@code vietcombnak} for {@code
 *       vietcombank}), or one of its hyphen-separated parts is one away from a token of
 *       length 8 or more, or of length 6 beside a bait word. Tokens shorter than 5 characters are excluded from this signal: a
 *       single edit on a short token (e.g. {@code acb}) collides with too many unrelated
 *       words to be a reliable signal. A brand with {@link Brand#typoEdits()} of two also
 *       matches a label without hyphens two edits from a token of length 11 or more.
 *   <li><strong>Hyphen-separated label collapse.</strong> A label containing a
 *       hyphen collapses, once hyphens are removed, to exactly a configured token of
 *       length 5 or more (e.g. {@code viet-com-bank} collapses to {@code
 *       vietcombank}). Only an exact match after collapsing counts — this is not
 *       combined with the typo signal. The same length floor as the typo signal
 *       applies for the same reason: a short token (e.g. {@code acb}) collapses out
 *       of too many unrelated hyphenated labels (e.g. {@code a-c-b}) to be a
 *       reliable signal. The split name may stand beside other parts, as in
 *       {@code apple-id-findmy}: no such label is among a million popular hosts.
 *   <li><strong>Accented and foreign letters.</strong> A Punycode label ({@code xn--...})
 *       is decoded locally into {@link DomainFeatures} — no network call, no external
 *       service — and read the way a hurried eye reads it: without accents, and with every
 *       letter that Unicode lists as confusable (UTS #39) as the letter it resembles. It
 *       fires when a hyphen-separated part with such a letter equals a token or short name,
 *       or starts or ends with a token of length 5 or more, and when the whole label equals
 *       the display name: "vietcömbank", "shopéevn" and an "apple" with a Cyrillic "а".
 *   <li><strong>ASCII lookalike spelling.</strong> A label, or one of its
 *       hyphen-separated parts, equals a token of length 4 or more once {@code rn}
 *       is read as {@code m}, {@code vv} as {@code w}, and {@code 0 1 3 4 5} as
 *       {@code o l/i e a s} (e.g. {@code faceb00k-support}).
 *   <li><strong>Jumbled letters.</strong> A label, or one of its hyphen-separated parts, has the
 *       letters of a token of length 6 or more in another order after the same first one
 *       ({@code kucion}, {@code ganera}), or keeps the first and the last and repeats one of
 *       them ({@code trezoor}). Off for a six-letter bank such as {@code abbank}: only its two
 *       first letters differ from {@code ababank.com}, a real bank.
 * </ol>
 *
 * <p>Only {@link NormalizedUrl#asciiHost()} is inspected. The path, query,
 * fragment, credentials, DNS, page content, redirects and network data are never
 * consulted — see {@code docs/SECURITY_BOUNDARY.md}. When several configured
 * brands could match, exactly one is chosen — the first, in {@link BrandRegistry}
 * order, with a qualifying label — and this rule never contributes more than one
 * finding. Its evidence names only the matched brand's static display name, its
 * official domain(s), and a generic signal-type label; it never echoes the
 * submitted hostname or the matched label.
 */
public final class BrandLookalikeRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "BRAND_LOOKALIKE_HOSTNAME";

    /**
     * Shared floor for the typo and hyphen-collapse signals: below this length, a
     * single ASCII edit — or a hyphen split that happens to collapse back to the
     * token — collides with too many unrelated short words to be a reliable
     * signal. Does not apply to a name spelled in full with accented or foreign letters,
     * which is an exact match, not an edit-distance heuristic.
     */
    private static final int MIN_TOKEN_LENGTH_FOR_OBFUSCATION_SIGNALS = 5;

    /** A part of a label is often a word of its own, so a mistyped name in it must be longer. */
    private static final int MIN_TOKEN_LENGTH_FOR_TYPO_IN_PART = 8;

    /** Unless a bait word stands in the same label: "ff-member-garenaa", but not "the-candle-shoppe". */
    private static final int MIN_TOKEN_LENGTH_FOR_TYPO_BESIDE_BAIT = 6;

    private static final int MIN_TOKEN_LENGTH_FOR_TWO_EDITS = 11;

    private static final int MIN_TOKEN_LENGTH_FOR_JUMBLED_LETTERS = 6;

    /** Lower floor than the typo signal: the folded spelling must equal the token exactly. */
    private static final int MIN_TOKEN_LENGTH_FOR_LOOKALIKE_SPELLING = 4;

    /**
     * Ordinary names one edit from a token: "OneID" names many sign-on pages, "SSID" a Wi-Fi network.
     * "Applied" has the letters of "appleid", "freedict" those of "fecredit" and
     * "sealmobile", a server of a Turkish bank, those of "seamobile". The slips for Google are busy names
     * of their own. The others are words and names beside Garena, as in arena.net and gardena.com.
     */
    private static final Set<String> ORDINARY_NAMES = Set.of(
            "oneid", "ssid", "applied", "freedict", "sealmobile", "googel", "gooogle", "googlee",
            "arena", "gardena", "garna", "gerena", "grena", "earena", "larena", "karena", "marena");

    /**
     * Misspellings of short names, by brand id. Any typo would be too much for a name that is also a word,
     * so these are the ones that a public list of reported pages holds and no busy host uses.
     */
    private static final Map<String, Set<String>> MISSPELT = Map.of(
            "amazon",
                    Set.of(
                            "aamazon", "amanzon", "amaozn", "amaz0n", "amaz0on", "amazan", "amazn", "amaznn", "amazno",
                            "amaznon", "amazo", "amazoama", "amazoazm", "amazoe", "amazom", "amazomn", "amazoneo",
                            "amazonn", "amozon", "amzon", "anazon", "arnazon"),
            "apple", Set.of("lcloud", "icioud", "iclould"),
            "bookingcom", Set.of("booklng"),
            "instagram", Set.of("lnstagram", "instagrarn"),
            "netflix", Set.of("netfilx", "netfiix", "netlfix"),
            "paypal", Set.of("paypai", "paypall"),
            "roblox", Set.of("robiox"),
            "telegram", Set.of("telegrm", "telegrarn"),
            "whatsapp", Set.of("whatsap", "whatsaap", "whatsappp", "whatssapp", "whatsupp"));

    /** A name that is two ordinary words when a hyphen parts it: "open-sea-swimming.com". */
    private static final String OPENSEA = "opensea";

    /** A firm of that name. */
    private static final String LCLOUD = "lcloud.com";

    private static final String TITLE = "Hostname closely resembles a known brand";

    private static final String EXPLANATION =
            "Part of this address closely resembles the name of a known brand — for "
                    + "example a single swapped character, an added accent or a lookalike letter "
                    + "from another alphabet — but the domain actually registered for this link does not "
                    + "belong to that brand. This is a common technique for impersonating a "
                    + "trusted organisation's login or account pages. This does not prove the "
                    + "link is malicious, but it is worth verifying before entering any "
                    + "credentials.";

    /** How the name is disguised, which decides how much the finding weighs. */
    private enum Signal {
        TYPO("mistyped name", Severity.MEDIUM, 20),
        JUMBLED_LETTERS("jumbled letters", Severity.MEDIUM, 20),
        HYPHEN_OBFUSCATION("hyphen-separated obfuscation", Severity.MEDIUM, 20),
        LOOKALIKE_SPELLING("lookalike character", Severity.MEDIUM, 20),
        /** As strong as naming the brand outright: no one writes a brand's name this way by accident. */
        ACCENTED_OR_FOREIGN_LETTER("accented or foreign letter", Severity.HIGH, 30);

        private final String label;
        private final Severity severity;
        private final int points;

        Signal(String label, Severity severity, int points) {
            this.label = label;
            this.severity = severity;
            this.points = points;
        }
    }

    /** The Unicode table of letters that look alike; it works offline and is safe for use by many threads. */
    private static final SpoofChecker CONFUSABLES =
            new SpoofChecker.Builder().setChecks(SpoofChecker.CONFUSABLE).build();

    private final BrandRegistry registry;
    private final FusedBrandName fusedNames;

    /** @param fusedNames finds a name such as {@code vietcombank1}, which {@link BrandDomainMismatchRule} reports */
    public BrandLookalikeRule(BrandRegistry registry, FusedBrandName fusedNames) {
        this.registry = Objects.requireNonNull(registry, "registry");
        this.fusedNames = Objects.requireNonNull(fusedNames, "fusedNames");
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");

        if (url.ipLiteral()) {
            return Optional.empty();
        }
        String registrableDomain = url.registrableDomain();
        if (registrableDomain == null || registrableDomain.equals(LCLOUD)
                || registry.isOfficialDomain(registrableDomain)) {
            return Optional.empty();
        }

        Set<String> exactHostTokens = url.domainFeatures().hostTokens();
        List<DomainFeatures.Label> labels = url.domainFeatures().labels();

        for (Brand brand : registry.brands()) {
            boolean alreadyExactlyIdentified = brand.tokens().stream().anyMatch(exactHostTokens::contains)
                    || fusedNames.isIn(url, brand);
            if (alreadyExactlyIdentified) {
                continue;
            }

            Optional<Signal> signal = findLookalikeSignal(labels, brand);
            if (signal.isPresent()) {
                String evidence = brand.displayName() + " official domain(s): "
                        + brand.mainDomains() + "; signal: " + signal.get().label;
                return Optional.of(RuleFinding.of(
                        RULE_ID, signal.get().severity, signal.get().points, TITLE, EXPLANATION, evidence));
            }
        }

        return Optional.empty();
    }

    private Optional<Signal> findLookalikeSignal(List<DomainFeatures.Label> labels, Brand brand) {
        for (DomainFeatures.Label label : labels) {
            if (label.value().isEmpty()) {
                continue;
            }

            if (label.value().indexOf('-') >= 0) {
                for (String token : brand.tokens()) {
                    if (token.length() >= MIN_TOKEN_LENGTH_FOR_OBFUSCATION_SIGNALS && !token.equals(OPENSEA)
                            && (label.hyphenCollapsed().equals(token) || isSplitInside(label.value(), token))) {
                        return Optional.of(Signal.HYPHEN_OBFUSCATION);
                    }
                }
            }

            boolean isKnownMistake = Arrays.stream(label.value().split("-"))
                    .anyMatch(MISSPELT.getOrDefault(brand.id(), Set.of())::contains);
            if (isKnownMistake || (!label.isPunycode() && isMistyped(label.value(), brand))) {
                return Optional.of(Signal.TYPO);
            }

            if (isJumbled(label.value(), brand)) {
                return Optional.of(Signal.JUMBLED_LETTERS);
            }

            if (hasLookalikeSpelling(label, brand)) {
                return Optional.of(Signal.LOOKALIKE_SPELLING);
            }

            if (label.isPunycode() && looksLike(label.punycodeDecoded(), brand)) {
                return Optional.of(Signal.ACCENTED_OR_FOREIGN_LETTER);
            }
        }
        return Optional.empty();
    }

    /** Whether parts that stand side by side spell the token: {@code apple-id} in {@code apple-id-findmy}. */
    private static boolean isSplitInside(String label, String token) {
        List<String> parts = Arrays.stream(label.split("-")).filter(part -> !part.isEmpty()).toList();
        for (int from = 0; from < parts.size() - 1; from++) {
            StringBuilder joined = new StringBuilder(parts.get(from));
            for (int at = from + 1; at < parts.size() && joined.length() < token.length(); at++) {
                joined.append(parts.get(at));
                if (token.contentEquals(joined)) {
                    return true;
                }
            }
        }
        return false;
    }

    /**
     * Whether the label is a token with a few letters mistyped ({@code vietcombnak}), or holds a
     * long one between hyphens ({@code metemask-login}). Two edits count only without hyphens.
     */
    private boolean isMistyped(String label, Brand brand) {
        if (brand.typoEdits() == 0 || ORDINARY_NAMES.contains(label)) {
            return false;
        }
        int minLengthInPart = fusedNames.standsBesideBait(label)
                ? MIN_TOKEN_LENGTH_FOR_TYPO_BESIDE_BAIT
                : MIN_TOKEN_LENGTH_FOR_TYPO_IN_PART;
        return brand.tokens().stream().anyMatch(token -> {
            boolean mayDifferMore = token.length() >= MIN_TOKEN_LENGTH_FOR_TWO_EDITS && label.indexOf('-') < 0;
            int allowed = mayDifferMore ? brand.typoEdits() : 1;
            return token.length() >= MIN_TOKEN_LENGTH_FOR_OBFUSCATION_SIGNALS && isWithin(allowed, label, token)
                    || token.length() >= minLengthInPart
                            && Arrays.stream(label.split("-"))
                                    .filter(part -> !ORDINARY_NAMES.contains(part))
                                    .anyMatch(part -> isWithin(1, part, token));
        });
    }

    private boolean isJumbled(String label, Brand brand) {
        return Arrays.stream(label.split("-"))
                .filter(part -> part.length() >= MIN_TOKEN_LENGTH_FOR_JUMBLED_LETTERS && !ORDINARY_NAMES.contains(part))
                .filter(part -> registry.brands().stream().noneMatch(other -> other.tokens().contains(part)))
                .anyMatch(part -> brand.tokens().stream()
                        .filter(token -> token.length() >= MIN_TOKEN_LENGTH_FOR_JUMBLED_LETTERS && !isSixLetterBank(token))
                        .anyMatch(token -> hasTheLettersOf(part, token)));
    }

    private static boolean isSixLetterBank(String token) {
        return token.length() == MIN_TOKEN_LENGTH_FOR_JUMBLED_LETTERS && token.endsWith("bank");
    }

    /** Whether the text is the name with its letters moved, or with one of them written once more. */
    private static boolean hasTheLettersOf(String text, String token) {
        int more = text.length() - token.length();
        if (text.equals(token) || more < 0 || more > 1 || text.charAt(0) != token.charAt(0)) {
            return false;
        }
        List<Integer> left = new ArrayList<>(text.chars().boxed().toList());
        token.chars().boxed().forEach(left::remove);
        return left.size() == more
                && (more == 0
                        || token.indexOf(left.getFirst()) >= 0
                                && text.charAt(text.length() - 1) == token.charAt(token.length() - 1));
    }

    private static boolean isWithin(int allowed, String text, String token) {
        return Math.abs(text.length() - token.length()) <= allowed && edits(text, token) <= allowed;
    }

    /**
     * True when the label, or one of its hyphen-separated parts, spells a token
     * exactly once ASCII lookalikes are read as the letters they imitate
     * ({@code faceb00k}, {@code techcornbank}). An unmodified token never matches.
     */
    private static boolean hasLookalikeSpelling(DomainFeatures.Label label, Brand brand) {
        return Stream.concat(Stream.of(label.hyphenCollapsed()), Arrays.stream(label.value().split("-")))
                .filter(part -> !brand.tokens().contains(part))
                .map(BrandLookalikeRule::foldAsciiLookalikes)
                .anyMatch(folded -> brand.tokens().stream()
                        .filter(token -> token.length() >= MIN_TOKEN_LENGTH_FOR_LOOKALIKE_SPELLING)
                        .anyMatch(token -> folded.equals(token) || folded.replace('1', 'l').equals(token)
                                || folded.replace('1', 'i').equals(token)));
    }

    /** {@code 1} is left alone because it imitates both {@code l} and {@code i}. */
    private static String foldAsciiLookalikes(String part) {
        return part.replace("rn", "m")
                .replace("vv", "w")
                .replace('0', 'o')
                .replace('3', 'e')
                .replace('4', 'a')
                .replace('5', 's');
    }

    /** Whether an accented or foreign letter makes this decoded label look like the brand's name. */
    private static boolean looksLike(String unicodeLabel, Brand brand) {
        boolean partMatches = Arrays.stream(unicodeLabel.split("-"))
                // A part in plain ASCII is no imitation by a letter; the other checks have read it.
                .filter(part -> !part.chars().allMatch(character -> character < 128))
                .map(BrandLookalikeRule::asSeen)
                .anyMatch(seen -> Stream.concat(brand.tokens().stream(), brand.shortNames().stream())
                                .anyMatch(name -> seen.equals(asSeen(name)))
                        || brand.tokens().stream()
                                .filter(token -> token.length() >= MIN_TOKEN_LENGTH_FOR_OBFUSCATION_SIGNALS)
                                .map(BrandLookalikeRule::asSeen)
                                .anyMatch(token -> seen.startsWith(token) || seen.endsWith(token)));
        return partMatches
                || asSeen(unicodeLabel.replace("-", ""))
                        .equals(asSeen(brand.displayName().toLowerCase(Locale.ROOT).replace(" ", "")));
    }

    /**
     * A form that two texts share when they look alike. It is only for comparing: {@code m}
     * becomes {@code rn}, for example. Unicode does not list the Cyrillic and Greek k and t.
     */
    private static String asSeen(String text) {
        String latin = DomainFeatures.Label.withoutAccents(text)
                .replace('к', 'k')
                .replace('κ', 'k')
                .replace('т', 't')
                .replace('τ', 't');
        // The table writes a crossed letter such as "ł" as the letter and a mark.
        return DomainFeatures.Label.withoutAccents(CONFUSABLES.getSkeleton(latin));
    }

    /**
     * The fewest insertions, deletions, substitutions and swaps of two neighbouring letters
     * that turn {@code a} into {@code b}.
     */
    private static int edits(String a, String b) {
        int[][] fewest = new int[a.length() + 1][b.length() + 1];
        for (int i = 0; i <= a.length(); i++) {
            for (int j = 0; j <= b.length(); j++) {
                if (i == 0 || j == 0) {
                    fewest[i][j] = i + j;
                    continue;
                }
                int substitution = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
                fewest[i][j] = Math.min(
                        Math.min(fewest[i - 1][j], fewest[i][j - 1]) + 1, fewest[i - 1][j - 1] + substitution);
                if (i > 1 && j > 1 && a.charAt(i - 1) == b.charAt(j - 2) && a.charAt(i - 2) == b.charAt(j - 1)) {
                    fewest[i][j] = Math.min(fewest[i][j], fewest[i - 2][j - 2] + 1);
                }
            }
        }
        return fewest[a.length()][b.length()];
    }
}
