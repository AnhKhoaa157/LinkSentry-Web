package com.lyanhkhoa.linksentry.analysis;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.DefaultUrlAnalyzer;
import com.lyanhkhoa.linksentry.analysis.domain.UrlAnalyzer;
import com.lyanhkhoa.linksentry.analysis.normalization.DefaultUrlNormalizer;
import com.lyanhkhoa.linksentry.analysis.rules.Brand;
import com.lyanhkhoa.linksentry.analysis.rules.BrandDomainMismatchRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandImpersonationApkRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandLookalikeRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandRegistry;
import com.lyanhkhoa.linksentry.analysis.rules.EncodedCharactersRule;
import com.lyanhkhoa.linksentry.analysis.rules.ExcessiveSubdomainsRule;
import com.lyanhkhoa.linksentry.analysis.rules.ExcessiveUrlLengthRule;
import com.lyanhkhoa.linksentry.analysis.rules.IpLiteralHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.KnownUrlShortenerRule;
import com.lyanhkhoa.linksentry.analysis.rules.MissingHttpsRule;
import com.lyanhkhoa.linksentry.analysis.rules.FakeGovernmentDomainRule;
import com.lyanhkhoa.linksentry.analysis.rules.OftenAbusedTldRule;
import com.lyanhkhoa.linksentry.analysis.rules.PunycodeHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.SpecialUseOrPrivateHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.SuspiciousKeywordsRule;
import com.lyanhkhoa.linksentry.analysis.scoring.DefaultRiskScorer;
import java.util.List;
import java.util.stream.Stream;

/**
 * Builds a {@link UrlAnalyzer} wired exactly like production ({@code
 * AnalysisConfig}, with the same defaults as {@code application.yml}), but
 * framework-free — plain constructors, no Spring context.
 *
 * <p>Shared by every end-to-end corpus test ({@link RegressionCorpusTest},
 * {@link BrandRegressionCorpusTest}) so the mirrored rule list, thresholds, and
 * brand registry are declared exactly once. If {@code application.yml} or {@code
 * AnalysisConfig} changes, this is the one place a test author needs to update to
 * keep every corpus in sync.
 */
final class AnalyzerFixture {

    // Mirrors application.yml's linksentry.rules.* defaults.
    private static final List<String> SUSPICIOUS_KEYWORDS =
            List.of("login", "verify", "secure", "account", "update", "confirm", "signin", "banking", "password",
                    "billing");
    private static final List<String> KNOWN_SHORTENERS =
            List.of("bit.ly", "tinyurl.com", "t.co", "goo.gl", "ow.ly", "is.gd", "buff.ly", "adf.ly", "rebrand.ly",
                    "cutt.ly", "shorturl.at", "rb.gy");

    private static final List<String> SCAM_PHRASES =
            List.of("xac-minh", "nap-the", "trung-thuong", "hoan-tien", "phat-nguoi", "nhan-qua", "khoa-tai-khoan");
    private static final List<String> TRUSTED_DOMAINS =
            List.of("gov.vn", "edu.vn", "napthe.vn", "google.com", "microsoft.com", "microsoftonline.com", "live.com",
                    "apple.com", "icloud.com", "amazon.com", "yahoo.com", "facebook.com", "github.com",
                    "vietnamairlines.com");
    private static final List<String> AGENCY_TOKENS =
            List.of("dichvucong", "vneid", "bocongan", "congan", "csgt", "bhxh", "baohiemxahoi", "chinhphu", "gdt",
                    "thuedientu");
    private static final List<String> ABUSED_TLDS =
            List.of("top", "xyz", "icu", "vip", "club", "cyou", "sbs", "cfd", "buzz");

    // Mirrors application.yml's linksentry.brands.entries defaults, in configured
    // order — order is significant for the multi-brand tie-break both brand rules
    // apply.
    private static final Brand VIETCOMBANK =
            new Brand("vietcombank", "Vietcombank", List.of("vietcombank", "vcbdigibank"), List.of("vietcombank.com.vn"));
    private static final Brand TECHCOMBANK =
            new Brand(
                    "techcombank",
                    "Techcombank",
                    List.of("techcombank"),
                    List.of("techcombank.com.vn", "techcombank.com"));
    private static final Brand BIDV = new Brand("bidv", "BIDV", List.of("bidv"), List.of("bidv.com.vn"));
    private static final Brand VIETINBANK =
            new Brand("vietinbank", "VietinBank", List.of("vietinbank"), List.of("vietinbank.vn"));
    private static final Brand AGRIBANK =
            new Brand("agribank", "Agribank", List.of("agribank"), List.of("agribank.com.vn"));
    private static final Brand ACB = new Brand("acb", "ACB", List.of("acb"), List.of("acb.com.vn"));
    private static final Brand SACOMBANK =
            new Brand("sacombank", "Sacombank", List.of("sacombank"), List.of("sacombank.com.vn"));
    private static final Brand MOMO = new Brand("momo", "MoMo", List.of("momo"), List.of("momo.vn"));
    private static final Brand SHOPEE = new Brand("shopee", "Shopee", List.of("shopee"), List.of("shopee.vn"));
    private static final Brand TIKI = new Brand("tiki", "Tiki", List.of("tiki"), List.of("tiki.vn"));

    private static final List<Brand> ADDED_BRANDS = List.of(
            new Brand("mbbank", "MB Bank", List.of("mbbank"), List.of("mbbank.com.vn"), false),
            new Brand("vpbank", "VPBank", List.of("vpbank"), List.of("vpbank.com.vn"), false),
            new Brand("vneid", "VNeID", List.of("vneid"), List.of("gov.vn"), true),
            new Brand("dichvucong", "Cổng Dịch vụ công", List.of("dichvucong"), List.of("gov.vn"), true),
            new Brand("csgt", "Cục Cảnh sát giao thông", List.of("csgt"), List.of("csgt.vn", "gov.vn"), true),
            new Brand("bhxh", "Bảo hiểm xã hội Việt Nam", List.of("bhxh", "vssid"), List.of("gov.vn"), true),
            new Brand("evn", "EVN", List.of("evn"), List.of("evn.com.vn"), true),
            new Brand("zalo", "Zalo", List.of("zalo"), List.of("zalo.me", "zalo.vn"), true),
            new Brand("facebook", "Facebook", List.of("facebook"), List.of("facebook.com", "fb.com", "facebook.net", "fbcdn.net"), true),
            new Brand("garena", "Garena", List.of("garena"), List.of("garena.vn", "garena.com", "napthe.vn"), false),
            new Brand("lazada", "Lazada", List.of("lazada"), List.of("lazada.vn", "lazada.com", "lazada.sg", "lazada.co.th", "lazada.com.my", "lazada.com.ph", "lazada.co.id"), true),
            new Brand("ghtk", "Giao Hàng Tiết Kiệm", List.of("ghtk", "giaohangtietkiem"), List.of("ghtk.vn", "giaohangtietkiem.vn"), true));

    private AnalyzerFixture() {
    }

    static UrlAnalyzer productionAnalyzer() {
        return new DefaultUrlAnalyzer(new DefaultUrlNormalizer(), productionRules(), new DefaultRiskScorer());
    }

    /** The ordered rule list exactly as {@code AnalysisConfig.analysisRules} wires it. */
    static List<AnalysisRule> productionRules() {
        BrandRegistry brandRegistry = productionBrandRegistry();
        return List.of(
                new MissingHttpsRule(),
                new IpLiteralHostRule(),
                new SpecialUseOrPrivateHostRule(),
                new ExcessiveUrlLengthRule(100),
                new ExcessiveSubdomainsRule(3),
                new SuspiciousKeywordsRule(SUSPICIOUS_KEYWORDS, SCAM_PHRASES, TRUSTED_DOMAINS),
                new BrandDomainMismatchRule(brandRegistry),
                new BrandLookalikeRule(brandRegistry),
                new BrandImpersonationApkRule(brandRegistry),
                new PunycodeHostRule(),
                new EncodedCharactersRule(),
                new KnownUrlShortenerRule(KNOWN_SHORTENERS),
                new FakeGovernmentDomainRule(AGENCY_TOKENS),
                new OftenAbusedTldRule(ABUSED_TLDS));
    }

    /** All curated brands, in {@code application.yml}'s configured order. */
    static BrandRegistry productionBrandRegistry() {
        return new BrandRegistry(Stream.concat(
                        Stream.of(
                                VIETCOMBANK, TECHCOMBANK, BIDV, VIETINBANK, AGRIBANK, ACB, SACOMBANK, MOMO, SHOPEE,
                                TIKI),
                        ADDED_BRANDS.stream())
                .toList());
    }
}
