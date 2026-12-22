package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/**
 * Flags a brand name in the page name on a free host that publishes every site under
 * one hostname (e.g. {@code sites.google.com/view/vietcombank-login}).
 *
 * <p>Only on these hosts does the path say who the page claims to be; elsewhere a
 * brand in the path, such as a news article, is routine and is never read.
 */
public final class BrandOnFreeHostingRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "BRAND_ON_FREE_HOSTING";

    private static final Severity SEVERITY = Severity.HIGH;

    private static final int POINTS = 30;

    private static final String TITLE = "Free website page names a known brand";

    private static final String EXPLANATION =
            "This page is on a free website host where anyone can choose the page name, and that name contains a "
                    + "known brand. Organisations normally publish on their own domain. This does not prove the link is "
                    + "malicious, but verify it through the brand's official domain first.";

    private final BrandRegistry registry;
    private final Set<String> pathHosts;

    /** @param pathHosts free hosts that publish every site under one hostname */
    public BrandOnFreeHostingRule(BrandRegistry registry, List<String> pathHosts) {
        this.registry = Objects.requireNonNull(registry, "registry");
        this.pathHosts = Set.copyOf(pathHosts);
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        if (!pathHosts.contains(url.asciiHost()) || url.path() == null) {
            return Optional.empty();
        }
        Set<String> words = new HashSet<>(
                Arrays.asList(url.path().toLowerCase(Locale.ROOT).split("[^a-z0-9]+")));
        return registry.brands().stream()
                .filter(brand -> brand.tokens().stream().anyMatch(words::contains))
                .findFirst()
                .map(brand -> RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION,
                        brand.displayName() + " official domain(s): " + String.join(", ", brand.officialDomains())));
    }
}
