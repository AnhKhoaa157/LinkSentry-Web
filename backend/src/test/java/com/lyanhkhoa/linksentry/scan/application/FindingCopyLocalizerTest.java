package com.lyanhkhoa.linksentry.scan.application;

import static org.assertj.core.api.Assertions.assertThat;

import com.lyanhkhoa.linksentry.common.api.ResponseLocale;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class FindingCopyLocalizerTest {

    private static final String ENGLISH_TITLE = "Canonical English title";
    private static final String ENGLISH_EXPLANATION = "Canonical English explanation.";

    @Test
    @DisplayName("English keeps the canonical finding copy unchanged")
    void englishKeepsCanonicalCopy() {
        assertThat(FindingCopyLocalizer.localize(
                        "MISSING_HTTPS", ENGLISH_TITLE, ENGLISH_EXPLANATION, ResponseLocale.ENGLISH))
                .isEqualTo(new FindingCopyLocalizer.FindingCopy(ENGLISH_TITLE, ENGLISH_EXPLANATION));
    }

    @Test
    @DisplayName("all current rule IDs have Vietnamese server-owned copy")
    void allCurrentRulesHaveVietnameseCopy() {
        for (String ruleId : FindingCopyLocalizer.knownRuleIds()) {
            FindingCopyLocalizer.FindingCopy copy = FindingCopyLocalizer.localize(
                    ruleId, ENGLISH_TITLE, ENGLISH_EXPLANATION, ResponseLocale.VIETNAMESE);
            assertThat(copy.title()).as(ruleId + " title").isNotEqualTo(ENGLISH_TITLE);
            assertThat(copy.explanation()).as(ruleId + " explanation").isNotEqualTo(ENGLISH_EXPLANATION);
        }
    }

    @Test
    @DisplayName("unknown rule IDs fail closed to canonical English")
    void unknownRuleFallsBackToEnglish() {
        assertThat(FindingCopyLocalizer.localize(
                        "FUTURE_RULE", ENGLISH_TITLE, ENGLISH_EXPLANATION, ResponseLocale.VIETNAMESE))
                .isEqualTo(new FindingCopyLocalizer.FindingCopy(ENGLISH_TITLE, ENGLISH_EXPLANATION));
    }

    @Test
    @DisplayName("aggregate titles come only from the backend-owned rule catalog")
    void aggregateTitlesAreBackendOwned() {
        assertThat(FindingCopyLocalizer.localizedTitle("MISSING_HTTPS", ResponseLocale.ENGLISH))
                .contains("Connection is not encrypted");
        assertThat(FindingCopyLocalizer.localizedTitle("MISSING_HTTPS", ResponseLocale.VIETNAMESE))
                .contains("Kết nối không được mã hóa");
        assertThat(FindingCopyLocalizer.localizedTitle("FUTURE_RULE", ResponseLocale.ENGLISH)).isEmpty();
    }

    @Test
    @DisplayName("Vietnamese evidence names the official domains of the brand")
    void vietnameseEvidenceNamesOfficialDomains() {
        assertThat(vietnamese("MoMo official domain(s): momo.vn, mservice.com.vn"))
                .isEqualTo("Tên miền chính thức của MoMo: momo.vn, mservice.com.vn");
        assertThat(vietnamese("MoMo official domain(s): momo.vn; signal: mistyped name"))
                .isEqualTo("Tên miền chính thức của MoMo: momo.vn. Dấu hiệu: tên bị viết sai");
        assertThat(FindingCopyLocalizer.localizeEvidence("Host scope: loopback address", ResponseLocale.ENGLISH))
                .isEqualTo("Host scope: loopback address");
        assertThat(vietnamese("Evidence of a future rule")).isEqualTo("Evidence of a future rule");
        assertThat(vietnamese(null)).isNull();
    }

    private static String vietnamese(String evidence) {
        return FindingCopyLocalizer.localizeEvidence(evidence, ResponseLocale.VIETNAMESE);
    }
}
