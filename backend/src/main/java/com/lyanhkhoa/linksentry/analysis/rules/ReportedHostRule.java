package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.function.Predicate;

/**
 * Flags a host that a public list names as reported for phishing.
 *
 * <p>It is the one rule whose answer changes over time, as the list does. It only asks a list already
 * in memory. Community lists make mistakes, so a host is left alone when it belongs to a known
 * organisation or a government office, and a platform where anyone can publish is never blamed for one
 * of its pages: only the reported page host itself is.
 */
public final class ReportedHostRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "REPORTED_HOST";

    private static final Severity SEVERITY = Severity.HIGH;

    private static final int POINTS = 40;

    private static final String TITLE = "On a public list of reported phishing sites";

    private static final String EXPLANATION =
            "This address is on Phishing.Database, a public list that volunteers keep of sites reported for "
                    + "phishing. The list can be wrong or out of date: a site may have been hacked and cleaned "
                    + "since. Do not enter anything there, and reach the organisation through its official "
                    + "channel instead.";

    private final Predicate<String> isReported;
    private final List<String> trustedDomains;
    private final List<String> platforms;

    /**
     * @param isReported     looks up one lower-case ASCII host in the list
     * @param trustedDomains domains never flagged, with everything under them
     * @param platforms      hosts that many people publish on, never flagged themselves
     */
    public ReportedHostRule(Predicate<String> isReported, List<String> trustedDomains, List<String> platforms) {
        this.isReported = Objects.requireNonNull(isReported, "isReported");
        this.trustedDomains = List.copyOf(trustedDomains);
        this.platforms = List.copyOf(platforms);
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        String host = url.asciiHost();
        boolean isTrusted =
                trustedDomains.stream().anyMatch(domain -> host.equals(domain) || host.endsWith("." + domain));
        if (isTrusted || !(isListed(host) || url.registrableDomain() != null && isListed(url.registrableDomain()))) {
            return Optional.empty();
        }
        return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION));
    }

    /** Lists name a site with or without "www.", which is the same site. */
    private boolean isListed(String host) {
        String bare = host.startsWith("www.") ? host.substring(4) : host;
        return !platforms.contains(bare) && (isReported.test(bare) || isReported.test("www." + bare));
    }
}
