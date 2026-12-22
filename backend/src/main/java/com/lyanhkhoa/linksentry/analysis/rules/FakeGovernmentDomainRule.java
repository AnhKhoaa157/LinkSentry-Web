package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/**
 * Flags a hostname that writes {@code gov} next to a Vietnamese marker without being
 * under a government domain (e.g. {@code dichvucong-gov.vn.com}).
 *
 * <p>{@code gov.vn} is reserved for state bodies, so an address imitating it has to
 * put {@code gov} somewhere else, also inside a name: {@code xgovvn.net}. The Vietnamese marker — {@code vn} or a configured
 * agency name — keeps other countries' real sites, such as {@code gov.bc.ca}, out.
 */
public final class FakeGovernmentDomainRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "FAKE_GOVERNMENT_DOMAIN";

    private static final Severity SEVERITY = Severity.HIGH;

    private static final int POINTS = 30;

    private static final String TITLE = "Address imitates a Vietnamese government domain";

    private static final String EXPLANATION =
            "This address contains \"gov\" and a Vietnamese government marker, but it is not registered "
                    + "under .gov.vn, the ending reserved for Vietnamese state bodies. This does not prove "
                    + "the link is malicious, but verify it through the agency's own .gov.vn site first.";

    private final List<String> agencyTokens;

    /** @param agencyTokens lowercase hostname tokens naming Vietnamese state bodies or services */
    public FakeGovernmentDomainRule(List<String> agencyTokens) {
        this.agencyTokens = List.copyOf(agencyTokens);
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        String domain = url.registrableDomain();
        if (url.ipLiteral() || domain == null || domain.matches(".*\\.gov(\\.[a-z]{2})?")) {
            return Optional.empty();
        }

        Set<String> tokens = url.domainFeatures().hostTokens();
        boolean fused = tokens.contains("govn")
                || tokens.stream().anyMatch(token -> token.contains("govvn"))
                || agencyTokens.stream().anyMatch(agency ->
                        tokens.contains(agency + "gov") || tokens.contains(agency + "govn"));
        boolean separate = tokens.contains("gov")
                && (tokens.contains("vn") || agencyTokens.stream().anyMatch(tokens::contains));
        if (!fused && !separate) {
            return Optional.empty();
        }
        return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION));
    }
}
