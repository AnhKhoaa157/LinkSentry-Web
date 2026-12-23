package com.lyanhkhoa.linksentry.analysis.rules;

import static org.assertj.core.api.Assertions.assertThat;

import com.lyanhkhoa.linksentry.analysis.normalization.DefaultUrlNormalizer;
import java.util.List;
import java.util.Set;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class ReportedHostRuleTest {

    private static final Set<String> LIST = Set.of(
            "bad.example.com", "scam.net", "www.lure.org", "page.weebly.com", "weebly.com", "sites.google.com",
            "help.vietcombank.com.vn", "office.gov.vn");

    private final ReportedHostRule rule = new ReportedHostRule(
            LIST::contains, List.of("vietcombank.com.vn", "gov.vn"), List.of("weebly.com", "sites.google.com"));

    @ParameterizedTest
    @ValueSource(
            strings = {
                "https://bad.example.com/login",
                "https://BAD.example.com/",
                "http://scam.net:8080/a?b=c",
                "https://www.scam.net/",
                "https://pay.scam.net/",
                "https://lure.org/",
                "https://page.weebly.com/"
            })
    void reportsWhatTheListNames(String url) {
        assertThat(rule.analyze(new DefaultUrlNormalizer().normalize(url))).hasValueSatisfying(finding -> {
            assertThat(finding.ruleId()).isEqualTo("REPORTED_HOST");
            assertThat(finding.points()).isEqualTo(40);
            assertThat(finding.evidence()).isNull();
        });
    }

    @ParameterizedTest
    @ValueSource(
            strings = {
                "https://example.com/",
                "https://other.example.com/",
                "https://notscam.net/",
                "https://example.com/?next=https://scam.net/",
                "https://other.weebly.com/",
                "https://www.weebly.com/",
                "https://sites.google.com/view/someone",
                "https://help.vietcombank.com.vn/",
                "https://office.gov.vn/",
                "https://192.0.2.7/"
            })
    void leavesOtherSitesPlatformsAndKnownOrganisationsAlone(String url) {
        assertThat(rule.analyze(new DefaultUrlNormalizer().normalize(url))).isEmpty();
    }
}
