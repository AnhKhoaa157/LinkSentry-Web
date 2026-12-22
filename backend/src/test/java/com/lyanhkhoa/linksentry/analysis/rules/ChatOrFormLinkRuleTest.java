package com.lyanhkhoa.linksentry.analysis.rules;

import static org.assertj.core.api.Assertions.assertThat;

import com.lyanhkhoa.linksentry.analysis.normalization.DefaultUrlNormalizer;
import java.util.List;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class ChatOrFormLinkRuleTest {

    private final ChatOrFormLinkRule rule =
            new ChatOrFormLinkRule(List.of("t.me", ".t.me", "docs.google.com/forms", ".typeform.com"));

    @ParameterizedTest
    @ValueSource(
            strings = {
                "https://t.me/some_group",
                "https://T.ME/+AbCdEf",
                "https://someone.t.me/",
                "https://docs.google.com/forms/d/e/abc/viewform",
                "https://someone.typeform.com/to/abc"
            })
    void reportsWhatAnyoneCanCreate(String url) {
        assertThat(rule.analyze(new DefaultUrlNormalizer().normalize(url))).hasValueSatisfying(finding -> {
            assertThat(finding.points()).isLessThan(10);
            assertThat(finding.evidence()).isNull();
        });
    }

    @ParameterizedTest
    @ValueSource(
            strings = {
                "https://t.me/",
                "https://not-t.me/group",
                "https://t.me.example.com/group",
                "https://docs.google.com/document/d/abc",
                "https://docs.google.com/formsabc/d",
                "https://www.typeform.com/pricing",
                "https://typeform.com/pricing"
            })
    void leavesEverythingElseAlone(String url) {
        assertThat(rule.analyze(new DefaultUrlNormalizer().normalize(url))).isEmpty();
    }
}
