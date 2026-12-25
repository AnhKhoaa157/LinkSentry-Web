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
 * Flags an address written so that it seems to end earlier than it does, in one of three ways:
 *
 * <ul>
 *   <li>the registered name starts with {@code vn-}, so {@code techcombank.vn-ctt.vip} reads as
 *       {@code techcombank.vn}. It needs a name in front to work, so {@code www.vn-example.com} and
 *       {@code shop.com-example.de} are left alone;
 *   <li>the same with {@code com-}, {@code org-} or {@code gov-}, as in
 *       {@code usps.com-tracking-help.cc}, or with {@code com-} further in front:
 *       {@code fb.com-2025.example.co}. Real firms are named {@code net-}, {@code co-} and
 *       {@code info-} something;
 *   <li>the path starts with the ending, as in {@code techcombank.cfd/com.vn}.
 * </ul>
 *
 * <p>Vietnamese banks and the press report both shapes, and none of a million popular hosts has
 * the first. A list of reported pages holds almost 2,800 of the second.
 */
public final class FakeVnDomainEndingRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "FAKE_VN_DOMAIN_ENDING";

    private static final Severity SEVERITY = Severity.HIGH;

    private static final int POINTS = 30;

    private static final String TITLE = "Address only appears to end in .vn or .com";

    private static final String EXPLANATION =
            "Part of this address is written like the end of another address, such as \"vn-\" or \"com-\" at the "
                    + "start of the registered name or \"/com.vn\" right after it. The name in front of it is not where "
                    + "this link goes. Scam links often use this shape. This does not prove "
                    + "the link is malicious, but type the organisation's own address instead.";

    private static final Pattern PATH_LIKE_AN_ENDING =
            Pattern.compile("^/(?:com|gov|net|org|edu)\\.vn(?:/.*)?$", Pattern.CASE_INSENSITIVE);

    private static final Pattern NAME_LIKE_AN_ENDING =
            Pattern.compile("^(?:vn|com|org|gov)-.*");

    /** Akamai names its own machines so: "microsoft.com-c-3.edgekey.net". */
    private static final Pattern CONTENT_NETWORK =
            Pattern.compile("^(?:.*\\.)?(?:edgekey|edgesuite|akadns|akamaized|akamaihd)\\.net$");

    /**
     * What a firm calls its own machines, as in "shop.com-four.de". Of 3,300 reported pages of this shape none
     * has only these in front. Some have "app", "help", "m", "mobile" or "portal", so those are not here.
     */
    private static final Set<String> MACHINE_NAMES = Set.of(
            "www", "blog", "de", "docs", "en", "forum", "fr", "mail", "media", "shop", "status", "store", "webmail");

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        String domain = url.registrableDomain();
        if (domain == null || CONTENT_NETWORK.matcher(domain).matches()) {
            return Optional.empty();
        }
        List<String> inFront = url.subdomains();
        boolean nameInFront = !MACHINE_NAMES.containsAll(inFront);
        boolean endingInFront = inFront.stream().skip(1).anyMatch(label -> label.startsWith("com-"));
        boolean imitates = endingInFront
                || (NAME_LIKE_AN_ENDING.matcher(domain).matches() && nameInFront)
                || (!domain.endsWith(".vn") && url.path() != null && PATH_LIKE_AN_ENDING.matcher(url.path()).matches());
        return imitates
                ? Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION))
                : Optional.empty();
    }
}
