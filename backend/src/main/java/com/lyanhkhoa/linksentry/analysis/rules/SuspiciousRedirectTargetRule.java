package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.InvalidUrlException;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import com.lyanhkhoa.linksentry.analysis.normalization.UrlNormalizer;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Flags a query parameter holding an address that matches a host rule the link itself does
 * not (e.g. {@code example.com/redirect?url=https://evil.top}).
 *
 * <p>An embedded address is ordinary in sign-in and sharing links, so it is reported only
 * when it adds a signal of its own, or when a name before {@code @} hides its real host
 * ({@code https://google.com@evil.top}). It weighs more when it imitates a brand or
 * government body, so wrapping such an address in a familiar link does not play it down.
 * It is parsed as text and never opened, and the finding never repeats any part of the query.
 */
public final class SuspiciousRedirectTargetRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "SUSPICIOUS_REDIRECT_TARGET";

    private static final Severity SEVERITY = Severity.MEDIUM;

    private static final int POINTS = 20;

    private static final Severity IMPERSONATION_SEVERITY = Severity.HIGH;

    private static final int IMPERSONATION_POINTS = 45;

    private static final String TITLE = "Link carries another address with warning signs";

    private static final String EXPLANATION =
            "This link contains a second web address that it may forward you to, and that second address shows "
                    + "warning signs of its own. A familiar first domain says nothing about where such a link ends up. "
                    + "Scan the second address on its own to see what was found.";

    /**
     * Where the part of an embedded address that the host rules read stops: its own query,
     * or a character the parser would reject the whole address for.
     */
    private static final Pattern END_OF_HOST_AND_PATH = Pattern.compile("[\\s%?#\"<>\\\\^`{|}]");

    private static final Pattern NAME_BEFORE_HOST = Pattern.compile("^[^/]*//[^/]*@");

    private final UrlNormalizer normalizer;
    private final List<AnalysisRule> impersonationRules;
    private final List<AnalysisRule> otherRules;

    /**
     * @param impersonationRules rules that report an imitated brand or government body
     * @param otherRules         other host rules that make an embedded address worth reporting
     */
    public SuspiciousRedirectTargetRule(
            UrlNormalizer normalizer, List<AnalysisRule> impersonationRules, List<AnalysisRule> otherRules) {
        this.normalizer = Objects.requireNonNull(normalizer, "normalizer");
        this.impersonationRules = List.copyOf(impersonationRules);
        this.otherRules = List.copyOf(otherRules);
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        if (!url.queryPresent()) {
            return Optional.empty();
        }
        String input = url.originalInput();
        String query = input.substring(input.indexOf('?') + 1).split("#", 2)[0];
        List<String> targets = Arrays.stream(query.split("&"))
                .map(parameter -> decode(parameter.substring(parameter.indexOf('=') + 1)))
                .filter(value -> value.regionMatches(true, 0, "http://", 0, 7)
                        || value.regionMatches(true, 0, "https://", 0, 8))
                .map(value -> END_OF_HOST_AND_PATH.split(value, 2)[0])
                .toList();
        if (targets.stream().anyMatch(target -> addsSignal(target, url, impersonationRules))) {
            return Optional.of(
                    RuleFinding.of(RULE_ID, IMPERSONATION_SEVERITY, IMPERSONATION_POINTS, TITLE, EXPLANATION));
        }
        boolean suspicious = targets.stream().anyMatch(target ->
                NAME_BEFORE_HOST.matcher(target).find() || addsSignal(target, url, otherRules));
        return suspicious
                ? Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION))
                : Optional.empty();
    }

    private boolean addsSignal(String target, NormalizedUrl outer, List<AnalysisRule> rules) {
        try {
            NormalizedUrl normalized = normalizer.normalize(target);
            return rules.stream().anyMatch(
                    rule -> rule.analyze(normalized).isPresent() && rule.analyze(outer).isEmpty());
        } catch (InvalidUrlException exception) {
            return false;
        }
    }

    /** Decodes up to twice, because a target nested in a redirect is often encoded again. */
    private static String decode(String value) {
        try {
            String once = URLDecoder.decode(value, StandardCharsets.UTF_8);
            return once.regionMatches(true, 0, "http%3a", 0, 7) || once.regionMatches(true, 0, "https%3a", 0, 8)
                    ? URLDecoder.decode(once, StandardCharsets.UTF_8)
                    : once;
        } catch (IllegalArgumentException exception) {
            return value;
        }
    }
}
