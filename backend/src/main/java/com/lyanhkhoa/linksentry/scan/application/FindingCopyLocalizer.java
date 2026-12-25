package com.lyanhkhoa.linksentry.scan.application;

import com.lyanhkhoa.linksentry.common.api.ResponseLocale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Localizes the title, explanation and evidence copy owned by the server.
 *
 * <p>Rule findings remain English in the analysis domain and in history. This
 * catalog is deliberately keyed by stable rule ID and has no access to submitted
 * URL text, so localization cannot echo attacker-controlled URL components. The
 * brand and domains in the evidence come from the server's own registry.
 */
public final class FindingCopyLocalizer {

    private static final Map<String, String> ENGLISH_TITLES = Map.ofEntries(
            Map.entry("BRAND_DOMAIN_MISMATCH", "Hostname names a brand it is not registered to"),
            Map.entry("BRAND_LOOKALIKE_HOSTNAME", "Hostname closely resembles a known brand"),
            Map.entry("BRAND_IMPERSONATION_APK", "Brand impersonation paired with an Android package"),
            Map.entry("ENCODED_CHARACTERS", "Link path contains encoded characters"),
            Map.entry("EXCESSIVE_SUBDOMAINS", "Unusually deep subdomain structure"),
            Map.entry("EXCESSIVE_URL_LENGTH", "Link is unusually long"),
            Map.entry("IP_LITERAL_HOST", "Address uses a raw IP instead of a domain name"),
            Map.entry("KNOWN_URL_SHORTENER", "Link goes through a shortening or forwarding service"),
            Map.entry("MISSING_HTTPS", "Connection is not encrypted"),
            Map.entry("PUNYCODE_HOST", "Domain name uses internationalised (Punycode) encoding"),
            Map.entry("SPECIAL_USE_OR_PRIVATE_HOST", "Address uses a private or special-use IP range"),
            Map.entry("FAKE_GOVERNMENT_DOMAIN", "Address imitates a Vietnamese government domain"),
            Map.entry("FAKE_VN_DOMAIN_ENDING", "Address only appears to end in .vn or .com"),
            Map.entry("OFTEN_ABUSED_TLD", "Domain ending is often abused"),
            Map.entry("FREE_HOSTING_PAGE", "Page on a free website host"),
            Map.entry("BRAND_ON_FREE_HOSTING", "Free website page names a known brand"),
            Map.entry("CHAT_OR_FORM_LINK", "Chat or form that anyone can create"),
            Map.entry("RANDOM_LOOKING_DOMAIN", "Domain name looks randomly generated"),
            Map.entry("REPORTED_HOST", "On a public list of reported phishing sites"),
            Map.entry("SUSPICIOUS_REDIRECT_TARGET", "Link carries another address with warning signs"),
            Map.entry("IMPERSONATION_WITH_LURE", "Imitated name combined with a sensitive request"),
            Map.entry("SUSPICIOUS_KEYWORDS", "Address uses a sensitive-sounding word"));

    private static final Map<String, FindingCopy> VIETNAMESE_COPY = Map.ofEntries(
            Map.entry(
                    "BRAND_DOMAIN_MISMATCH",
                    new FindingCopy(
                            "Có tên thương hiệu nhưng tên miền không phải của họ",
                            "Link có tên một thương hiệu quen thuộc, nhưng tên miền thật sự được đăng ký lại không thuộc thương hiệu đó. Trang giả hay dùng cách này để trông giống trang thật. Đôi khi tên chỉ trùng hợp, nên điều này chưa chứng minh link có ý xấu. Hãy tự mở ứng dụng hoặc trang chính thức thay vì nhập thông tin ở đây.")),
            Map.entry(
                    "BRAND_LOOKALIKE_HOSTNAME",
                    new FindingCopy(
                            "Tên viết gần giống một thương hiệu",
                            "Một phần của link gần giống tên một thương hiệu quen thuộc, ví dụ bị đổi một chữ, thêm chữ, hoặc dùng chữ lạ trông giống chữ thường, còn tên miền thì không thuộc thương hiệu đó. Trang giả hay dùng cách này. Điều này chưa chứng minh link có ý xấu, nhưng bạn hãy xem kỹ từng chữ và tự mở trang chính thức trước khi nhập thông tin.")),
            Map.entry(
                    "BRAND_IMPERSONATION_APK",
                    new FindingCopy(
                            "Tên thương hiệu đi kèm tệp cài ứng dụng Android",
                            "Link có tên một thương hiệu và tải về một tệp cài ứng dụng Android (.apk). Ứng dụng giả cài theo cách này có thể điều khiển điện thoại. Hãy chỉ cài ứng dụng từ CH Play, App Store hoặc trang chính thức của thương hiệu. Điều này chưa chứng minh link có ý xấu.")),
            Map.entry(
                    "ENCODED_CHARACTERS",
                    new FindingCopy(
                            "Link có ký tự bị mã hóa",
                            "Một phần của link được viết bằng mã như %2F thay vì chữ thường. Việc này thường vô hại, nhưng cũng có thể dùng để giấu những chữ đáng ngờ khi bạn chỉ nhìn lướt.")),
            Map.entry(
                    "EXCESSIVE_SUBDOMAINS",
                    new FindingCopy(
                            "Tên miền có quá nhiều phần",
                            "Tên trong link có nhiều phần ngăn bằng dấu chấm hơn bình thường. Cách viết này có thể đẩy tên miền thật sự ra xa, để bạn chỉ nhìn thấy phần quen thuộc ở đầu.")),
            Map.entry(
                    "EXCESSIVE_URL_LENGTH",
                    new FindingCopy(
                            "Link dài bất thường",
                            "Link này dài hơn nhiều so với link thông thường. Link quá dài đôi khi được dùng để giấu nơi nó dẫn tới hoặc những chi tiết đáng ngờ.")),
            Map.entry(
                    "IP_LITERAL_HOST",
                    new FindingCopy(
                            "Link dùng dãy số thay cho tên miền",
                            "Link này dẫn thẳng tới một địa chỉ mạng bằng số (địa chỉ IP) thay vì một tên miền. Trang chính thức hầu như luôn có tên miền, còn dãy số không cho biết ai đứng sau trang đó.")),
            Map.entry(
                    "KNOWN_URL_SHORTENER",
                    new FindingCopy(
                            "Link rút gọn hoặc chuyển tiếp, chưa biết dẫn tới đâu",
                            "Link này đi qua một dịch vụ rút gọn link hoặc mở ứng dụng, nên chỉ khi bấm vào mới biết nó dẫn tới đâu. Nhiều nơi dùng dịch vụ này một cách bình thường, nhưng nó cũng hay được dùng để giấu địa chỉ xấu. Hãy hỏi người gửi link đầy đủ.")),
            Map.entry(
                    "MISSING_HTTPS",
                    new FindingCopy(
                            "Kết nối không được mã hóa",
                            "Link này dùng http thay vì https, nên dữ liệu gửi đi và nhận về không được mã hóa. Người dùng chung mạng có thể đọc hoặc sửa dữ liệu đó, kể cả mật khẩu.")),
            Map.entry(
                    "PUNYCODE_HOST",
                    new FindingCopy(
                            "Tên miền có chữ cái lạ",
                            "Tên miền này dùng chữ cái không thuộc bảng chữ cái Latin thông thường (viết bằng mã Punycode). Có trang dùng như vậy một cách bình thường, nhưng những chữ trông gần giống nhau cũng giúp trang giả đội lốt trang thật.")),
            Map.entry(
                    "SPECIAL_USE_OR_PRIVATE_HOST",
                    new FindingCopy(
                            "Địa chỉ của mạng riêng, không phải trang web công khai",
                            "Link này dẫn tới một địa chỉ dành cho mạng nội bộ, chính máy của bạn hoặc mục đích đặc biệt khác. Trang web công khai không dùng địa chỉ như vậy, nên hãy hỏi lại người gửi.")),
            Map.entry(
                    "FAKE_GOVERNMENT_DOMAIN",
                    new FindingCopy(
                            "Bắt chước trang của cơ quan nhà nước",
                            "Link có chữ \"gov\" và dấu hiệu của cơ quan nhà nước Việt Nam, nhưng không có đuôi .gov.vn, là đuôi chỉ dành cho cơ quan nhà nước. Điều này chưa chứng minh link có ý xấu, nhưng bạn hãy tự mở trang .gov.vn của cơ quan đó để kiểm tra lại.")),
            Map.entry(
                    "FAKE_VN_DOMAIN_ENDING",
                    new FindingCopy(
                            "Chỉ trông như có đuôi .vn hoặc .com",
                            "Một phần của link được viết giống phần cuối của một địa chỉ khác, như \"vn-\" hay \"com-\" ở đầu tên miền, hoặc \"/com.vn\" ngay sau tên miền. Cái tên đứng trước đó không phải nơi link này dẫn tới. Link lừa đảo hay dùng cách viết này. Điều này chưa chứng minh link có ý xấu, nhưng bạn nên tự gõ địa chỉ chính thức của nơi đó.")),
            Map.entry(
                    "OFTEN_ABUSED_TLD",
                    new FindingCopy(
                            "Đuôi tên miền hay bị lạm dụng",
                            "Tên miền này có phần đuôi giá rẻ, hay gặp trong link lừa đảo. Nhiều trang bình thường cũng dùng đuôi này, nên nếu đứng một mình thì đây chỉ là dấu hiệu yếu.")),
            Map.entry(
                    "FREE_HOSTING_PAGE",
                    new FindingCopy(
                            "Trang nằm trên dịch vụ tạo web miễn phí",
                            "Trang này nằm trên một dịch vụ mà ai cũng có thể tạo web miễn phí. Cái tên quen thuộc trong link là của dịch vụ, không phải của người viết trang. Nhiều trang bình thường cũng dùng dịch vụ này, nên nếu đứng một mình thì đây chỉ là dấu hiệu yếu.")),
            Map.entry(
                    "BRAND_ON_FREE_HOSTING",
                    new FindingCopy(
                            "Trang web miễn phí mang tên một thương hiệu",
                            "Trang này nằm trên dịch vụ tạo web miễn phí, nơi ai cũng tự đặt được tên trang, và tên trang có một thương hiệu quen thuộc. Các tổ chức thường dùng tên miền riêng. Điều này chưa chứng minh link có ý xấu, nhưng bạn hãy kiểm tra lại qua trang chính thức của thương hiệu.")),
            Map.entry(
                    "CHAT_OR_FORM_LINK",
                    new FindingCopy(
                            "Cuộc trò chuyện hoặc biểu mẫu mà ai cũng tạo được",
                            "Link này mở một cuộc trò chuyện, nhóm chat hoặc biểu mẫu trên một dịch vụ mà ai cũng có thể tạo với tên và ảnh tuỳ ý. Tên miền là của dịch vụ, nên không cho biết ai đứng sau link. Đừng đưa mật khẩu, mã OTP hoặc thông tin thẻ ở đó. Nhiều người bình thường cũng dùng link như vậy, nên nếu đứng một mình thì đây chỉ là dấu hiệu yếu.")),
            Map.entry(
                    "REPORTED_HOST",
                    new FindingCopy(
                            "Có trong danh sách web bị báo cáo lừa đảo",
                            "Địa chỉ này có trong Phishing.Database, một danh sách công khai do tình nguyện viên lập về các web bị báo cáo giả mạo. Danh sách có thể nhầm hoặc cũ: có web từng bị chiếm rồi đã được dọn sạch. Đừng nhập gì ở đó, hãy liên hệ nơi cần tìm qua kênh chính thức.")),
            Map.entry(
                    "RANDOM_LOOKING_DOMAIN",
                    new FindingCopy(
                            "Tên miền trông như được tạo ngẫu nhiên",
                            "Tên miền này trộn chữ và số theo cách ít người tự đặt. Những tên như vậy hay được tạo hàng loạt cho các trang chỉ tồn tại vài ngày, dù một số dịch vụ bình thường cũng dùng.")),
            Map.entry(
                    "SUSPICIOUS_REDIRECT_TARGET",
                    new FindingCopy(
                            "Trong link có một địa chỉ khác đáng ngờ",
                            "Link này chứa thêm một địa chỉ web mà nó có thể chuyển bạn tới, và địa chỉ đó có dấu hiệu đáng ngờ. Tên miền quen thuộc ở đầu không cho biết link sẽ dẫn tới đâu. Hãy kiểm tra riêng địa chỉ thứ hai để xem cụ thể.")),
            Map.entry(
                    "IMPERSONATION_WITH_LURE",
                    new FindingCopy(
                            "Mạo danh kèm yêu cầu nhạy cảm",
                            "Link này bắt chước một thương hiệu hoặc cơ quan nhà nước, đồng thời nhắc đến những việc mà trang lừa đảo hay yêu cầu, như đăng nhập, xác minh, thanh toán hoặc nhận thưởng. Hai dấu hiệu đi cùng nhau đáng lưu ý hơn từng dấu hiệu riêng lẻ, nhất là khi tên miền thuộc loại rẻ, miễn phí hoặc trông ngẫu nhiên. Điều này chưa chứng minh link có ý xấu, nhưng bạn đừng nhập thông tin ở đó.")),
            Map.entry(
                    "SUSPICIOUS_KEYWORDS",
                    new FindingCopy(
                            "Tên miền có từ ngữ nhạy cảm",
                            "Tên trong link có từ hay gặp ở trang giả, như đăng nhập, xác minh tài khoản, trúng thưởng hoặc hoàn tiền. Trang bình thường cũng có thể dùng những từ này, nên hãy xem tên miền đã đăng ký là của ai.")));

    /** How the brand rules word their evidence: the brand, its official domains and the kind of match. */
    private static final Pattern OFFICIAL_DOMAINS =
            Pattern.compile("(?<brand>.+) official domain\\(s\\): (?<domains>[^;]+)(?:; signal: (?<signal>.+))?");

    private static final Map<String, String> VIETNAMESE_SIGNALS = Map.of(
            "mistyped name", "tên bị viết sai",
            "jumbled letters", "các chữ trong tên bị đảo hoặc lặp",
            "hyphen-separated obfuscation", "tên bị ngắt bằng dấu gạch nối",
            "lookalike character", "có chữ trông giống chữ khác",
            "accented or foreign letter", "có chữ có dấu hoặc chữ nước ngoài",
            "Android package download", "tải về tệp .apk");

    private static final Map<String, String> VIETNAMESE_SCOPES = Map.of(
            "Host scope: public IP address", "Địa chỉ IP công khai",
            "Host scope: private IP address", "Địa chỉ của mạng nội bộ",
            "Host scope: loopback address", "Địa chỉ của chính máy bạn",
            "Host scope: link-local address", "Địa chỉ trong mạng tại chỗ",
            "Host scope: unique-local IPv6 address", "Địa chỉ IPv6 của mạng nội bộ",
            "Host scope: documentation address", "Địa chỉ chỉ dùng làm ví dụ",
            "Host scope: special-use address", "Địa chỉ dành cho mục đích đặc biệt");

    private FindingCopyLocalizer() {}

    /** Returns the stable rule catalog used for bounded history filters and insight titles. */
    public static Set<String> knownRuleIds() {
        return ENGLISH_TITLES.keySet();
    }

    /** Returns only backend-owned, non-interpolated title copy for an aggregate rule ID. */
    public static Optional<String> localizedTitle(String ruleId, ResponseLocale locale) {
        Objects.requireNonNull(ruleId, "ruleId");
        Objects.requireNonNull(locale, "locale");
        String englishTitle = ENGLISH_TITLES.get(ruleId);
        if (englishTitle == null) {
            return Optional.empty();
        }
        if (locale == ResponseLocale.VIETNAMESE) {
            return Optional.ofNullable(VIETNAMESE_COPY.get(ruleId))
                    .map(FindingCopy::title)
                    .or(() -> Optional.of(englishTitle));
        }
        return Optional.of(englishTitle);
    }

    /** Returns localized copy, falling back to the canonical English finding copy. */
    public static FindingCopy localize(
            String ruleId, String englishTitle, String englishExplanation, ResponseLocale locale) {
        Objects.requireNonNull(ruleId, "ruleId");
        Objects.requireNonNull(englishTitle, "englishTitle");
        Objects.requireNonNull(englishExplanation, "englishExplanation");
        Objects.requireNonNull(locale, "locale");

        if (locale == ResponseLocale.VIETNAMESE) {
            return VIETNAMESE_COPY.getOrDefault(ruleId, new FindingCopy(englishTitle, englishExplanation));
        }
        return new FindingCopy(englishTitle, englishExplanation);
    }

    /** Returns the rules' evidence in the reader's language; wording it does not know stays as it is. */
    public static String localizeEvidence(String evidence, ResponseLocale locale) {
        if (evidence == null || locale != ResponseLocale.VIETNAMESE) {
            return evidence;
        }
        Matcher official = OFFICIAL_DOMAINS.matcher(evidence);
        if (!official.matches()) {
            return VIETNAMESE_SCOPES.getOrDefault(evidence, evidence);
        }
        String text = "Tên miền chính thức của " + official.group("brand") + ": " + official.group("domains");
        String signal = official.group("signal");
        return signal == null ? text : text + ". Dấu hiệu: " + VIETNAMESE_SIGNALS.getOrDefault(signal, signal);
    }

    public record FindingCopy(String title, String explanation) {
        public FindingCopy {
            Objects.requireNonNull(title, "title");
            Objects.requireNonNull(explanation, "explanation");
        }
    }
}
