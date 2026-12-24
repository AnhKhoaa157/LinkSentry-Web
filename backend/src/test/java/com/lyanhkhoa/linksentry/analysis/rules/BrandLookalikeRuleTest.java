package com.lyanhkhoa.linksentry.analysis.rules;

import static org.assertj.core.api.Assertions.assertThat;

import com.lyanhkhoa.linksentry.analysis.domain.DomainFeatures;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.normalization.IdnaProcessor;
import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

class BrandLookalikeRuleTest {

    private static final IdnaProcessor IDNA_PROCESSOR = new IdnaProcessor();

    private static final Brand VIETCOMBANK =
            new Brand("vietcombank", "Vietcombank", List.of("vietcombank"), List.of("vietcombank.com.vn"));
    private static final Brand TECHCOMBANK =
            new Brand(
                    "techcombank",
                    "Techcombank",
                    List.of("techcombank"),
                    List.of("techcombank.com.vn", "techcombank.com"));
    private static final Brand ACB = new Brand("acb", "ACB", List.of("acb"), List.of("acb.com.vn"));

    private final BrandLookalikeRule rule =
            new BrandLookalikeRule(
                    new BrandRegistry(List.of(VIETCOMBANK, TECHCOMBANK, ACB)),
                    new FusedBrandName(new OftenAbusedTldRule(List.of("top")), List.of("login")));

    @Test
    @DisplayName("a one-character substitution typo of a long token fires with the typo signal")
    void oneCharacterSubstitutionFires() {
        NormalizedUrl url = urlFor("v1etcombank.xyz", "v1etcombank.xyz", List.of(), "/");

        var finding = rule.analyze(url);

        assertThat(finding).isPresent();
        assertThat(finding.get().ruleId()).isEqualTo(BrandLookalikeRule.RULE_ID);
        assertThat(finding.get().evidence())
                .contains("Vietcombank")
                .contains("vietcombank.com.vn")
                .contains("mistyped name");
    }

    @Test
    @DisplayName("a one-character deletion typo fires with the typo signal")
    void oneCharacterDeletionFires() {
        NormalizedUrl url = urlFor("vietcombnk.xyz", "vietcombnk.xyz", List.of(), "/");

        assertThat(rule.analyze(url)).isPresent();
    }

    @Test
    @DisplayName("a one-character insertion typo fires with the typo signal")
    void oneCharacterInsertionFires() {
        NormalizedUrl url = urlFor("vietcombanks.xyz", "vietcombanks.xyz", List.of(), "/");

        assertThat(rule.analyze(url)).isPresent();
    }

    @Test
    @DisplayName("an adjacent-character transposition typo fires with the typo signal")
    void transpositionFires() {
        NormalizedUrl url = urlFor("vietcombakn.xyz", "vietcombakn.xyz", List.of(), "/");

        assertThat(rule.analyze(url)).isPresent();
    }

    @ParameterizedTest
    @ValueSource(strings = {"vietcombamk-login.com", "login-vietconbank.com", "my-techcombnak-app.com"})
    @DisplayName("a long name with one letter mistyped fires between hyphens too")
    void typoInHyphenatedPartFires(String host) {
        assertThat(rule.analyze(urlFor(host, host, List.of(), "/"))).isPresent();
    }

    @Test
    @DisplayName("a mistyped short name between hyphens never fires")
    void shortTypoInHyphenatedPartNeverFires() {
        BrandLookalikeRule shopee = ruleFor(new Brand("shopee", "Shopee", List.of("shopee"), List.of("shopee.vn")));

        assertThat(shopee.analyze(urlFor("shoped.com", "shoped.com", List.of(), "/"))).isPresent();
        assertThat(shopee.analyze(urlFor("she-shoped-here.com", "she-shoped-here.com", List.of(), "/"))).isEmpty();
    }

    @ParameterizedTest
    @CsvSource({
        "ff.member.gaerna.vn, true",
        "ff-login-garenaa.com, true",
        "login2-garenna.com, true",
        "my-garewa.com, false",
        "guild.arena.net, false",
        "login-arena.com, false",
        "gardena.com, false",
    })
    @DisplayName("a mistyped name of six letters fires beside bait, and ordinary words beside it never do")
    void mistypedNameBesideBait(String host, boolean fires) {
        BrandLookalikeRule garena = ruleFor(new Brand("garena", "Garena", List.of("garena"), List.of("garena.vn")));

        assertThat(garena.analyze(urlFor(host, host, List.of(), "/")).isPresent()).isEqualTo(fires);
    }

    @ParameterizedTest
    @CsvSource({
        "gerana.vn, true",
        "my-ganera.com, true",
        "my-garenna.com, true",
        "ttgarena.com, false",
        "aregna.com, false",
        "garenaxx.com, false",
        "garena.com, false",
    })
    @DisplayName("a name with its letters moved or one repeated fires, with the first letter in place")
    void jumbledLetters(String host, boolean fires) {
        BrandLookalikeRule garena =
                ruleFor(new Brand("garena", "Garena", List.of("garena"), List.of(), List.of("garena.vn"), 0));

        assertThat(garena.analyze(urlFor(host, host, List.of(), "/")).isPresent()).isEqualTo(fires);
    }

    @Test
    @DisplayName("jumbled letters never fire for another brand's own name or a six-letter bank")
    void jumbledLettersLeaveOtherNamesAlone() {
        BrandLookalikeRule banks = ruleFor(
                new Brand("vietbank", "VietBank", List.of("vietbank"), List.of(), List.of("vietbank.com.vn"), 0),
                new Brand("vietabank", "VietABank", List.of("vietabank"), List.of(), List.of("vietabank.com.vn"), 0),
                new Brand("abbank", "ABBANK", List.of("abbank"), List.of(), List.of("abbank.vn"), 0));

        assertThat(banks.analyze(urlFor("vietabank.com", "vietabank.com", List.of(), "/"))).isEmpty();
        assertThat(banks.analyze(urlFor("ababank.com", "ababank.com", List.of(), "/"))).isEmpty();
        assertThat(banks.analyze(urlFor("vietbnak.com", "vietbnak.com", List.of(), "/"))).isPresent();
    }

    @Test
    @DisplayName("two mistyped letters fire only for a brand that allows them, and only in the whole label")
    void twoEditsFireOnlyWhereAllowed() {
        BrandLookalikeRule two = ruleFor(new Brand(
                "vietcombank", "Vietcombank", List.of("vietcombank"), List.of(), List.of("vietcombank.com.vn"), 2));

        assertThat(two.analyze(urlFor("vietconbark.com", "vietconbark.com", List.of(), "/"))).isPresent();
        assertThat(two.analyze(urlFor("vetcombanks.com", "vetcombanks.com", List.of(), "/"))).isPresent();
        assertThat(two.analyze(urlFor("vietconbarks.com", "vietconbarks.com", List.of(), "/"))).isEmpty();
        assertThat(two.analyze(urlFor("my-vietconbark.com", "my-vietconbark.com", List.of(), "/"))).isEmpty();
        assertThat(rule.analyze(urlFor("vietconbark.com", "vietconbark.com", List.of(), "/"))).isEmpty();
    }

    @Test
    @DisplayName("a one-character edit on a short token (below length 5) never fires")
    void shortTokenTypoNeverFires() {
        NormalizedUrl url = urlFor("acbb.xyz", "acbb.xyz", List.of(), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("a hyphen-separated label that collapses exactly to a token fires with the hyphen signal")
    void hyphenCollapseFires() {
        NormalizedUrl url = urlFor("viet-com-bank.xyz", "viet-com-bank.xyz", List.of(), "/");

        var finding = rule.analyze(url);

        assertThat(finding).isPresent();
        assertThat(finding.get().evidence()).contains("hyphen-separated obfuscation");
    }

    @Test
    @DisplayName("a hyphen-separated label that does NOT collapse to a token never fires")
    void hyphenCollapseMismatchNeverFires() {
        NormalizedUrl url = urlFor("viet-combankz.xyz", "viet-combankz.xyz", List.of(), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("a short token (below length 5) split by hyphens never fires, even when it collapses exactly")
    void shortTokenHyphenCollapseNeverFires() {
        NormalizedUrl url = urlFor("a-c-b.xyz", "a-c-b.xyz", List.of(), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("a Cyrillic confusable substitution that decodes exactly to a token fires with the lookalike signal")
    void confusableCharacterFires() {
        String confusableLabel = "vietc" + 'о' + "mbank"; // Cyrillic о (U+043E) in place of 'o'
        String asciiHost = IDNA_PROCESSOR.toAscii(confusableLabel) + ".xyz";
        NormalizedUrl url = urlFor(asciiHost, asciiHost, List.of(), "/");

        var finding = rule.analyze(url);

        assertThat(finding).isPresent();
        assertThat(finding.get().evidence()).contains("accented or foreign letter");
    }

    @ParameterizedTest
    @ValueSource(
            strings = {
                "vietcömbank.com", // accent
                "vıetcombank.com", // dotless i
                "vietcombαnk.com", // Greek
                "vietcombanк.com", // Cyrillic k, not in Unicode's table
                "vietcömbank-login.com",
                "vietcömbankonline.com"
            })
    @DisplayName("a brand name written with an accented or foreign letter fires with the lookalike signal")
    void accentedOrForeignLetterFires(String host) {
        String asciiHost = IDNA_PROCESSOR.toAscii(host);

        assertThat(rule.analyze(urlFor(asciiHost, asciiHost, List.of(), "/")))
                .hasValueSatisfying(finding -> {
                    assertThat(finding.evidence()).contains("accented or foreign letter");
                    assertThat(finding.points()).isEqualTo(30);
                });
    }

    @Test
    @DisplayName("an uppercase XN-- Punycode prefix is still recognized and fires with the lookalike signal")
    void uppercasePunycodePrefixFires() {
        String confusableLabel = "vietc" + 'о' + "mbank"; // Cyrillic о (U+043E) in place of 'o'
        String encodedLabel = IDNA_PROCESSOR.toAscii(confusableLabel);
        String uppercasePrefixLabel = "XN--" + encodedLabel.substring(4);
        String asciiHost = uppercasePrefixLabel + ".xyz";
        NormalizedUrl url = urlFor(asciiHost, asciiHost, List.of(), "/");

        var finding = rule.analyze(url);

        assertThat(finding).isPresent();
        assertThat(finding.get().evidence()).contains("accented or foreign letter");
    }

    @Test
    @DisplayName("an unrelated internationalized hostname with no confusable mapping to a token never fires")
    void unrelatedIdnHostNeverFires() {
        String label = "münchen"; // German umlaut, decodes cleanly but matches no brand token
        String asciiHost = IDNA_PROCESSOR.toAscii(label) + ".example";
        NormalizedUrl url = urlFor(asciiHost, asciiHost, List.of(), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("the official domain itself never fires")
    void officialDomainNeverFires() {
        NormalizedUrl url = urlFor("vietcombank.com.vn", "vietcombank.com.vn", List.of(), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("a subdomain of the official domain never fires")
    void officialSubdomainNeverFires() {
        NormalizedUrl url = urlFor("mobile.vietcombank.com.vn", "vietcombank.com.vn", List.of("mobile"), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("an exact brand token already identified by exact matching is not also flagged as a lookalike")
    void exactMatchIsNotDoubleFlagged() {
        NormalizedUrl url = urlFor("vietcombank.evil.example", "evil.example", List.of(), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("a distant spelling never fires")
    void distantSpellingNeverFires() {
        NormalizedUrl url = urlFor("vcombk.xyz", "vcombk.xyz", List.of(), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("generic words and an unrelated host never fire")
    void unrelatedHostNeverFires() {
        NormalizedUrl url = urlFor("example.com", "example.com", List.of(), "/");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("innocent text containing a brand-like substring in the path never fires")
    void brandLikeSubstringInPathNeverFires() {
        NormalizedUrl url = urlFor("example.com", "example.com", List.of(), "/vietcombank-review");

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("an IP literal host never fires")
    void ipLiteralHostNeverFires() {
        String raw = "https://203.0.113.5/vietcombank";
        NormalizedUrl url = new NormalizedUrl(
                raw, raw, "https", "203.0.113.5", "203.0.113.5", DomainFeatures.fromAsciiHost("203.0.113.5"), null,
                List.of(), null, "/vietcombank", false, false, true);

        assertThat(rule.analyze(url)).isEmpty();
    }

    @Test
    @DisplayName("when multiple brands could match, the first configured brand wins deterministically")
    void multipleBrandMatchesPickFirstConfiguredBrand() {
        NormalizedUrl url = urlFor("v1etcombank.techc0mbank.evil.example", "evil.example", List.of(), "/");

        var finding = rule.analyze(url);

        assertThat(finding).isPresent();
        assertThat(finding.get().evidence()).contains("Vietcombank").doesNotContain("Techcombank");
    }

    private static BrandLookalikeRule ruleFor(Brand... brands) {
        return new BrandLookalikeRule(
                new BrandRegistry(List.of(brands)),
                new FusedBrandName(new OftenAbusedTldRule(List.of("top")), List.of("login")));
    }

    private static NormalizedUrl urlFor(
            String asciiHost, String registrableDomain, List<String> subdomains, String path) {
        String raw = "https://" + asciiHost + path;
        return new NormalizedUrl(
                raw, raw, "https", asciiHost, asciiHost, DomainFeatures.fromAsciiHost(asciiHost), registrableDomain,
                subdomains, null, path, false, false, false);
    }
}
