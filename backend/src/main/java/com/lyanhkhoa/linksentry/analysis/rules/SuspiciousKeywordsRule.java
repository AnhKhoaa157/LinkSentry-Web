package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

/**
 * Flags links whose subdomain labels contain words associated with credential
 * phishing (e.g. {@code login}, {@code verify}, {@code secure-account}), or whose
 * hostname, including the registered domain, contains a Vietnamese scam phrase
 * written without diacritics (e.g. {@code xac-minh}, {@code trungthuong}).
 *
 * <p>A phrase must start or end at a label or hyphen boundary, so
 * {@code snapthemoment} does not match {@code nap-the}. Domains in
 * {@code trustedDomains} are skipped: a sign-in subdomain is ordinary there.
 *
 * <p>Deliberately restricted to the hostname, never the path: a word like
 * {@code login} in a subdomain is attacker-controlled and a real signal, but the
 * same word in a path is routine — {@code github.com/login} is a legitimate page.
 */
public final class SuspiciousKeywordsRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "SUSPICIOUS_KEYWORDS";

    private static final Severity SEVERITY = Severity.MEDIUM;

    private static final int POINTS = 20;

    private static final String TITLE = "Address uses a sensitive-sounding word";

    private static final String EXPLANATION =
            "The hostname contains a word or phrase commonly used to impersonate login, "
                    + "account-verification, prize or refund pages. Such words can also be "
                    + "legitimate, so check who the registered domain belongs to.";

    private final List<String> keywords;
    private final List<Pattern> phrases;
    private final Set<String> trustedDomains;

    /**
     * @param keywords       words to match, case-insensitively, against subdomain
     *                       labels; must be non-empty
     * @param phrases        hyphenated phrases to match against every hostname label,
     *                       with or without their hyphens
     * @param trustedDomains registrable domains, or reserved suffixes such as
     *                       {@code edu.vn}, this rule never reports
     */
    public SuspiciousKeywordsRule(List<String> keywords, List<String> phrases, List<String> trustedDomains) {
        Objects.requireNonNull(keywords, "keywords");
        if (keywords.isEmpty()) {
            throw new IllegalArgumentException("keywords must not be empty");
        }
        this.keywords = keywords.stream().map(keyword -> {
            Objects.requireNonNull(keyword, "keyword");
            if (keyword.isBlank()) {
                throw new IllegalArgumentException("keywords must not contain blanks");
            }
            return keyword.toLowerCase(Locale.ROOT);
        }).toList();
        this.phrases = phrases.stream().map(SuspiciousKeywordsRule::phrasePattern).toList();
        this.trustedDomains = Set.copyOf(trustedDomains);
    }

    private static Pattern phrasePattern(String phrase) {
        String words = Arrays.stream(phrase.toLowerCase(Locale.ROOT).split("-"))
                .map(Pattern::quote)
                .collect(Collectors.joining("-?"));
        return Pattern.compile("(?:^|-)" + words + "|" + words + "(?:-|$)");
    }

    private boolean isTrusted(String registrableDomain) {
        return registrableDomain != null
                && trustedDomains.stream().anyMatch(domain ->
                        registrableDomain.equals(domain) || registrableDomain.endsWith("." + domain));
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        if (url.ipLiteral() || isTrusted(url.registrableDomain())) {
            return Optional.empty();
        }
        boolean keywordMatches = url.subdomains().stream()
                .map(label -> label.toLowerCase(Locale.ROOT))
                .anyMatch(label -> keywords.stream().anyMatch(label::contains));
        boolean phraseMatches = url.domainFeatures().labels().stream()
                .anyMatch(label -> phrases.stream().anyMatch(phrase -> phrase.matcher(label.value()).find()));
        if (!keywordMatches && !phraseMatches) {
            return Optional.empty();
        }
        return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION));
    }
}
