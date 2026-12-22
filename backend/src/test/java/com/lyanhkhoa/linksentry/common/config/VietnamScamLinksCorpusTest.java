package com.lyanhkhoa.linksentry.common.config;

import static org.assertj.core.api.Assertions.assertThat;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisResult;
import com.lyanhkhoa.linksentry.analysis.domain.RiskLevel;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.UrlAnalyzer;
import java.util.Arrays;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvFileSource;
import org.junit.jupiter.params.provider.ValueSource;

/**
 * Scam-shaped links seen in Vietnam, next to legitimate links that resemble them.
 * Runs on the engine built from {@code application.yml}, so a brand, phrase, or
 * trusted domain missing from the real configuration fails here.
 */
class VietnamScamLinksCorpusTest {

    private static final List<String> WEAK_ALONE = List.of("OFTEN_ABUSED_TLD", "FREE_HOSTING_PAGE", "CHAT_OR_FORM_LINK");

    private final UrlAnalyzer analyzer = RuleEngineEvaluation.productionEngine().analyzer();

    @ParameterizedTest(name = "[{index}] {0}")
    @CsvFileSource(resources = "/vietnam-scam-links-corpus.csv", numLinesToSkip = 1, delimiterString = "|")
    @DisplayName("fires exactly the expected rules")
    void firesExpectedRules(String id, String url, String expectedRuleIds) {
        List<String> expected =
                expectedRuleIds == null ? List.of() : Arrays.asList(expectedRuleIds.split(";"));

        AnalysisResult result = analyzer.analyze(url);

        assertThat(result.findings())
                .as(id)
                .extracting(RuleFinding::ruleId)
                .containsExactlyInAnyOrderElementsOf(expected);
        boolean onlyWeak = expected.isEmpty() || WEAK_ALONE.contains(expectedRuleIds);
        assertThat(result.riskLevel() == RiskLevel.LOW).as(id + " stays low").isEqualTo(onlyWeak);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "https://vietcombank-xacthuc.top/",
        "https://vcb-digibank.vip/login",
        "https://tpb-login.xyz/",
        "https://csgt-phatnguoi.top/",
        "https://sites.google.com/view/vietcombank-login",
        "https://vietcombank.pages.dev/login",
        "https://shopee-a8f3k2j9x7q1.com/login"
    })
    @DisplayName("an imitated brand, a sensitive request, and a throwaway address together are CRITICAL")
    void throwawayImpersonationIsCritical(String url) {
        assertThat(analyzer.analyze(url).riskLevel()).isEqualTo(RiskLevel.CRITICAL);
    }

    @ParameterizedTest
    @ValueSource(strings = {
        "https://evn-tiendien.shop/thanh-toan",
        "https://techcornbank.com/login",
        "https://vcb-rewards.com/",
        "https://www.google.com/url?q=https%3A%2F%2Fvietcombank-xacthuc.top%2Fdang-nhap"
    })
    @DisplayName("the same combination elsewhere, or inside a familiar link, is HIGH")
    void otherImpersonationIsHigh(String url) {
        assertThat(analyzer.analyze(url).riskLevel()).isEqualTo(RiskLevel.HIGH);
    }
}
