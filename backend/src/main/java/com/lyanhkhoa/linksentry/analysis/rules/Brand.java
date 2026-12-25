package com.lyanhkhoa.linksentry.analysis.rules;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Stream;
import java.util.stream.Collectors;

/**
 * One curated brand entry in a {@link BrandRegistry}.
 *
 * <p>Every field is validated as curated, hand-maintained data — not something
 * discovered at runtime. {@code tokens} are exact-match pieces of a hostname label
 * (a dot- or hyphen-separated segment); {@code officialDomains} are registrable
 * domains this brand actually controls.
 *
 * @param id              stable machine-readable identifier for this brand entry,
 *                         unique within a {@link BrandRegistry}
 * @param displayName     human-readable name, safe to render in a finding
 * @param tokens          lowercase ASCII, alphanumeric hostname-label tokens that
 *                         identify this brand; must be non-empty and unique within
 *                         this brand
 * @param shortNames      abbreviations, in the same format as {@code tokens}, that other
 *                         organisations use too. {@link BrandDomainMismatchRule} counts
 *                         one only next to another warning sign; may be empty
 * @param officialDomains lowercase ASCII registrable domains this brand actually
 *                         controls; must be non-empty and unique within this brand. A
 *                         reserved suffix such as {@code gov.vn} covers every domain
 *                         registered under it, and {@code google.*} covers the same name under
 *                         any country: {@code google.vn}, {@code google.com.vn}, {@code google.co.uk}.
 *                         Endings that anyone can register cheaply, as {@code id.vn}, are not covered.
 *                         {@code *.google} covers an ending that the brand itself runs
 * @param typoEdits       how many edits {@link BrandLookalikeRule} may match this brand's
 *                         tokens by: normally one; none for a token that is one edit away
 *                         from another real name; two for a long, invented name, but not for
 *                         one made of ordinary words, such as {@code dienmayxanh}
 * @param readInsideNames whether a token of five letters or more also counts in the middle of a
 *                         registered name, as in {@code helpmetamaskteam.com}. Only for invented
 *                         names that no ordinary word or genuine address contains
 * @param wholeNames      the {@code tokens} or {@code shortNames} that no other organisation registers
 *                         as its whole name, so that {@code roblox.mk} and {@code www-roblox.com} count
 *                         without another warning sign, while {@code roblox-codes.com} does not. One of
 *                         8 or more letters counts anywhere in the registered name; may be empty
 * @param aliases         other ways that fake addresses write the name, in the same format as {@code tokens}.
 *                         One counts anywhere in the hostname when it stands whole, with or without digits
 *                         after it, as in {@code casefb6237.example.com}; its misspellings never do, because
 *                         {@code fbook} is one letter from "book"; may be empty
 */
public record Brand(
        String id,
        String displayName,
        List<String> tokens,
        List<String> shortNames,
        List<String> officialDomains,
        int typoEdits,
        boolean readInsideNames,
        List<String> wholeNames,
        List<String> aliases) {

    private static final int MAX_DOMAINS_SHOWN = 3;

    private static final Pattern TOKEN_PATTERN = Pattern.compile("^[a-z0-9]+$");
    private static final Pattern DOMAIN_PATTERN = Pattern.compile("^[a-z0-9]([a-z0-9-]*[a-z0-9])?((\\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+|\\.\\*)$|^\\*\\.[a-z]{3,}$");

    /** What {@code *} stands for in {@code google.*}. */
    private static final Pattern COUNTRY_ENDING = Pattern.compile("^(?:com?\\.)?[a-z]{2}$");

    /**
     * Generic words rejected as a brand token at startup. A token this broad would
     * make {@code BrandDomainMismatchRule} and {@code BrandLookalikeRule} fire on
     * countless unrelated hostnames, turning a curated brand signal into noise —
     * see {@code docs/SECURITY_BOUNDARY.md} §8.
     */
    private static final Set<String> GENERIC_TOKEN_BLOCKLIST = Set.of(
            "bank", "secure", "login", "pay", "account", "verify", "update", "confirm", "signin", "password",
            "billing", "www", "mail", "app", "online", "web");

    /** A brand without short names whose tokens may be matched by a one-character typo. */
    public Brand(String id, String displayName, List<String> tokens, List<String> officialDomains) {
        this(id, displayName, tokens, List.of(), officialDomains, 1, false, List.of(), List.of());
    }

    /** A brand whose name counts only at the start or end of a registered name. */
    public Brand(
            String id,
            String displayName,
            List<String> tokens,
            List<String> shortNames,
            List<String> officialDomains,
            int typoEdits) {
        this(id, displayName, tokens, shortNames, officialDomains, typoEdits, false, List.of(), List.of());
    }

    /** A brand whose short names always need another warning sign. */
    public Brand(
            String id,
            String displayName,
            List<String> tokens,
            List<String> shortNames,
            List<String> officialDomains,
            int typoEdits,
            boolean readInsideNames) {
        this(id, displayName, tokens, shortNames, officialDomains, typoEdits, readInsideNames, List.of(), List.of());
    }

    /** A brand whose name fake addresses write in no other way. */
    public Brand(
            String id,
            String displayName,
            List<String> tokens,
            List<String> shortNames,
            List<String> officialDomains,
            int typoEdits,
            boolean readInsideNames,
            List<String> wholeNames) {
        this(id, displayName, tokens, shortNames, officialDomains, typoEdits, readInsideNames, wholeNames, List.of());
    }

    public Brand {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(displayName, "displayName");
        Objects.requireNonNull(tokens, "tokens");
        Objects.requireNonNull(shortNames, "shortNames");
        Objects.requireNonNull(officialDomains, "officialDomains");
        Objects.requireNonNull(wholeNames, "wholeNames");
        Objects.requireNonNull(aliases, "aliases");

        if (id.isBlank()) {
            throw new IllegalArgumentException("brand id must not be blank");
        }
        if (displayName.isBlank()) {
            throw new IllegalArgumentException("brand '" + id + "' displayName must not be blank");
        }
        if (tokens.isEmpty()) {
            throw new IllegalArgumentException("brand '" + id + "' must configure at least one token");
        }
        if (officialDomains.isEmpty()) {
            throw new IllegalArgumentException("brand '" + id + "' must configure at least one official domain");
        }
        if (typoEdits < 0 || typoEdits > 2) {
            throw new IllegalArgumentException("brand '" + id + "' typoEdits must be 0, 1 or 2");
        }

        tokens = List.copyOf(dedupOrThrow(id, "token", tokens, TOKEN_PATTERN));
        shortNames = List.copyOf(dedupOrThrow(id, "short name", shortNames, TOKEN_PATTERN));
        aliases = List.copyOf(dedupOrThrow(id, "alias", aliases, TOKEN_PATTERN));
        officialDomains = List.copyOf(dedupOrThrow(id, "official domain", officialDomains, DOMAIN_PATTERN));

        wholeNames = List.copyOf(wholeNames);
        if (!Stream.concat(tokens.stream(), shortNames.stream()).toList().containsAll(wholeNames)) {
            throw new IllegalArgumentException("brand '" + id + "' whole names must be tokens or short names too");
        }

        for (String token : tokens) {
            if (GENERIC_TOKEN_BLOCKLIST.contains(token)) {
                throw new IllegalArgumentException(
                        "brand '" + id + "' token '" + token + "' is too generic to be a brand-matching token");
            }
        }
    }

    /** The few official domains to show a reader; a brand may own dozens. */
    String mainDomains() {
        return officialDomains.stream()
                .filter(domain -> !domain.contains("*"))
                .limit(MAX_DOMAINS_SHOWN)
                .collect(Collectors.joining(", "));
    }

    /** Whether {@code registrableDomain} is, or is registered under, an official domain. */
    boolean owns(String registrableDomain) {
        return officialDomains.stream()
                .anyMatch(domain -> registrableDomain.equals(domain) || registrableDomain.endsWith("." + domain)
                        || (domain.startsWith("*.") && registrableDomain.endsWith(domain.substring(1)))
                        || (domain.endsWith(".*") && isUnderACountry(registrableDomain, domain)));
    }

    private static boolean isUnderACountry(String registrableDomain, String domain) {
        String name = domain.substring(0, domain.length() - 1);
        return registrableDomain.startsWith(name)
                && COUNTRY_ENDING.matcher(registrableDomain.substring(name.length())).matches();
    }

    private static Set<String> dedupOrThrow(String brandId, String label, List<String> values, Pattern pattern) {
        Set<String> seen = new LinkedHashSet<>();
        for (String value : values) {
            Objects.requireNonNull(value, label);
            if (value.isBlank()) {
                throw new IllegalArgumentException("brand '" + brandId + "' has a blank " + label);
            }
            String normalized = value.toLowerCase(Locale.ROOT);
            if (!normalized.equals(value) || !pattern.matcher(value).matches()) {
                throw new IllegalArgumentException(
                        "brand '" + brandId + "' " + label + " '" + value + "' must be lowercase ASCII");
            }
            if (!seen.add(value)) {
                throw new IllegalArgumentException(
                        "brand '" + brandId + "' has a duplicate " + label + " '" + value + "'");
            }
        }
        return seen;
    }
}
