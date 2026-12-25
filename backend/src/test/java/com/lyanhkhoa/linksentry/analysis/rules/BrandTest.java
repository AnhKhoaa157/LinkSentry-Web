package com.lyanhkhoa.linksentry.analysis.rules;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class BrandTest {

    private static final Brand GOOGLE = new Brand(
            "google", "Google", List.of("google"), List.of("google.com", "google.*", "*.google"));

    @Test
    @DisplayName("rejects a blank id")
    void rejectsBlankId() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new Brand(" ", "Vietcombank", List.of("vietcombank"), List.of("vietcombank.com.vn")));
    }

    @Test
    @DisplayName("rejects a blank display name")
    void rejectsBlankDisplayName() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new Brand("vietcombank", " ", List.of("vietcombank"), List.of("vietcombank.com.vn")));
    }

    @Test
    @DisplayName("rejects an empty token list")
    void rejectsEmptyTokens() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new Brand("vietcombank", "Vietcombank", List.of(), List.of("vietcombank.com.vn")));
    }

    @Test
    @DisplayName("rejects an empty official domain list")
    void rejectsEmptyOfficialDomains() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new Brand("vietcombank", "Vietcombank", List.of("vietcombank"), List.of()));
    }

    @Test
    @DisplayName("rejects an uppercase token")
    void rejectsUppercaseToken() {
        assertThatIllegalArgumentException()
                .isThrownBy(() ->
                        new Brand("vietcombank", "Vietcombank", List.of("Vietcombank"), List.of("vietcombank.com.vn")));
    }

    @Test
    @DisplayName("rejects a token containing a hyphen or dot")
    void rejectsNonAlphanumericToken() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new Brand(
                        "vietcombank", "Vietcombank", List.of("viet-combank"), List.of("vietcombank.com.vn")));
    }

    @Test
    @DisplayName("rejects a duplicate token within the same brand")
    void rejectsDuplicateToken() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new Brand(
                        "vietcombank",
                        "Vietcombank",
                        List.of("vietcombank", "vietcombank"),
                        List.of("vietcombank.com.vn")));
    }

    @Test
    @DisplayName("rejects a malformed or repeated short name")
    void rejectsInvalidShortNames() {
        for (List<String> shortNames : List.of(List.of("VTB"), List.of("v-tb"), List.of("vtb", "vtb"))) {
            assertThatIllegalArgumentException()
                    .isThrownBy(() -> new Brand(
                            "vietinbank",
                            "VietinBank",
                            List.of("vietinbank"),
                            shortNames,
                            List.of("vietinbank.vn"),
                            1));
        }
    }

    @Test
    @DisplayName("rejects a malformed or repeated alias")
    void rejectsInvalidAliases() {
        for (List<String> aliases : List.of(List.of("FBook"), List.of("fb-ook"), List.of("fbook", "fbook"))) {
            assertThatIllegalArgumentException()
                    .isThrownBy(() -> new Brand(
                            "facebook",
                            "Facebook",
                            List.of("facebook"),
                            List.of(),
                            List.of("facebook.com"),
                            1,
                            false,
                            List.of(),
                            aliases));
        }
    }

    @Test
    @DisplayName("rejects an uppercase official domain")
    void rejectsUppercaseDomain() {
        assertThatIllegalArgumentException()
                .isThrownBy(() ->
                        new Brand("vietcombank", "Vietcombank", List.of("vietcombank"), List.of("Vietcombank.com.vn")));
    }

    @Test
    @DisplayName("rejects an official domain that is not a registrable-looking domain")
    void rejectsMalformedDomain() {
        assertThatIllegalArgumentException()
                .isThrownBy(() ->
                        new Brand("vietcombank", "Vietcombank", List.of("vietcombank"), List.of("not a domain")));
    }

    @ParameterizedTest
    @ValueSource(strings = {"google.vn", "google.com.vn", "google.co.uk", "gemini.google"})
    @DisplayName("owns its name under any country and under an ending of its own")
    void ownsNamesCoveredByAWildcard(String domain) {
        assertThat(GOOGLE.owns(domain)).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"google.id.vn", "google.io.vn", "google.top", "google.evil.vn", "mygoogle.vn", "evilgoogle"})
    @DisplayName("does not own its name under an ending that anyone can register")
    void doesNotOwnOtherNames(String domain) {
        assertThat(GOOGLE.owns(domain)).isFalse();
    }

    @Test
    @DisplayName("shows a reader three real domains at most")
    void showsAFewDomains() {
        Brand brand = new Brand(
                "x", "X", List.of("xbrand"), List.of("a.vn", "xbrand.*", "*.xbrand", "b.vn", "c.vn", "d.vn"));

        assertThat(brand.mainDomains()).isEqualTo("a.vn, b.vn, c.vn");
    }

    @Test
    @DisplayName("rejects a duplicate official domain within the same brand")
    void rejectsDuplicateDomain() {
        assertThatIllegalArgumentException().isThrownBy(() -> new Brand(
                "vietcombank",
                "Vietcombank",
                List.of("vietcombank"),
                List.of("vietcombank.com.vn", "vietcombank.com.vn")));
    }

    @Test
    @DisplayName("rejects a generic token such as 'bank' or 'login'")
    void rejectsGenericToken() {
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new Brand("somebank", "Some Bank", List.of("bank"), List.of("somebank.example")));
        assertThatIllegalArgumentException()
                .isThrownBy(() -> new Brand("someapp", "Some App", List.of("login"), List.of("someapp.example")));
    }

    @Test
    @DisplayName("rejects a whole name that is neither a token nor a short name")
    void rejectsUnknownWholeName() {
        assertThatIllegalArgumentException().isThrownBy(() -> new Brand(
                "x", "X", List.of("xbrand"), List.of("xb"), List.of("x.example"), 0, false, List.of("xbr")));
    }
}
