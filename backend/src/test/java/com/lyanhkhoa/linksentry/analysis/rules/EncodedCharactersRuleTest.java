package com.lyanhkhoa.linksentry.analysis.rules;

import static org.assertj.core.api.Assertions.assertThat;

import com.lyanhkhoa.linksentry.analysis.domain.DomainFeatures;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class EncodedCharactersRuleTest {

    private final EncodedCharactersRule rule = new EncodedCharactersRule();

    @Test
    @DisplayName("a percent-encoded sequence in the path produces a finding")
    void encodedPathProducesFinding() {
        NormalizedUrl url = urlWithPath("/account%20details");

        assertThat(rule.analyze(url)).isPresent();
        assertThat(rule.analyze(url).get().ruleId()).isEqualTo(EncodedCharactersRule.RULE_ID);
    }

    @Test
    @DisplayName("a plain path produces no finding")
    void plainPathProducesNoFinding() {
        NormalizedUrl url = urlWithPath("/account/details");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("a bare percent sign without two hex digits is not treated as encoding")
    void barePercentSignIsNotEncoding() {
        NormalizedUrl url = urlWithPath("/100%-off");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("the finding never quotes the path or query text")
    void findingDoesNotLeakPathOrQuery() {
        NormalizedUrl url = urlWithPath("/reset%2Dpassword");

        String explanation = rule.analyze(url).orElseThrow().explanation();
        assertThat(explanation).doesNotContain("/reset%2Dpassword");
        assertThat(explanation).doesNotContain("token=secret");
    }

    @ParameterizedTest
    @CsvSource({
        "/wiki/H%C3%A0_N%E1%BB%99i, false", // Vietnamese letters
        "/a%CC%81, false", // combining accent
        "/H%C3%A0%2Fx, true", // encoded ASCII next to a letter
        "/a%C3, true", // invalid UTF-8
        "/a%E2%80%AEgpj, true", // right-to-left override
    })
    @DisplayName("only letters outside ASCII are exempt")
    void onlyNonAsciiLettersAreExempt(String path, boolean fires) {
        assertThat(rule.analyze(urlWithPath(path)).isPresent()).isEqualTo(fires);
    }

    private static NormalizedUrl urlWithPath(String path) {
        String raw = "https://example.com" + path;
        return new NormalizedUrl(
                raw, raw, "https", "example.com", "example.com", DomainFeatures.fromAsciiHost("example.com"),
                "example.com", List.of(), null, path, false, false, false);
    }
}
