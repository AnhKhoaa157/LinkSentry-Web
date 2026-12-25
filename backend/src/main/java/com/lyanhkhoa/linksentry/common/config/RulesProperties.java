package com.lyanhkhoa.linksentry.common.config;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Tunable thresholds and word lists for {@code analysis.rules}, bound from
 * {@code linksentry.rules.*}.
 *
 * <p>Kept out of the rule classes themselves so a threshold or a shortener domain
 * can change without a code change or redeploy, and so the rules stay framework-free
 * (they take plain constructor arguments, not a Spring properties type).
 *
 * @param excessiveUrlLength   {@code EXCESSIVE_URL_LENGTH} threshold
 * @param excessiveSubdomains  {@code EXCESSIVE_SUBDOMAINS} threshold
 * @param suspiciousKeywords   {@code SUSPICIOUS_KEYWORDS} word list
 * @param knownUrlShorteners   {@code KNOWN_URL_SHORTENER} domain list
 */
@Validated
@ConfigurationProperties(prefix = "linksentry.rules")
public record RulesProperties(
        @NotNull @Valid ExcessiveUrlLength excessiveUrlLength,
        @NotNull @Valid ExcessiveSubdomains excessiveSubdomains,
        @NotNull @Valid SuspiciousKeywords suspiciousKeywords,
        @NotNull @Valid KnownUrlShorteners knownUrlShorteners,
        @NotNull @Valid FakeGovernmentDomain fakeGovernmentDomain,
        @NotNull @Valid OftenAbusedTld oftenAbusedTld,
        @NotNull @Valid FreeHosting freeHosting,
        @NotNull @Valid ChatOrForm chatOrForm,
        @NotNull @Valid ReportedHost reportedHost,
        @NotNull @Valid ImpersonationLures impersonationLures) {

    /** @param maxLength longest submitted URL tolerated without a finding, in characters */
    public record ExcessiveUrlLength(@Min(1) int maxLength) {}

    /** @param maxDepth deepest subdomain chain tolerated without a finding */
    public record ExcessiveSubdomains(@Min(0) int maxDepth) {}

    /**
     * @param keywords       lowercase words that are suspicious when they appear in a subdomain label
     * @param phrases        hyphenated phrases that are suspicious anywhere in the hostname
     * @param trustedDomains registrable domains or reserved suffixes the keyword rule never reports
     * @param freePageWords  words that are suspicious in the page name on a free website host
     * @param numberedNameWords parts of words that are suspicious in a registered name with a long number
     * @param namePhrases    hyphenated phrases that are suspicious in the registered name only
     * @param requestWords   words of which one is suspicious between the hyphens of the registered name
     * @param pairedRequestWords words of which two are suspicious there
     */
    public record SuspiciousKeywords(
            @NotEmpty List<@NotEmpty String> keywords,
            @NotEmpty List<@NotEmpty String> phrases,
            @NotEmpty List<@NotEmpty String> trustedDomains,
            @NotEmpty List<@NotEmpty String> freePageWords,
            @NotEmpty List<@NotEmpty String> numberedNameWords,
            @NotEmpty List<@NotEmpty String> namePhrases,
            @NotEmpty List<@NotEmpty String> requestWords,
            @NotEmpty List<@NotEmpty String> pairedRequestWords) {}

    /** @param domains lowercase registrable domains of services that shorten or forward links */
    public record KnownUrlShorteners(@NotEmpty List<@NotEmpty String> domains) {}

    /** @param agencyTokens lowercase hostname tokens naming Vietnamese state bodies or services */
    public record FakeGovernmentDomain(@NotEmpty List<@NotEmpty String> agencyTokens) {}

    /** @param tlds lowercase domain endings, such as {@code top} or {@code my.id}, that are often abused */
    public record OftenAbusedTld(@NotEmpty List<@NotEmpty String> tlds) {}

    /**
     * @param domains   free hosts that give each site its own subdomain
     * @param pathHosts free hosts that publish every site under one hostname
     */
    public record FreeHosting(
            @NotEmpty List<@NotEmpty String> domains, @NotEmpty List<@NotEmpty String> pathHosts) {}

    /** @param addresses services where anyone can open a chat, group or form; see {@code ChatOrFormLinkRule} */
    public record ChatOrForm(@NotEmpty List<@NotEmpty String> addresses) {}

    /**
     * What the public list of reported hosts names by mistake; see {@code ReportedHostRule}.
     *
     * @param organisations domains left alone with everything under them
     * @param sharedHosts   hosts of many people's pages or files, left alone themselves
     */
    public record ReportedHost(
            @NotEmpty List<@NotEmpty String> organisations, @NotEmpty List<@NotEmpty String> sharedHosts) {}

    /**
     * @param words      words or hyphenated phrases that ask for something sensitive
     * @param fusedWords further bait words, read only when joined to a brand name
     */
    public record ImpersonationLures(
            @NotEmpty List<@NotEmpty String> words, @NotEmpty List<@NotEmpty String> fusedWords) {}
}
