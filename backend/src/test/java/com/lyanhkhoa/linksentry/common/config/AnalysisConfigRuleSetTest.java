package com.lyanhkhoa.linksentry.common.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.normalization.DefaultUrlNormalizer;
import com.lyanhkhoa.linksentry.analysis.rules.Brand;
import com.lyanhkhoa.linksentry.analysis.rules.BrandRegistry;
import com.lyanhkhoa.linksentry.reported.ReportedHosts;
import com.lyanhkhoa.linksentry.reported.ReportedHostsProperties;
import java.net.URI;
import java.util.List;
import org.junit.jupiter.api.Test;

class AnalysisConfigRuleSetTest {

    @Test
    void productionWiringContainsTheDocumentedRulesInStableOrder() {
        RulesProperties properties = new RulesProperties(
                new RulesProperties.ExcessiveUrlLength(100),
                new RulesProperties.ExcessiveSubdomains(3),
                new RulesProperties.SuspiciousKeywords(
                        List.of("login"), List.of("nap-the"), List.of("gov.vn"), List.of("appeal"), List.of("review"),
                        List.of("binh-chon"), List.of("verify"), List.of("support", "account")),
                new RulesProperties.KnownUrlShorteners(List.of("bit.ly")),
                new RulesProperties.FakeGovernmentDomain(List.of("vneid")),
                new RulesProperties.OftenAbusedTld(List.of("top")),
                new RulesProperties.FreeHosting(List.of("pages.dev"), List.of("sites.google.com")),
                new RulesProperties.ChatOrForm(List.of("t.me")),
                new RulesProperties.ReportedHost(List.of("gravatar.com"), List.of("pastebin.com")),
                new RulesProperties.ImpersonationLures(List.of("login"), List.of("lucky")));
        BrandRegistry brandRegistry = new BrandRegistry(List.of(
                new Brand("example", "Example", List.of("example"), List.of("example.com"))));

        List<AnalysisRule> rules = new AnalysisConfig().analysisRules(properties, brandRegistry, new DefaultUrlNormalizer(),
                new ReportedHosts(new ReportedHostsProperties(false, URI.create("https://list.example/"), 1)));

        assertThat(rules)
                .extracting(AnalysisRule::id)
                .containsExactly(
                        "MISSING_HTTPS",
                        "IP_LITERAL_HOST",
                        "SPECIAL_USE_OR_PRIVATE_HOST",
                        "EXCESSIVE_URL_LENGTH",
                        "EXCESSIVE_SUBDOMAINS",
                        "SUSPICIOUS_KEYWORDS",
                        "BRAND_DOMAIN_MISMATCH",
                        "BRAND_LOOKALIKE_HOSTNAME",
                        "BRAND_IMPERSONATION_APK",
                        "PUNYCODE_HOST",
                        "ENCODED_CHARACTERS",
                        "KNOWN_URL_SHORTENER",
                        "FAKE_GOVERNMENT_DOMAIN",
                        "FAKE_VN_DOMAIN_ENDING",
                        "OFTEN_ABUSED_TLD",
                        "FREE_HOSTING_PAGE",
                        "BRAND_ON_FREE_HOSTING",
                        "CHAT_OR_FORM_LINK",
                        "RANDOM_LOOKING_DOMAIN",
                        "REPORTED_HOST",
                        "SUSPICIOUS_REDIRECT_TARGET",
                        "IMPERSONATION_WITH_LURE");
    }
}
