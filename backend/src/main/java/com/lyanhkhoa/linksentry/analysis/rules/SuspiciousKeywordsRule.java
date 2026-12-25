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
 * <p>On a free host the page's own name is not a subdomain, though anyone picks it in a moment.
 * There a longer list of whole words is read, such as {@code appeal} in
 * {@code account-appeal-c2c4e.firebaseapp.com}: the services they name run on their own domain.
 *
 * <p>A registered name with such a word and a long number, such as
 * {@code pagereviewer-no13569745.io.vn}, counts as well: these are made by the dozen. Only below an
 * ordinary ending, because cloud services number their machines the same way.
 *
 * <p>Some phrases, such as {@code binh-chon} for a vote, name an ordinary subdomain of a genuine
 * organisation. They count only in the registered name: {@code binhchon-anhdep.com}. Words that ask for a
 * sign-in are read there too, see {@link RequestWords}: {@code halifax-secure-verify.com}.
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

    private static final Pattern LONG_NUMBER = Pattern.compile("[0-9]{5}");

    /** "com", "vn", "com.vn", "co.uk", but not "us-central1.run.app", where firms name their machines "app-login-1". */
    private static final Pattern ORDINARY_ENDING = Pattern.compile("[a-z0-9-]+|[a-z]{2,4}\\.[a-z]{2}");

    private final List<String> keywords;
    private final List<Pattern> phrases;
    private final Set<String> trustedDomains;
    private final List<String> freeHosts;
    private final LureWords freePageWords;
    private final List<String> numberedNameWords;
    private final List<Pattern> namePhrases;
    private final RequestWords requestWords;

    /**
     * @param keywords       words to match, case-insensitively, against subdomain
     *                       labels; must be non-empty
     * @param phrases        hyphenated phrases to match against every hostname label,
     *                       with or without their hyphens
     * @param trustedDomains registrable domains, or reserved suffixes such as
     *                       {@code edu.vn}, this rule never reports
     */
    public SuspiciousKeywordsRule(List<String> keywords, List<String> phrases, List<String> trustedDomains) {
        this(
                keywords, phrases, trustedDomains, List.of(), List.of(), List.of(), List.of(),
                new RequestWords(List.of(), List.of()));
    }

    /**
     * @param freeHosts     hosts that give each site its own subdomain
     * @param freePageWords words or hyphenated phrases to match whole in the page name on those hosts
     * @param numberedNameWords parts of words to look for in a registered name with a long number
     * @param namePhrases   hyphenated phrases to match, like {@code phrases}, in the registered name only
     * @param requestWords  whole words to look for in a registered name with a hyphen
     */
    public SuspiciousKeywordsRule(
            List<String> keywords,
            List<String> phrases,
            List<String> trustedDomains,
            List<String> freeHosts,
            List<String> freePageWords,
            List<String> numberedNameWords,
            List<String> namePhrases,
            RequestWords requestWords) {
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
        this.freeHosts = freeHosts.stream().map(host -> "." + host).toList();
        this.freePageWords = new LureWords(freePageWords);
        this.numberedNameWords = List.copyOf(numberedNameWords);
        this.namePhrases = namePhrases.stream().map(SuspiciousKeywordsRule::phrasePattern).toList();
        this.requestWords = Objects.requireNonNull(requestWords, "requestWords");
    }

    private boolean freePageNameMatches(String host) {
        return freeHosts.stream()
                .filter(host::endsWith)
                .anyMatch(freeHost -> freePageWords.appearIn(host.substring(0, host.length() - freeHost.length())));
    }

    private boolean isNumberedName(String registrableDomain) {
        if (registrableDomain == null) {
            return false;
        }
        int dot = registrableDomain.indexOf('.');
        String name = registrableDomain.substring(0, dot);
        return LONG_NUMBER.matcher(name).find()
                && ORDINARY_ENDING.matcher(registrableDomain.substring(dot + 1)).matches()
                && numberedNameWords.stream().anyMatch(name::contains);
    }

    /** Whether the registered name itself holds a phrase or words that ask for something. */
    private boolean nameAsks(String registrableDomain) {
        if (registrableDomain == null) {
            return false;
        }
        int dot = registrableDomain.indexOf('.');
        String name = registrableDomain.substring(0, dot);
        return namePhrases.stream().anyMatch(phrase -> phrase.matcher(name).find())
                || (requestWords.areIn(name)
                        && (ORDINARY_ENDING.matcher(registrableDomain.substring(dot + 1)).matches()
                                || freeHosts.stream().anyMatch(registrableDomain::endsWith)));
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
        if (!keywordMatches
                && !phraseMatches
                && !freePageNameMatches(url.asciiHost())
                && !isNumberedName(url.registrableDomain())
                && !nameAsks(url.registrableDomain())) {
            return Optional.empty();
        }
        return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION));
    }
}
