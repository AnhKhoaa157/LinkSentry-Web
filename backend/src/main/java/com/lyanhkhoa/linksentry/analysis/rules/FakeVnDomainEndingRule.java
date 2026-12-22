package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * Flags a registered name that starts with {@code vn-}, so that the name in front of it
 * seems to end in {@code .vn} (e.g. {@code techcombank.vn-ctt.vip}, registered as
 * {@code vn-ctt.vip}).
 *
 * <p>Vietnamese banks and the press report this shape often, and none of a million popular
 * hosts has it. It needs a name in front to work, so {@code www.vn-example.com} is left alone.
 */
public final class FakeVnDomainEndingRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "FAKE_VN_DOMAIN_ENDING";

    private static final Severity SEVERITY = Severity.HIGH;

    private static final int POINTS = 30;

    private static final String TITLE = "Address only appears to end in .vn";

    private static final String EXPLANATION =
            "The registered name behind this address starts with \"vn-\", so the part in front looks like a "
                    + "Vietnamese .vn address when it is not one. Scam links often use this shape. This does not prove "
                    + "the link is malicious, but type the organisation's own address instead.";

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        String domain = url.registrableDomain();
        if (domain == null
                || !domain.startsWith("vn-")
                || url.subdomains().isEmpty()
                || url.subdomains().equals(List.of("www"))) {
            return Optional.empty();
        }
        return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION));
    }
}
