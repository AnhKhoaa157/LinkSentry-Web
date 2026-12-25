package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.Collection;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/**
 * Flags a domain ending, such as {@code top} or {@code my.id}, that is cheap to register and often abused.
 *
 * <p>Many ordinary sites use these endings, so the points stay below the
 * {@code MODERATE} band: alone this finding cannot raise the risk level, it only
 * adds weight to other signals.
 */
public final class OftenAbusedTldRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "OFTEN_ABUSED_TLD";

    private static final Severity SEVERITY = Severity.LOW;

    private static final int POINTS = 5;

    private static final String TITLE = "Domain ending is often abused";

    private static final String EXPLANATION =
            "This address uses a domain ending that is cheap to register and often seen in scam links. "
                    + "Many ordinary sites use it too, so on its own this is only a weak signal.";

    private final Set<String> tlds;

    /** @param tlds lowercase endings that names are registered under, without the first dot; must be non-empty */
    public OftenAbusedTldRule(Collection<String> tlds) {
        if (tlds.isEmpty()) {
            throw new IllegalArgumentException("tlds must not be empty");
        }
        this.tlds = Set.copyOf(tlds);
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        String domain = url.registrableDomain();
        if (domain == null || !hasAbusedEnding(domain)) {
            return Optional.empty();
        }
        return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION));
    }

    /** The list names "my.id" for "example.my.id", and "tk" for "example.com.tk" as well. */
    private boolean hasAbusedEnding(String registrableDomain) {
        return tlds.contains(registrableDomain.substring(registrableDomain.indexOf('.') + 1))
                || tlds.contains(registrableDomain.substring(registrableDomain.lastIndexOf('.') + 1));
    }
}
