package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.DomainFeatures;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * Flags a hostname that names a known brand but is not registered to that brand.
 *
 * <p>Example: {@code login.vietcombank.com.vn.evil-domain.xyz} contains the token
 * {@code vietcombank} in its subdomain chain, but its registrable domain is
 * {@code evil-domain.xyz} — not one of Vietcombank's configured official domains.
 * That mismatch is the signal; the token appearing in a subdomain of an official
 * domain (or as the registrable domain itself) is not.
 *
 * <p>Only {@link NormalizedUrl#asciiHost()} is inspected — via {@link
 * NormalizedUrl#domainFeatures()}'s precomputed exact host tokens (split on
 * {@code .} and {@code -}) — and compared for exact matches against each
 * {@link Brand}'s curated tokens. The path, query, fragment, credentials, DNS,
 * page content, redirects and network data are never consulted — see
 * {@code docs/SECURITY_BOUNDARY.md}.
 *
 * <p>A brand's {@link Brand#shortNames()} belong to other organisations too, so one
 * counts only on an often-abused domain ending or beside a bait word in its own label:
 * {@code tcb-otp.com} names Techcombank, {@code tcb-bank.com.tw} does not.
 *
 * <p>A brand name joined to other characters, as in {@code vnpay01.com}, is read by
 * {@link FusedBrandName}.
 *
 * <p>When several configured brands match, exactly one is chosen — the first, in
 * {@link BrandRegistry} order, whose token matched — and only that brand's domains
 * are compared. This rule never contributes more than one finding.
 */
public final class BrandDomainMismatchRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "BRAND_DOMAIN_MISMATCH";

    /** Strong signal: a named brand token paired with a domain that brand does not control. */
    private static final Severity SEVERITY = Severity.HIGH;

    private static final int POINTS = 30;

    private static final String TITLE = "Hostname names a brand it is not registered to";

    private static final String EXPLANATION =
            "This address contains the name of a known brand, but the domain actually "
                    + "registered for this link does not belong to that brand. This is a common "
                    + "technique for impersonating a trusted organisation's login or account pages. "
                    + "This does not prove the link is malicious — the brand name may be an "
                    + "unrelated coincidence — but it is worth verifying before entering any "
                    + "credentials.";

    private final BrandRegistry registry;
    private final AnalysisRule abusedTld;
    private final LureWords lures;
    private final FusedBrandName fusedNames;

    /**
     * @param abusedTld reports a domain ending that is cheap to register
     * @param lures     words that ask for something sensitive, see {@link LureWords}
     * @param fusedNames finds a brand name joined to other characters
     */
    public BrandDomainMismatchRule(
            BrandRegistry registry, AnalysisRule abusedTld, List<String> lures, FusedBrandName fusedNames) {
        this.registry = Objects.requireNonNull(registry, "registry");
        this.abusedTld = Objects.requireNonNull(abusedTld, "abusedTld");
        this.lures = new LureWords(lures);
        this.fusedNames = Objects.requireNonNull(fusedNames, "fusedNames");
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");

        String registrableDomain = url.registrableDomain();
        if (registrableDomain == null || registry.isOfficialDomain(registrableDomain)) {
            return Optional.empty();
        }

        for (Brand brand : registry.brands()) {
            if (!names(url, brand)) {
                continue;
            }
            String evidence = brand.displayName() + " official domain(s): "
                    + brand.mainDomains();
            return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION, evidence));
        }

        return Optional.empty();
    }

    /** Scam pages are numbered: "freefire211136633". */
    private static String withoutLastDigits(String part) {
        return part.replaceFirst("[0-9]+$", "");
    }

    private boolean names(NormalizedUrl url, Brand brand) {
        DomainFeatures host = url.domainFeatures();
        if (brand.tokens().stream().anyMatch(host.hostTokens()::contains) || fusedNames.isIn(url, brand)) {
            return true;
        }
        return host.labels().stream()
                .map(DomainFeatures.Label::value)
                .filter(label -> Arrays.stream(label.split("-")).map(BrandDomainMismatchRule::withoutLastDigits)
                        .anyMatch(brand.shortNames()::contains))
                .anyMatch(label -> lures.appearIn(label) || abusedTld.analyze(url).isPresent());
    }
}
