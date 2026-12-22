package com.lyanhkhoa.linksentry.scan.application;

import com.lyanhkhoa.linksentry.common.api.ResponseLocale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;

/**
 * Localizes only the static title and explanation copy owned by the server.
 *
 * <p>Rule findings remain English in the analysis domain and in history. This
 * catalog is deliberately keyed by stable rule ID and has no interpolation or
 * access to submitted URL text, so localization cannot echo attacker-controlled
 * URL components.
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
            Map.entry("KNOWN_URL_SHORTENER", "Link uses a URL-shortening service"),
            Map.entry("MISSING_HTTPS", "Connection is not encrypted"),
            Map.entry("PUNYCODE_HOST", "Domain name uses internationalised (Punycode) encoding"),
            Map.entry("SPECIAL_USE_OR_PRIVATE_HOST", "Address uses a private or special-use IP range"),
            Map.entry("FAKE_GOVERNMENT_DOMAIN", "Address imitates a Vietnamese government domain"),
            Map.entry("FAKE_VN_DOMAIN_ENDING", "Address only appears to end in .vn"),
            Map.entry("OFTEN_ABUSED_TLD", "Domain ending is often abused"),
            Map.entry("FREE_HOSTING_PAGE", "Page on a free website host"),
            Map.entry("BRAND_ON_FREE_HOSTING", "Free website page names a known brand"),
            Map.entry("CHAT_OR_FORM_LINK", "Chat or form that anyone can create"),
            Map.entry("RANDOM_LOOKING_DOMAIN", "Domain name looks randomly generated"),
            Map.entry("SUSPICIOUS_REDIRECT_TARGET", "Link carries another address with warning signs"),
            Map.entry("IMPERSONATION_WITH_LURE", "Imitated name combined with a sensitive request"),
            Map.entry("SUSPICIOUS_KEYWORDS", "Address uses a sensitive-sounding word"));

    private static final Map<String, FindingCopy> VIETNAMESE_COPY = Map.ofEntries(
            Map.entry(
                    "BRAND_DOMAIN_MISMATCH",
                    new FindingCopy(
                            "Tên máy chủ chứa tên thương hiệu nhưng không thuộc tên miền đã đăng ký cho thương hiệu đó",
                            "Địa chỉ này chứa tên của một thương hiệu đã biết, nhưng tên miền thực sự đăng ký cho liên kết không thuộc thương hiệu đó. Đây là kỹ thuật thường được dùng để giả mạo trang đăng nhập hoặc tài khoản của tổ chức đáng tin cậy. Điều này không chứng minh liên kết độc hại — tên thương hiệu có thể chỉ là trùng hợp — nhưng bạn nên xác minh trước khi nhập thông tin đăng nhập.")),
            Map.entry(
                    "BRAND_LOOKALIKE_HOSTNAME",
                    new FindingCopy(
                            "Tên máy chủ gần giống một thương hiệu đã biết",
                            "Một phần địa chỉ này gần giống tên của một thương hiệu đã biết — chẳng hạn như bị đổi một ký tự, thêm dấu, hoặc dùng ký tự trông giống từ bảng chữ cái khác — nhưng tên miền thực sự đăng ký cho liên kết không thuộc thương hiệu đó. Đây là kỹ thuật thường được dùng để giả mạo trang đăng nhập hoặc tài khoản của tổ chức đáng tin cậy. Điều này không chứng minh liên kết độc hại, nhưng bạn nên xác minh trước khi nhập thông tin đăng nhập.")),
            Map.entry(
                    "BRAND_IMPERSONATION_APK",
                    new FindingCopy(
                            "Giả mạo thương hiệu đi kèm gói ứng dụng Android",
                            "Địa chỉ này kết hợp tên thương hiệu đã biết với tải xuống một gói ứng dụng Android. Hãy xác minh qua kênh chính thức của tổ chức trước khi cài đặt bất kỳ thứ gì. Tín hiệu này không xác nhận liên kết độc hại.")),
            Map.entry(
                    "ENCODED_CHARACTERS",
                    new FindingCopy(
                            "Đường dẫn liên kết chứa ký tự được mã hóa",
                            "Một phần đường dẫn của địa chỉ này được mã hóa phần trăm thay vì hiển thị dưới dạng văn bản thông thường. Điều này thường vô hại, nhưng cũng có thể được dùng để che giấu các ký tự đáng ngờ khi nhìn nhanh.")),
            Map.entry(
                    "EXCESSIVE_SUBDOMAINS",
                    new FindingCopy(
                            "Cấu trúc tên miền con sâu bất thường",
                            "Tên máy chủ có nhiều cấp tên miền con hơn dự kiến. Kỹ thuật này đôi khi được dùng để làm cho một tên miền không đáng tin trông giống thương hiệu đáng tin bằng cách đẩy tên miền đăng ký thực sự ra xa hơn trong địa chỉ.")),
            Map.entry(
                    "EXCESSIVE_URL_LENGTH",
                    new FindingCopy(
                            "Liên kết dài bất thường",
                            "Liên kết này dài hơn nhiều so với địa chỉ web thông thường. Độ dài quá mức đôi khi được dùng để che giấu đích thực sự hoặc chôn chi tiết đáng ngờ ở nơi khó nhận thấy.")),
            Map.entry(
                    "IP_LITERAL_HOST",
                    new FindingCopy(
                            "Địa chỉ dùng IP thô thay vì tên miền",
                            "Liên kết này trỏ trực tiếp đến một địa chỉ mạng dạng số thay vì một website có tên. Dịch vụ hợp pháp hầu như luôn được truy cập bằng tên; một địa chỉ trơ có thể che giấu đơn vị thực sự vận hành trang web.")),
            Map.entry(
                    "KNOWN_URL_SHORTENER",
                    new FindingCopy(
                            "Liên kết dùng dịch vụ rút gọn URL",
                            "Địa chỉ này thuộc một dịch vụ rút gọn liên kết, dịch vụ này che giấu đích thực sự cho đến khi liên kết được mở. Dịch vụ rút gọn được sử dụng hợp pháp rộng rãi, nhưng đặc điểm này cũng khiến chúng thường được dùng để che giấu đích độc hại.")),
            Map.entry(
                    "MISSING_HTTPS",
                    new FindingCopy(
                            "Kết nối không được mã hóa",
                            "Liên kết này dùng HTTP thay vì HTTPS, vì vậy dữ liệu gửi đến hoặc nhận từ trang web không được mã hóa. Bất kỳ ai trên cùng mạng cũng có thể đọc hoặc thay đổi dữ liệu, kể cả mật khẩu hay thông tin nhạy cảm khác.")),
            Map.entry(
                    "PUNYCODE_HOST",
                    new FindingCopy(
                            "Tên miền dùng mã hóa quốc tế (Punycode)",
                            "Một phần địa chỉ này được mã hóa để biểu diễn các ký tự ngoài bảng chữ cái Latin. Cách mã hóa này cho phép tên miền trông giống thương hiệu đáng tin bằng các ký tự gần giống, nên cần được kiểm tra kỹ hơn dù đôi khi được sử dụng hợp pháp.")),
            Map.entry(
                    "SPECIAL_USE_OR_PRIVATE_HOST",
                    new FindingCopy(
                            "Địa chỉ dùng dải IP riêng hoặc dành cho mục đích đặc biệt",
                            "Liên kết này trỏ trực tiếp đến một địa chỉ dành cho mạng riêng, máy cục bộ, tài liệu hoặc mục đích đặc biệt khác. Đây không phải địa chỉ website công cộng thông thường và cần được xác minh thêm.")),
            Map.entry(
                    "FAKE_GOVERNMENT_DOMAIN",
                    new FindingCopy(
                            "Địa chỉ bắt chước tên miền cơ quan nhà nước",
                            "Địa chỉ này có chữ \"gov\" và dấu hiệu của cơ quan nhà nước Việt Nam, nhưng không được đăng ký dưới đuôi .gov.vn, là đuôi chỉ dành cho cơ quan nhà nước Việt Nam. Điều này không chứng minh liên kết độc hại, nhưng bạn nên kiểm tra lại qua trang .gov.vn của cơ quan đó trước.")),
            Map.entry(
                    "FAKE_VN_DOMAIN_ENDING",
                    new FindingCopy(
                            "Địa chỉ chỉ trông như có đuôi .vn",
                            "Tên miền đã đăng ký của địa chỉ này bắt đầu bằng \"vn-\", nên phần đứng trước trông giống một địa chỉ .vn của Việt Nam nhưng không phải. Các liên kết lừa đảo hay dùng cách viết này. Điều này không chứng minh liên kết độc hại, nhưng bạn nên tự gõ địa chỉ chính thức của tổ chức đó.")),
            Map.entry(
                    "OFTEN_ABUSED_TLD",
                    new FindingCopy(
                            "Đuôi tên miền hay bị lạm dụng",
                            "Địa chỉ này dùng một đuôi tên miền có giá đăng ký rẻ và hay gặp trong các liên kết lừa đảo. Nhiều trang bình thường cũng dùng đuôi này, nên nếu đứng một mình thì đây chỉ là tín hiệu yếu.")),
            Map.entry(
                    "FREE_HOSTING_PAGE",
                    new FindingCopy(
                            "Trang nằm trên dịch vụ tạo web miễn phí",
                            "Trang này nằm trên một dịch vụ mà ai cũng có thể tạo web miễn phí, nên cái tên quen thuộc trong địa chỉ là của dịch vụ, không phải của người viết trang. Nhiều trang bình thường cũng dùng dịch vụ này, nên nếu đứng một mình thì đây chỉ là tín hiệu yếu.")),
            Map.entry(
                    "BRAND_ON_FREE_HOSTING",
                    new FindingCopy(
                            "Trang web miễn phí mang tên một thương hiệu",
                            "Trang này nằm trên dịch vụ tạo web miễn phí, nơi ai cũng có thể tự đặt tên trang, và tên trang có chứa một thương hiệu đã biết. Các tổ chức thường dùng tên miền riêng của mình. Điều này không chứng minh liên kết độc hại, nhưng bạn nên kiểm tra lại qua tên miền chính thức của thương hiệu trước.")),
            Map.entry(
                    "CHAT_OR_FORM_LINK",
                    new FindingCopy(
                            "Cuộc trò chuyện hoặc biểu mẫu mà ai cũng tạo được",
                            "Link này mở một cuộc trò chuyện, nhóm chat hoặc biểu mẫu trên một dịch vụ mà ai cũng có thể tạo với tên và ảnh tuỳ ý. Tên miền là của dịch vụ, nên không cho biết ai đứng sau link. Đừng đưa mật khẩu, mã OTP hoặc thông tin thẻ ở đó. Nhiều người bình thường cũng dùng link như vậy, nên nếu đứng một mình thì đây chỉ là tín hiệu yếu.")),
            Map.entry(
                    "RANDOM_LOOKING_DOMAIN",
                    new FindingCopy(
                            "Tên miền trông như được tạo ngẫu nhiên",
                            "Tên miền đã đăng ký trộn chữ và số theo cách ít người tự đặt. Những tên như vậy hay được tạo hàng loạt cho các trang tồn tại ngắn ngày, dù một số dịch vụ bình thường cũng dùng.")),
            Map.entry(
                    "SUSPICIOUS_REDIRECT_TARGET",
                    new FindingCopy(
                            "Liên kết mang theo một địa chỉ khác có dấu hiệu đáng ngờ",
                            "Liên kết này chứa một địa chỉ web thứ hai mà nó có thể chuyển bạn tới, và địa chỉ đó có dấu hiệu đáng ngờ. Tên miền đầu tiên quen thuộc không cho biết liên kết sẽ dẫn đến đâu. Hãy quét riêng địa chỉ thứ hai để xem cụ thể.")),
            Map.entry(
                    "IMPERSONATION_WITH_LURE",
                    new FindingCopy(
                            "Mạo danh kèm yêu cầu nhạy cảm",
                            "Địa chỉ này bắt chước một thương hiệu hoặc cơ quan nhà nước, đồng thời nhắc đến những việc mà trang lừa đảo hay yêu cầu, như đăng nhập, xác minh, thanh toán hoặc nhận thưởng. Hai dấu hiệu đi cùng nhau đáng lưu ý hơn từng dấu hiệu riêng lẻ, và càng đáng lưu ý khi địa chỉ thuộc loại rẻ, miễn phí hoặc trông ngẫu nhiên. Điều này không chứng minh liên kết độc hại, nhưng bạn đừng nhập thông tin ở đó.")),
            Map.entry(
                    "SUSPICIOUS_KEYWORDS",
                    new FindingCopy(
                            "Địa chỉ chứa từ ngữ nhạy cảm",
                            "Tên máy chủ chứa một từ hoặc cụm từ thường được dùng để giả mạo trang đăng nhập, xác minh tài khoản, trúng thưởng hoặc hoàn tiền. Những từ này cũng có thể xuất hiện ở trang hợp pháp, nên bạn hãy kiểm tra tên miền đã đăng ký thuộc về ai.")));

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

    public record FindingCopy(String title, String explanation) {
        public FindingCopy {
            Objects.requireNonNull(title, "title");
            Objects.requireNonNull(explanation, "explanation");
        }
    }
}
