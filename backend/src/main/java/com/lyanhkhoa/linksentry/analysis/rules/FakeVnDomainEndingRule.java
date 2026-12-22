package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Flags an address written so that it seems to end in {@code .vn}, in one of two ways:
 *
 * <ul>
 *   <li>the registered name starts with {@code vn-}, so {@code techcombank.vn-ctt.vip} reads as
 *       {@code techcombank.vn}. It needs a name in front to work, so {@code www.vn-example.com} is
 *       left alone;
 *   <li>the path starts with the ending, as in {@code techcombank.cfd/com.vn}.
 * </ul>
 *
 * <p>Vietnamese banks and the press report both shapes, and none of a million popular hosts has
 * the first.
 */
public final class FakeVnDomainEndingRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "FAKE_VN_DOMAIN_ENDING";

    private static final Severity SEVERITY = Severity.HIGH;

    private static final int POINTS = 30;

    private static final String TITLE = "Address only appears to end in .vn";

    private static final String EXPLANATION =
            "Part of this address is written like a Vietnamese .vn ending, such as \"vn-\" before the registered "
                    + "name or \"/com.vn\" right after it, but the registered name does not end in .vn. Scam links "
                    + "often use this shape. This does not prove "
                    + "the link is malicious, but type the organisation's own address instead.";

    private static final Pattern PATH_LIKE_AN_ENDING =
            Pattern.compile("^/(?:com|gov|net|org|edu)\\.vn(?:/.*)?$", Pattern.CASE_INSENSITIVE);

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        String domain = url.registrableDomain();
        if (domain == null || domain.endsWith(".vn")) {
            return Optional.empty();
        }
        boolean nameInFront = !url.subdomains().isEmpty() && !url.subdomains().equals(List.of("www"));
        boolean imitates = (domain.startsWith("vn-") && nameInFront)
                || (url.path() != null && PATH_LIKE_AN_ENDING.matcher(url.path()).matches());
        return imitates
                ? Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION))
                : Optional.empty();
    }
}
