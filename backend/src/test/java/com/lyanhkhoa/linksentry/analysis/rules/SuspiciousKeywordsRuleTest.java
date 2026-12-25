package com.lyanhkhoa.linksentry.analysis.rules;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import com.lyanhkhoa.linksentry.analysis.domain.DomainFeatures;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class SuspiciousKeywordsRuleTest {

    private static final RequestWords NO_REQUESTS = new RequestWords(List.of(), List.of());

    private final SuspiciousKeywordsRule rule = new SuspiciousKeywordsRule(
            List.of("login", "verify"), List.of("nap-the"), List.of("trusted.vn"));

    @Test
    @DisplayName("a suspicious word in a subdomain label produces a finding")
    void suspiciousSubdomainProducesFinding() {
        NormalizedUrl url = urlWithSubdomainsAndPath(List.of("login"), "/");

        assertThat(rule.analyze(url)).isPresent();
        assertThat(rule.analyze(url).get().ruleId()).isEqualTo(SuspiciousKeywordsRule.RULE_ID);
    }

    @Test
    @DisplayName("matching is case-insensitive")
    void matchingIsCaseInsensitive() {
        NormalizedUrl url = urlWithSubdomainsAndPath(List.of("VeRiFy"), "/");

        assertThat(rule.analyze(url)).isPresent();
    }

    @Test
    @DisplayName("the same word appearing only in the path produces no finding")
    void wordInPathOnlyProducesNoFinding() {
        NormalizedUrl url = urlWithSubdomainsAndPath(List.of(), "/login");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("no matching subdomains produces no finding")
    void noMatchProducesNoFinding() {
        NormalizedUrl url = urlWithSubdomainsAndPath(List.of("www"), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("rejects an empty keyword list")
    void rejectsEmptyKeywordList() {
        assertThatIllegalArgumentException().isThrownBy(() -> new SuspiciousKeywordsRule(List.of(), List.of(), List.of()));
    }

    @Test
    @DisplayName("on a free host the page name is read, for whole words only")
    void readsThePageNameOnAFreeHost() {
        SuspiciousKeywordsRule rule = new SuspiciousKeywordsRule(
                List.of("login"), List.of(), List.of(), List.of("example.com"), List.of("appeal"), List.of(), List.of(),
                NO_REQUESTS);

        assertThat(rule.analyze(urlWithSubdomainsAndPath(List.of("account-appeal-c2c4e"), "/"))).isPresent();
        assertThat(rule.analyze(urlWithSubdomainsAndPath(List.of("appealing-photos"), "/"))).isEmpty();
        assertThat(rule.analyze(urlWithSubdomainsAndPath(List.of(), "/"))).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({
        "pagereviewer-no13569745.io.vn, io.vn, true",
        "support-10284756.com, com, true",
        "support-1028.com, com, false",
        "shop10284756.com, com, false",
        "support-10284756.us-east1.run.app, us-east1.run.app, false",
    })
    @DisplayName("a registered name with a long number and an official-sounding word fires on an ordinary ending only")
    void numberedName(String domain, String ending, boolean fires) {
        SuspiciousKeywordsRule rule = new SuspiciousKeywordsRule(
                List.of("login"), List.of(), List.of(), List.of(), List.of(), List.of("support", "review"), List.of(),
                NO_REQUESTS);
        NormalizedUrl url = new NormalizedUrl(
                "https://" + domain + "/", "https://" + domain + "/", "https", domain, domain,
                DomainFeatures.fromAsciiHost(domain), domain, List.of(), null, "/", false, false, false);

        assertThat(rule.analyze(url).isPresent()).as(ending).isEqualTo(fires);
    }

    @ParameterizedTest
    @CsvSource({
        "binhchon-anhdep.com, true",
        "beyeu-binh-chon.com, true",
        "bantinbinhchonnhe.com, false",
        "news.com, false",
    })
    @DisplayName("a phrase for a registered name is not read in a subdomain, where genuine sites use it too")
    void namePhrase(String domain, boolean fires) {
        SuspiciousKeywordsRule rule = new SuspiciousKeywordsRule(
                List.of("login"), List.of(), List.of(), List.of(), List.of(), List.of(), List.of("binh-chon"),
                NO_REQUESTS);
        String host = "binhchon." + domain;
        NormalizedUrl url = new NormalizedUrl(
                "https://" + host + "/", "https://" + host + "/", "https", host, host,
                DomainFeatures.fromAsciiHost(host), domain, List.of("binhchon"), null, "/", false, false, false);

        assertThat(rule.analyze(url).isPresent()).isEqualTo(fires);
    }

    @ParameterizedTest
    @CsvSource({
        "bank-verify.com, true",
        "verify2-bank.co.uk, true",
        "account-support-bank.com, true",
        "bank-support.com, false",
        "support-bank-support.com, false",
        "verify.com, false",
        "bankverify.com, false",
        "bank-verify.example.com, true",
        "bank-verify-1234.us-east1.run.app, false",
    })
    @DisplayName("a registered name that asks for something fires on one plain word or two weaker ones")
    void requestInTheName(String domain, boolean fires) {
        SuspiciousKeywordsRule rule = new SuspiciousKeywordsRule(
                List.of("login"), List.of(), List.of(), List.of("example.com"), List.of("appeal"), List.of(), List.of(),
                new RequestWords(List.of("verify"), List.of("account", "support")));
        NormalizedUrl url = new NormalizedUrl(
                "https://" + domain + "/", "https://" + domain + "/", "https", domain, domain,
                DomainFeatures.fromAsciiHost(domain), domain, List.of(), null, "/", false, false, false);

        assertThat(rule.analyze(url).isPresent()).isEqualTo(fires);
    }

    private static NormalizedUrl urlWithSubdomainsAndPath(List<String> subdomains, String path) {
        String host = String.join(".", subdomains) + (subdomains.isEmpty() ? "" : ".") + "example.com";
        String raw = "https://" + host + path;
        return new NormalizedUrl(
                raw, raw, "https", host, host, DomainFeatures.fromAsciiHost(host), "example.com", subdomains, null,
                path, false, false, false);
    }
}
