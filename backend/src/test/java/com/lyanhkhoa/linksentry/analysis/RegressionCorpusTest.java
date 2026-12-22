package com.lyanhkhoa.linksentry.analysis;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisResult;
import com.lyanhkhoa.linksentry.analysis.domain.InvalidUrlException;
import com.lyanhkhoa.linksentry.analysis.domain.RiskLevel;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.UrlAnalyzer;
import com.lyanhkhoa.linksentry.analysis.normalization.IdnaProcessor;
import com.lyanhkhoa.linksentry.analysis.normalization.UrlNormalizer;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/**
 * A compact end-to-end corpus wired exactly like production via {@link
 * AnalyzerFixture}.
 *
 * <p>Each case asserts the full, deterministic outcome (exact rule ids in order,
 * score, risk level) rather than a single field, so a regression in one rule's
 * points or in the ordering comparator shows up here even if that rule's own unit
 * test still passes in isolation. Several cases also assert that a submitted
 * secret never survives into the result, which is the property the whole product
 * depends on.
 *
 * <p>{@link BrandRegressionCorpusTest} covers the curated brand registry
 * exhaustively (every brand, every signal, every false-positive guard); this class
 * keeps only a representative slice of brand cases alongside the non-brand rules.
 */
class RegressionCorpusTest {

    private static final IdnaProcessor IDNA_PROCESSOR = new IdnaProcessor();

    private final UrlAnalyzer analyzer = AnalyzerFixture.productionAnalyzer();

    @Test
    @DisplayName("a clean HTTPS hostname produces no findings and scores LOW")
    void cleanHttpsHostname() {
        AnalysisResult result = analyzer.analyze("https://example.com/");

        assertRuleIds(result);
        assertThat(result.score()).isZero();
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.LOW);
    }

    @Test
    @DisplayName("plain HTTP fires only MISSING_HTTPS and scores LOW")
    void plainHttp() {
        AnalysisResult result = analyzer.analyze("http://example.com/");

        assertRuleIds(result, "MISSING_HTTPS");
        assertThat(result.score()).isEqualTo(5);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.LOW);
    }

    @Test
    @DisplayName("a public IPv4 literal host fires IP_LITERAL_HOST ahead of MISSING_HTTPS and scores MODERATE")
    void publicIpv4Literal() {
        AnalysisResult result = analyzer.analyze("http://8.8.8.8/");

        assertRuleIds(result, "IP_LITERAL_HOST", "MISSING_HTTPS");
        assertThat(result.score()).isEqualTo(20);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
    }

    @Test
    @DisplayName("a public IPv6 literal host fires IP_LITERAL_HOST ahead of MISSING_HTTPS and scores MODERATE")
    void publicIpv6Literal() {
        AnalysisResult result = analyzer.analyze("http://[2606:4700:4700::1111]/");

        assertRuleIds(result, "IP_LITERAL_HOST", "MISSING_HTTPS");
        assertThat(result.score()).isEqualTo(20);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
    }

    @Test
    @DisplayName("a private literal produces only SPECIAL_USE_OR_PRIVATE_HOST and keeps query and fragment redacted")
    void privateLiteralIsMutuallyExclusiveAndRedacted() {
        AnalysisResult result = analyzer.analyze("http://10.0.0.1/path?token=IP_SCOPE_SECRET#fragment");

        assertRuleIds(result, "SPECIAL_USE_OR_PRIVATE_HOST", "MISSING_HTTPS");
        assertThat(result.score()).isEqualTo(20);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
        assertThat(result.normalizedUrl().redactedDisplayValue()).isEqualTo("http://10.0.0.1/path");
        assertThat(result.findings())
                .filteredOn(finding -> finding.evidence() != null)
                .allSatisfy(finding -> assertThat(finding.evidence()).doesNotContain("IP_SCOPE_SECRET", "fragment"));
    }

    @Test
    @DisplayName("an IPv6 special-use literal is mutually exclusive and keeps query and fragment redacted")
    void ipv6SpecialUseLiteralIsMutuallyExclusiveAndRedacted() {
        AnalysisResult result = analyzer.analyze("https://[fd00::1]/path?token=IPV6_SCOPE_SECRET#fragment");

        assertRuleIds(result, "SPECIAL_USE_OR_PRIVATE_HOST");
        assertThat(result.score()).isEqualTo(15);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
        assertThat(result.normalizedUrl().redactedDisplayValue()).isEqualTo("https://[fd00::1]/path");
        assertThat(result.findings())
                .filteredOn(finding -> finding.evidence() != null)
                .allSatisfy(finding -> assertThat(finding.evidence()).doesNotContain("IPV6_SCOPE_SECRET", "fragment"));
    }

    @Test
    @DisplayName("a documentation literal produces only SPECIAL_USE_OR_PRIVATE_HOST")
    void documentationLiteralIsMutuallyExclusive() {
        AnalysisResult result = analyzer.analyze("https://203.0.113.5/");

        assertRuleIds(result, "SPECIAL_USE_OR_PRIVATE_HOST");
        assertThat(result.score()).isEqualTo(15);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
    }

    @Test
    @DisplayName("a multi-label public suffix (bbc.co.uk) is not mistaken for a deep subdomain chain")
    void multiLabelPublicSuffix() {
        AnalysisResult result = analyzer.analyze("https://bbc.co.uk/news");

        assertThat(result.normalizedUrl().registrableDomain()).isEqualTo("bbc.co.uk");
        assertThat(result.normalizedUrl().subdomains()).isEmpty();
        assertRuleIds(result);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.LOW);
    }

    @Test
    @DisplayName("a private suffix (example.github.io) is treated as its own registrable domain")
    void privateSuffix() {
        AnalysisResult result = analyzer.analyze("https://example.github.io/");

        assertThat(result.normalizedUrl().registrableDomain()).isEqualTo("example.github.io");
        assertThat(result.normalizedUrl().subdomains()).isEmpty();
        assertRuleIds(result, "FREE_HOSTING_PAGE");
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.LOW);
    }

    @Test
    @DisplayName("a deceptive subdomain chain fires BRAND_DOMAIN_MISMATCH, EXCESSIVE_SUBDOMAINS, "
            + "IMPERSONATION_WITH_LURE, SUSPICIOUS_KEYWORDS, then MISSING_HTTPS")
    void deceptiveSubdomains() {
        AnalysisResult result = analyzer.analyze("http://login.vietcombank.com.vn.evil-domain.net/account");

        assertThat(result.normalizedUrl().registrableDomain()).isEqualTo("evil-domain.net");
        assertRuleIds(
                result, "BRAND_DOMAIN_MISMATCH", "EXCESSIVE_SUBDOMAINS", "IMPERSONATION_WITH_LURE",
                "SUSPICIOUS_KEYWORDS", "MISSING_HTTPS");
        assertThat(result.score()).isEqualTo(95);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.CRITICAL);
        assertThat(result.findings().get(0).evidence()).contains("Vietcombank").contains("vietcombank.com.vn");
    }

    @Test
    @DisplayName("a known brand's own official domain fires no findings and scores LOW")
    void officialBrandDomain() {
        AnalysisResult result = analyzer.analyze("https://vietcombank.com.vn/");

        assertRuleIds(result);
        assertThat(result.score()).isZero();
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.LOW);
    }

    @Test
    @DisplayName("a known brand's subdomain fires no findings and scores LOW")
    void officialBrandSubdomain() {
        AnalysisResult result = analyzer.analyze("https://mobile.vietcombank.com.vn/");

        assertRuleIds(result);
        assertThat(result.score()).isZero();
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.LOW);
    }

    @Test
    @DisplayName("a brand token on an unrelated domain fires only BRAND_DOMAIN_MISMATCH and scores MODERATE")
    void brandTokenOnUnrelatedDomain() {
        AnalysisResult result = analyzer.analyze("https://vietcombank.evil-domain.net/");

        assertRuleIds(result, "BRAND_DOMAIN_MISMATCH");
        assertThat(result.score()).isEqualTo(30);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
        assertThat(result.findings().get(0).evidence()).contains("Vietcombank").contains("vietcombank.com.vn");
    }

    @Test
    @DisplayName("multiple configured brand tokens in one hostname deterministically pick the first configured "
            + "brand and fire exactly one finding")
    void multipleConfiguredBrandTokens() {
        AnalysisResult result = analyzer.analyze("https://vietcombank-techcombank.evil-domain.net/");

        assertRuleIds(result, "BRAND_DOMAIN_MISMATCH");
        assertThat(result.score()).isEqualTo(30);
        assertThat(result.findings().get(0).evidence()).contains("Vietcombank").doesNotContain("Techcombank");
    }

    @Test
    @DisplayName("a one-character typo of a brand token fires only BRAND_LOOKALIKE_HOSTNAME and scores MODERATE")
    void oneCharacterBrandTypo() {
        AnalysisResult result = analyzer.analyze("https://v1etcombank.evil-domain.net/");

        assertRuleIds(result, "BRAND_LOOKALIKE_HOSTNAME");
        assertThat(result.score()).isEqualTo(20);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
        assertThat(result.findings().get(0).evidence())
                .contains("Vietcombank")
                .contains("vietcombank.com.vn")
                .contains("one-character typo");
    }

    @Test
    @DisplayName("an exact brand token on an unrelated domain fires only the exact mismatch rule, never the "
            + "lookalike rule too")
    void exactBrandTokenNeverAlsoFiresLookalike() {
        AnalysisResult result = analyzer.analyze("https://vietcombank.evil-domain.net/");

        assertRuleIds(result, "BRAND_DOMAIN_MISMATCH");
    }

    @Test
    @DisplayName("a Cyrillic confusable lookalike of a brand token fires BRAND_LOOKALIKE_HOSTNAME, plus "
            + "PUNYCODE_HOST for the same encoded label")
    void confusableCharacterBrandLookalike() {
        String confusableLabel = "vietc" + 'о' + "mbank"; // Cyrillic о in place of 'o'
        AnalysisResult result = analyzer.analyze(
                "https://" + IDNA_PROCESSOR.toAscii(confusableLabel) + ".net/");

        assertRuleIds(result, "BRAND_LOOKALIKE_HOSTNAME", "PUNYCODE_HOST");
        assertThat(result.findings().get(0).evidence()).contains("Vietcombank").contains("accented or foreign letter");
        assertThat(result.score()).isEqualTo(45);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.HIGH);
    }

    @Test
    @DisplayName("a name written wholly in Cyrillic letters that look like Apple's is a brand lookalike")
    void wholeNameInAnotherAlphabet() {
        AnalysisResult result = analyzer.analyze("https://xn--80ak6aa92e.com/");

        assertRuleIds(result, "BRAND_LOOKALIKE_HOSTNAME", "PUNYCODE_HOST");
        assertThat(result.findings().get(0).evidence()).contains("Apple");
    }

    @Test
    @DisplayName("an unrelated internationalized hostname fires no brand rule")
    void unrelatedIdnHostnameFiresNoBrandRule() {
        AnalysisResult result = analyzer.analyze(
                "https://" + IDNA_PROCESSOR.toAscii("münchen") + ".example/");

        assertThat(result.findings()).extracting(RuleFinding::ruleId)
                .doesNotContain("BRAND_DOMAIN_MISMATCH", "BRAND_LOOKALIKE_HOSTNAME");
    }

    @Test
    @DisplayName("a distant spelling, generic word, and unrelated host never fire a brand rule")
    void distantSpellingAndUnrelatedHostFireNoBrandRule() {
        assertThat(analyzer.analyze("https://vcombk.net/").findings())
                .extracting(RuleFinding::ruleId)
                .doesNotContain("BRAND_DOMAIN_MISMATCH", "BRAND_LOOKALIKE_HOSTNAME");
        assertThat(analyzer.analyze("https://example.com/").findings())
                .extracting(RuleFinding::ruleId)
                .doesNotContain("BRAND_DOMAIN_MISMATCH", "BRAND_LOOKALIKE_HOSTNAME");
    }

    @Test
    @DisplayName("innocent text containing a brand-like substring only in the path never fires a brand rule")
    void brandLikeSubstringInPathFiresNoBrandRule() {
        AnalysisResult result = analyzer.analyze("https://example.com/vietcombank-reviews");

        assertThat(result.findings()).extracting(RuleFinding::ruleId)
                .doesNotContain("BRAND_DOMAIN_MISMATCH", "BRAND_LOOKALIKE_HOSTNAME");
    }

    @Test
    @DisplayName("a brand lookalike finding never leaks a query secret carried by the same URL")
    void brandLookalikeDoesNotLeakQuerySecret() {
        AnalysisResult result = analyzer.analyze("https://v1etcombank.evil-domain.net/account?token=SECRET123");

        assertThat(result.findings()).extracting(RuleFinding::ruleId).contains("BRAND_LOOKALIKE_HOSTNAME");
        assertNoFindingLeaksSecret(result, "SECRET123");
        assertThat(result.normalizedUrl().redactedDisplayValue()).doesNotContain("SECRET123");
    }

    @Test
    @DisplayName("a punycode host fires only PUNYCODE_HOST and scores MODERATE")
    void punycodeHost() {
        AnalysisResult result = analyzer.analyze("https://xn--mnchen-3ya.de/");

        assertRuleIds(result, "PUNYCODE_HOST");
        assertThat(result.score()).isEqualTo(15);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
    }

    @Test
    @DisplayName("a known URL shortener fires only KNOWN_URL_SHORTENER and scores MODERATE")
    void knownUrlShortener() {
        AnalysisResult result = analyzer.analyze("https://bit.ly/abc123");

        assertRuleIds(result, "KNOWN_URL_SHORTENER");
        assertThat(result.score()).isEqualTo(10);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
    }

    @Test
    @DisplayName("a percent-encoded path fires only ENCODED_CHARACTERS, and a query secret never survives")
    void percentEncodedPathWithQuerySecret() {
        AnalysisResult result = analyzer.analyze("https://example.com/reset%20password?token=SECRET123");

        assertRuleIds(result, "ENCODED_CHARACTERS");
        assertThat(result.score()).isEqualTo(10);
        assertThat(result.riskLevel()).isEqualTo(RiskLevel.MODERATE);
        assertNoFindingLeaksSecret(result, "SECRET123");
        assertThat(result.normalizedUrl().redactedDisplayValue()).doesNotContain("SECRET123");
    }

    @Test
    @DisplayName("credentials and query values never survive into the redacted display value")
    void credentialAndQueryRedaction() {
        AnalysisResult result = analyzer.analyze("https://example.com/reset-password?token=SECRET123&pwd=hunter2");

        assertThat(result.normalizedUrl().redactedDisplayValue())
                .isEqualTo("https://example.com/reset-password")
                .doesNotContain("SECRET123")
                .doesNotContain("hunter2");
        assertNoFindingLeaksSecret(result, "SECRET123");
        assertNoFindingLeaksSecret(result, "hunter2");
    }

    @Test
    @DisplayName("a brand mismatch finding never leaks a query secret carried by the same URL")
    void brandMismatchDoesNotLeakQuerySecret() {
        AnalysisResult result =
                analyzer.analyze("http://login.vietcombank.com.vn.evil-domain.net/account?token=SECRET123");

        assertThat(result.findings()).extracting(RuleFinding::ruleId).contains("BRAND_DOMAIN_MISMATCH");
        assertNoFindingLeaksSecret(result, "SECRET123");
        assertThat(result.normalizedUrl().redactedDisplayValue()).doesNotContain("SECRET123");
    }

    @Test
    @DisplayName("malformed input is rejected before any rule runs")
    void malformedInput() {
        assertThatExceptionOfType(InvalidUrlException.class).isThrownBy(() -> analyzer.analyze("not a url"));
    }

    @Test
    @DisplayName("an unsupported scheme is rejected before any rule runs")
    void unsupportedScheme() {
        assertThatExceptionOfType(InvalidUrlException.class)
                .isThrownBy(() -> analyzer.analyze("ftp://example.com/file"));
    }

    @Test
    @DisplayName("input over the normalizer's hard length cap is rejected before EXCESSIVE_URL_LENGTH ever runs")
    void overlongInput() {
        String overlong = "https://example.com/" + "a".repeat(UrlNormalizer.MAX_URL_LENGTH);

        assertThatExceptionOfType(InvalidUrlException.class).isThrownBy(() -> analyzer.analyze(overlong));
    }

    private static void assertRuleIds(AnalysisResult result, String... expectedRuleIdsInOrder) {
        assertThat(result.findings()).extracting(RuleFinding::ruleId).containsExactly(expectedRuleIdsInOrder);
    }

    private static void assertNoFindingLeaksSecret(AnalysisResult result, String secret) {
        for (RuleFinding finding : result.findings()) {
            assertThat(finding.title()).doesNotContain(secret);
            assertThat(finding.explanation()).doesNotContain(secret);
            if (finding.evidence() != null) {
                assertThat(finding.evidence()).doesNotContain(secret);
            }
        }
    }
}
