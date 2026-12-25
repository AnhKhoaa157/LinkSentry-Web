package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;

/**
 * Flags a page on a service where anyone can publish under the host's domain.
 *
 * <p>The points stay below the {@code MODERATE} band because most such pages are
 * ordinary; the host's own home page is not reported.
 */
public final class FreeHostingPageRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "FREE_HOSTING_PAGE";

    private static final Severity SEVERITY = Severity.LOW;

    private static final int POINTS = 5;

    private static final String TITLE = "Page on a free website host";

    private static final String EXPLANATION =
            "This page is published on a service where anyone can create a site for free, so the familiar name in "
                    + "the address belongs to the host, not to whoever wrote the page. Many ordinary sites use such "
                    + "services, so on its own this is only a weak signal.";

    /** Google shows every blog under the endings of many countries too: "example.blogspot.co.uk". */
    private static final Pattern BLOGSPOT_OF_A_COUNTRY = Pattern.compile("\\.blogspot\\.[a-z]{2,3}(?:\\.[a-z]{2})?$");

    private final List<String> domains;
    private final Set<String> pathHosts;

    /**
     * @param domains   hosts that give each site its own subdomain
     * @param pathHosts hosts that publish every site under one hostname
     */
    public FreeHostingPageRule(List<String> domains, List<String> pathHosts) {
        this.domains = List.copyOf(domains);
        this.pathHosts = Set.copyOf(pathHosts);
    }

    /** The host with the main ending of its service, by which the list names it. */
    static String withoutCountry(String host) {
        return BLOGSPOT_OF_A_COUNTRY.matcher(host).replaceFirst(".blogspot.com");
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        String host = withoutCountry(url.asciiHost());
        boolean hosted = pathHosts.contains(host)
                || domains.stream().anyMatch(domain ->
                        host.endsWith("." + domain) && !host.equals("www." + domain));
        return hosted
                ? Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION))
                : Optional.empty();
    }
}
