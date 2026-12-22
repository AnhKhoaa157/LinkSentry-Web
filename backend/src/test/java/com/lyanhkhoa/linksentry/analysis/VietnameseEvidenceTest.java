package com.lyanhkhoa.linksentry.analysis;

import static org.assertj.core.api.Assertions.assertThat;

import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.UrlAnalyzer;
import com.lyanhkhoa.linksentry.common.api.ResponseLocale;
import com.lyanhkhoa.linksentry.scan.application.FindingCopyLocalizer;
import java.util.List;
import java.util.Objects;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

/** Keeps the wording of the rules and its translation in step. */
class VietnameseEvidenceTest {

    @Test
    @DisplayName("no evidence the rules can give stays in English")
    void allEvidenceIsTranslated() {
        UrlAnalyzer analyzer = AnalyzerFixture.productionAnalyzer();
        List<String> links = List.of(
                "https://vietcombank.example.com",
                "https://vietcombank.example.com/app.apk",
                "https://vietconbank.com",
                "https://v-i-e-t-c-o-m-b-a-n-k.com",
                "https://v1etcombank.com",
                "https://vietcombạnk.com",
                "http://8.8.8.8",
                "http://10.0.0.1",
                "http://127.0.0.1",
                "http://169.254.1.1",
                "http://[fd00::1]",
                "http://192.0.2.1",
                "http://240.0.0.1");
        for (String link : links) {
            List<String> evidence = analyzer.analyze(link).findings().stream()
                    .map(RuleFinding::evidence)
                    .filter(Objects::nonNull)
                    .toList();
            assertThat(evidence).as(link).isNotEmpty();
            assertThat(evidence).as(link).allSatisfy(text -> assertThat(
                            FindingCopyLocalizer.localizeEvidence(text, ResponseLocale.VIETNAMESE))
                    .doesNotContain("official domain", "signal", "Host scope", "name", "character", "letter", "download"));
        }
    }
}
