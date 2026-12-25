package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.Arrays;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;

/**
 * Flags a brand name in the page name on a free host, in either of the two places where such a
 * host puts it.
 *
 * <p>Some publish every site under one hostname (e.g.
 * {@code sites.google.com/view/vietcombank-login}). Only there does the path say who the page
 * claims to be; elsewhere a brand in the path, such as a news article, is routine and is never read.
 *
 * <p>Others give each page a subdomain. {@link BrandDomainMismatchRule} finds a brand that stands
 * alone in it, and this rule one that is joined to other letters, as in
 * {@code accessoinstagramlogin.altervista.org}. That weighs less: a fan's blog is named this way too.
 * As much counts a name of Facebook too ordinary to count elsewhere, as in {@code meta-kinor.pages.dev}.
 */
public final class BrandOnFreeHostingRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "BRAND_ON_FREE_HOSTING";

    private static final Severity SEVERITY = Severity.HIGH;

    private static final int POINTS = 30;

    private static final Severity JOINED_SEVERITY = Severity.MEDIUM;

    /** With {@link FreeHostingPageRule}, just enough for the {@code MODERATE} band. */
    private static final int JOINED_POINTS = 15;

    /** Shorter names occur inside too many ordinary words. */
    private static final int MIN_JOINED_LENGTH = 6;

    /** Part of other names: "alicloud", "multicloud", and the many pages about a Google product. */
    private static final Set<String> PART_OF_OTHER_NAMES = Set.of("icloud", "google");

    /**
     * Names of Facebook that must stand alone. "meta.vn" is a shop, but of 60,000 reported pages 679 are named
     * "meta-" and some word on these hosts, and none of the 1,547 busy pages there is.
     */
    private static final Set<String> FACEBOOK_ALONE = Set.of("meta", "fb");

    private static final String FACEBOOK = "facebook";

    /** Its pages carry the account's name, and companies publish their open source there. */
    private static final String GITHUB_PAGES = "github.io";

    private static final String TITLE = "Free website page names a known brand";

    private static final String EXPLANATION =
            "This page is on a free website host where anyone can choose the page name, and that name contains a "
                    + "known brand. Organisations normally publish on their own domain. This does not prove the link is "
                    + "malicious, but verify it through the brand's official domain first.";

    private final BrandRegistry registry;
    private final Set<String> pathHosts;
    private final List<String> domains;
    private final List<AnalysisRule> strongerRules;

    /**
     * Reads the path only.
     *
     * @param pathHosts free hosts that publish every site under one hostname
     */
    public BrandOnFreeHostingRule(BrandRegistry registry, List<String> pathHosts) {
        this(registry, pathHosts, List.of(), List.of());
    }

    /**
     * @param pathHosts     free hosts that publish every site under one hostname
     * @param domains       free hosts that give each site its own subdomain
     * @param strongerRules rules that already report a brand in the hostname; this one then stays silent about it
     */
    public BrandOnFreeHostingRule(
            BrandRegistry registry, List<String> pathHosts, List<String> domains, List<AnalysisRule> strongerRules) {
        this.registry = Objects.requireNonNull(registry, "registry");
        this.pathHosts = Set.copyOf(pathHosts);
        this.domains = domains.stream()
                .filter(domain -> !domain.equals(GITHUB_PAGES))
                .map(domain -> "." + domain)
                .toList();
        this.strongerRules = List.copyOf(strongerRules);
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        if (!pathHosts.contains(url.asciiHost())) {
            return joinedInHostname(url);
        }
        if (url.path() == null) {
            return Optional.empty();
        }
        Set<String> words = new HashSet<>(
                Arrays.asList(url.path().toLowerCase(Locale.ROOT).split("[^a-z0-9]+")));
        return registry.brands().stream()
                .filter(brand -> brand.tokens().stream().anyMatch(words::contains))
                .findFirst()
                .map(brand -> finding(SEVERITY, POINTS, brand));
    }

    private Optional<RuleFinding> joinedInHostname(NormalizedUrl url) {
        String host = FreeHostingPageRule.withoutCountry(url.asciiHost());
        return domains.stream()
                .filter(host::endsWith)
                .findFirst()
                .map(domain -> host.substring(0, host.length() - domain.length()))
                .flatMap(pageName -> registry.brands().stream()
                        .filter(brand -> joinableNames(brand).anyMatch(pageName::contains)
                                || (brand.id().equals(FACEBOOK)
                                        && Stream.of(pageName.split("[.-]")).anyMatch(FACEBOOK_ALONE::contains)))
                        .findFirst())
                .filter(brand -> strongerRules.stream().noneMatch(rule -> rule.analyze(url).isPresent()))
                .map(brand -> finding(JOINED_SEVERITY, JOINED_POINTS, brand));
    }

    private static Stream<String> joinableNames(Brand brand) {
        return Stream.concat(brand.tokens().stream(), brand.wholeNames().stream())
                .filter(name -> name.length() >= MIN_JOINED_LENGTH && !PART_OF_OTHER_NAMES.contains(name));
    }

    private static RuleFinding finding(Severity severity, int points, Brand brand) {
        return RuleFinding.of(RULE_ID, severity, points, TITLE, EXPLANATION,
                brand.displayName() + " official domain(s): " + brand.mainDomains());
    }
}
