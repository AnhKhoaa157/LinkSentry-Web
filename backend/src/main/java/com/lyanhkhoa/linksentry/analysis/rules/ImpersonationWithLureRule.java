package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.DomainFeatures;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * Adds weight when an impersonation signal and a sensitive request occur together
 * (e.g. {@code techcornbank.com/login}).
 *
 * <p>A word such as {@code login} in a path is routine, so it is read only once one of
 * the impersonation rules has already matched the same link. The finding weighs more when
 * the address is also one that costs nothing to abandon, such as
 * {@code vietcombank-xacthuc.top}.
 */
public final class ImpersonationWithLureRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "IMPERSONATION_WITH_LURE";

    private static final Severity SEVERITY = Severity.MEDIUM;

    private static final int POINTS = 20;

    private static final Severity THROWAWAY_SEVERITY = Severity.HIGH;

    /** Lifts every kind of impersonation into the {@code CRITICAL} band once all three signals are present. */
    private static final int THROWAWAY_POINTS = 45;

    private static final String TITLE = "Imitated name combined with a sensitive request";

    private static final String EXPLANATION =
            "This address imitates a known brand or government body and also mentions something scam pages often "
                    + "ask for, such as signing in, verification, a payment, or a prize. Together these are a stronger "
                    + "warning than either one alone, and stronger still on a cheap, free, or random-looking address. "
                    + "This does not prove the link is malicious, but do not enter information there.";

    private final List<AnalysisRule> impersonationRules;
    private final List<AnalysisRule> throwawayRules;
    private final LureWords lures;
    private final BrandRegistry registry;
    private final FusedBrandName fusedNames;

    /**
     * @param impersonationRules rules that report an imitated brand or government body
     * @param throwawayRules     rules that report an address which is cheap or free to abandon
     * @param lures              words that ask for something sensitive, see {@link LureWords}
     * @param registry           brands whose name may be joined to such a word
     * @param fusedNames         finds a word joined to a brand name, as in {@code zalopaylucky.com}
     */
    public ImpersonationWithLureRule(
            List<AnalysisRule> impersonationRules,
            List<AnalysisRule> throwawayRules,
            List<String> lures,
            BrandRegistry registry,
            FusedBrandName fusedNames) {
        this.impersonationRules = List.copyOf(impersonationRules);
        this.throwawayRules = List.copyOf(throwawayRules);
        this.lures = new LureWords(lures);
        this.registry = Objects.requireNonNull(registry, "registry");
        this.fusedNames = Objects.requireNonNull(fusedNames, "fusedNames");
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        // Without accents, "đăng-nhập" is read as the word dang-nhap.
        String host = url.domainFeatures().labels().stream()
                .map(DomainFeatures.Label::withoutAccents)
                .collect(Collectors.joining("."));
        String hostAndPath = host + "/" + Objects.requireNonNullElse(url.path(), "");
        boolean asks = lures.appearIn(hostAndPath)
                || registry.brands().stream().anyMatch(brand -> fusedNames.hasBait(url, brand));
        if (!asks || !anyFires(impersonationRules, url)) {
            return Optional.empty();
        }
        return Optional.of(anyFires(throwawayRules, url)
                ? RuleFinding.of(RULE_ID, THROWAWAY_SEVERITY, THROWAWAY_POINTS, TITLE, EXPLANATION)
                : RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION));
    }

    private static boolean anyFires(List<AnalysisRule> rules, NormalizedUrl url) {
        return rules.stream().anyMatch(rule -> rule.analyze(url).isPresent());
    }
}
