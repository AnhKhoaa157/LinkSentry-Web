package com.lyanhkhoa.linksentry.analysis;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.UrlAnalyzer;
import com.lyanhkhoa.linksentry.analysis.rules.BrandRegistry;
import com.lyanhkhoa.linksentry.common.config.RuleEngineEvaluation;
import com.lyanhkhoa.linksentry.common.config.RuleEngineEvaluation.ProductionEngine;
import java.util.List;

/**
 * The analyzer that every end-to-end corpus test runs on, such as {@link RegressionCorpusTest} and
 * {@link BrandRegressionCorpusTest}.
 *
 * <p>It is built from the real {@code application.yml}, so a word, a brand or a threshold that changes
 * there is what these tests see, with nothing to copy. Of the hosts reported by others it knows only
 * {@code reported.example}.
 */
final class AnalyzerFixture {

    private static final ProductionEngine ENGINE = RuleEngineEvaluation.productionEngine();

    private AnalyzerFixture() {
    }

    static UrlAnalyzer productionAnalyzer() {
        return ENGINE.analyzer();
    }

    /** The rules in the order in which {@code AnalysisConfig.analysisRules} lists them. */
    static List<AnalysisRule> productionRules() {
        return ENGINE.rules();
    }

    /** All curated brands, in the order of {@code application.yml}. */
    static BrandRegistry productionBrandRegistry() {
        return ENGINE.brandRegistry();
    }
}
