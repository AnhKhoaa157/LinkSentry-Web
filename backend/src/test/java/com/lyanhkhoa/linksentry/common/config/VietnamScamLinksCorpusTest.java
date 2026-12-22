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

/**
 * Scam-shaped links seen in Vietnam, next to legitimate links that resemble them.
 * Runs on the engine built from {@code application.yml}, so a brand, phrase, or
 * trusted domain missing from the real configuration fails here.
 */
class VietnamScamLinksCorpusTest {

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
        boolean onlyWeak = expected.isEmpty() || expected.equals(List.of("OFTEN_ABUSED_TLD"));
        assertThat(result.riskLevel() == RiskLevel.LOW).as(id + " stays low").isEqualTo(onlyWeak);
    }
}
