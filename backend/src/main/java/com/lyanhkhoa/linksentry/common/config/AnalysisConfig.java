package com.lyanhkhoa.linksentry.common.config;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.DefaultUrlAnalyzer;
import com.lyanhkhoa.linksentry.analysis.domain.UrlAnalyzer;
import com.lyanhkhoa.linksentry.analysis.normalization.DefaultUrlNormalizer;
import com.lyanhkhoa.linksentry.analysis.normalization.UrlNormalizer;
import com.lyanhkhoa.linksentry.analysis.rules.Brand;
import com.lyanhkhoa.linksentry.analysis.rules.BrandDomainMismatchRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandImpersonationApkRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandLookalikeRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandOnFreeHostingRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandRegistry;
import com.lyanhkhoa.linksentry.analysis.rules.ChatOrFormLinkRule;
import com.lyanhkhoa.linksentry.analysis.rules.EncodedCharactersRule;
import com.lyanhkhoa.linksentry.analysis.rules.ExcessiveSubdomainsRule;
import com.lyanhkhoa.linksentry.analysis.rules.ExcessiveUrlLengthRule;
import com.lyanhkhoa.linksentry.analysis.rules.FakeGovernmentDomainRule;
import com.lyanhkhoa.linksentry.analysis.rules.FakeVnDomainEndingRule;
import com.lyanhkhoa.linksentry.analysis.rules.FreeHostingPageRule;
import com.lyanhkhoa.linksentry.analysis.rules.FusedBrandName;
import com.lyanhkhoa.linksentry.analysis.rules.ImpersonationWithLureRule;
import com.lyanhkhoa.linksentry.analysis.rules.IpLiteralHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.KnownUrlShortenerRule;
import com.lyanhkhoa.linksentry.analysis.rules.MissingHttpsRule;
import com.lyanhkhoa.linksentry.analysis.rules.OftenAbusedTldRule;
import com.lyanhkhoa.linksentry.analysis.rules.PunycodeHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.RandomLookingDomainRule;
import com.lyanhkhoa.linksentry.analysis.rules.ReportedHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.RequestWords;
import com.lyanhkhoa.linksentry.analysis.rules.SpecialUseOrPrivateHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.SuspiciousKeywordsRule;
import com.lyanhkhoa.linksentry.analysis.rules.SuspiciousRedirectTargetRule;
import com.lyanhkhoa.linksentry.analysis.scoring.DefaultRiskScorer;
import com.lyanhkhoa.linksentry.analysis.scoring.RiskScorer;
import com.lyanhkhoa.linksentry.reported.ReportedHosts;
import java.util.List;
import java.util.stream.Stream;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Wires the framework-free analysis engine into the Spring context.
 *
 * <p>Every class in {@code analysis.*} is deliberately free of Spring annotations
 * so it can be constructed and tested in plain unit tests. This is the one place
 * that knows about both the domain and the framework: it reads tunable values from
 * {@link RulesProperties} and assembles the rule list, the scorer, and the
 * analyzer that orchestrates them.
 */
@Configuration
class AnalysisConfig {

    @Bean
    UrlNormalizer urlNormalizer() {
        return new DefaultUrlNormalizer();
    }

    @Bean
    RiskScorer riskScorer() {
        return new DefaultRiskScorer();
    }

    /**
     * Converts the bound {@link BrandRegistryProperties} into the framework-free
     * {@link BrandRegistry}. {@code BrandRegistry} and {@link Brand} re-validate
     * every entry (lowercase ASCII, non-blank, no duplicates) regardless of how
     * they were built, so a malformed {@code linksentry.brands.*} entry fails here,
     * at application startup, rather than producing a silently wrong finding.
     */
    @Bean
    BrandRegistry brandRegistry(BrandRegistryProperties brandRegistryProperties) {
        List<Brand> brands = brandRegistryProperties.entries().stream()
                .map(entry -> new Brand(
                        entry.id(),
                        entry.displayName(),
                        entry.tokens(),
                        entry.shortNames(),
                        entry.officialDomains(),
                        entry.typoEdits(),
                        entry.readInsideNames(),
                        entry.wholeNames(),
                        entry.aliases()))
                .toList();
        return new BrandRegistry(brands);
    }

    /**
     * The ordered rule set, in the order they are documented in
     * {@code analysis.rules.package-info}. Order here does not affect the response —
     * {@link DefaultUrlAnalyzer} sorts findings independently — but a stable order
     * keeps this list easy to diff as rules are added.
     */
    @Bean
    List<AnalysisRule> analysisRules(
            RulesProperties rulesProperties,
            BrandRegistry brandRegistry,
            UrlNormalizer urlNormalizer,
            ReportedHosts reportedHosts) {
        RulesProperties.FreeHosting freeHosting = rulesProperties.freeHosting();
        List<String> lures = rulesProperties.impersonationLures().words();
        AnalysisRule ipLiteral = new IpLiteralHostRule();
        AnalysisRule abusedTld = new OftenAbusedTldRule(rulesProperties.oftenAbusedTld().tlds());
        FusedBrandName fusedNames = new FusedBrandName(
                abusedTld,
                Stream.concat(lures.stream(), rulesProperties.impersonationLures().fusedWords().stream())
                        .toList());
        AnalysisRule freeHostingPage = new FreeHostingPageRule(freeHosting.domains(), freeHosting.pathHosts());
        AnalysisRule brandMismatch =
                new BrandDomainMismatchRule(brandRegistry, abusedTld, lures, fusedNames, freeHostingPage);
        AnalysisRule brandLookalike = new BrandLookalikeRule(brandRegistry, fusedNames);
        AnalysisRule punycode = new PunycodeHostRule();
        AnalysisRule shortener = new KnownUrlShortenerRule(rulesProperties.knownUrlShorteners().domains());
        AnalysisRule fakeGovernment =
                new FakeGovernmentDomainRule(rulesProperties.fakeGovernmentDomain().agencyTokens());
        AnalysisRule fakeVnEnding = new FakeVnDomainEndingRule();
        AnalysisRule brandOnFreeHosting = new BrandOnFreeHostingRule(
                brandRegistry, freeHosting.pathHosts(), freeHosting.domains(), List.of(brandMismatch, brandLookalike));
        // A brand joined to other letters in the hostname may be a fan's blog, where a word such
        // as "login" in the path is only the subject of a post.
        AnalysisRule brandInFreePagePath = new BrandOnFreeHostingRule(brandRegistry, freeHosting.pathHosts());
        AnalysisRule randomDomain = new RandomLookingDomainRule();
        List<AnalysisRule> impersonation =
                List.of(brandMismatch, brandLookalike, fakeGovernment, fakeVnEnding, brandInFreePagePath);

        return List.of(
                new MissingHttpsRule(),
                ipLiteral,
                new SpecialUseOrPrivateHostRule(),
                new ExcessiveUrlLengthRule(rulesProperties.excessiveUrlLength().maxLength()),
                new ExcessiveSubdomainsRule(rulesProperties.excessiveSubdomains().maxDepth()),
                new SuspiciousKeywordsRule(
                        rulesProperties.suspiciousKeywords().keywords(),
                        rulesProperties.suspiciousKeywords().phrases(),
                        trustedSignInDomains(rulesProperties, brandRegistry),
                        freeHosting.domains(),
                        rulesProperties.suspiciousKeywords().freePageWords(),
                        rulesProperties.suspiciousKeywords().numberedNameWords(),
                        rulesProperties.suspiciousKeywords().namePhrases(),
                        new RequestWords(
                                rulesProperties.suspiciousKeywords().requestWords(),
                                rulesProperties.suspiciousKeywords().pairedRequestWords())),
                brandMismatch,
                brandLookalike,
                new BrandImpersonationApkRule(brandRegistry, fusedNames),
                punycode,
                new EncodedCharactersRule(),
                shortener,
                fakeGovernment,
                fakeVnEnding,
                abusedTld,
                freeHostingPage,
                brandOnFreeHosting,
                new ChatOrFormLinkRule(rulesProperties.chatOrForm().addresses()),
                randomDomain,
                new ReportedHostRule(
                        reportedHosts,
                        Stream.concat(
                                        trustedSignInDomains(rulesProperties, brandRegistry).stream(),
                                        rulesProperties.reportedHost().organisations().stream())
                                .toList(),
                        platforms(rulesProperties)),
                new SuspiciousRedirectTargetRule(
                        urlNormalizer,
                        impersonation,
                        List.of(ipLiteral, punycode, shortener, abusedTld, randomDomain)),
                new ImpersonationWithLureRule(
                        impersonation,
                        List.of(abusedTld, freeHostingPage, randomDomain),
                        lures,
                        brandRegistry,
                        fusedNames));
    }

    /** Hosts that hold pages, short links or chats of many people. */
    private static List<String> platforms(RulesProperties rulesProperties) {
        return Stream.of(
                        rulesProperties.freeHosting().domains().stream(),
                        rulesProperties.freeHosting().pathHosts().stream(),
                        rulesProperties.reportedHost().sharedHosts().stream(),
                        rulesProperties.knownUrlShorteners().domains().stream(),
                        rulesProperties.chatOrForm().addresses().stream()
                                .map(address -> address.replaceFirst("^\\.", "").replaceFirst("/.*", "")))
                .flatMap(hosts -> hosts)
                .toList();
    }

    /** A sign-in subdomain is ordinary on a brand's own domain too, e.g. {@code smartbanking.bidv.com.vn}. */
    private static List<String> trustedSignInDomains(RulesProperties rulesProperties, BrandRegistry brandRegistry) {
        return Stream.concat(
                        rulesProperties.suspiciousKeywords().trustedDomains().stream(),
                        brandRegistry.brands().stream().flatMap(brand -> brand.officialDomains().stream()))
                .toList();
    }

    @Bean
    UrlAnalyzer urlAnalyzer(UrlNormalizer urlNormalizer, List<AnalysisRule> analysisRules, RiskScorer riskScorer) {
        return new DefaultUrlAnalyzer(urlNormalizer, analysisRules, riskScorer);
    }
}
