package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.DomainFeatures;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.Arrays;
import java.util.List;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Stream;

/**
 * Flags a hostname that names a known brand but is not registered to that brand.
 *
 * <p>Example: {@code login.vietcombank.com.vn.evil-domain.xyz} contains the token
 * {@code vietcombank} in its subdomain chain, but its registrable domain is
 * {@code evil-domain.xyz} — not one of Vietcombank's configured official domains.
 * That mismatch is the signal; the token appearing in a subdomain of an official
 * domain (or as the registrable domain itself) is not.
 *
 * <p>Only {@link NormalizedUrl#asciiHost()} is inspected — via {@link
 * NormalizedUrl#domainFeatures()}'s precomputed exact host tokens (split on
 * {@code .} and {@code -}) — and compared for exact matches against each
 * {@link Brand}'s curated tokens. The path, query, fragment, credentials, DNS,
 * page content, redirects and network data are never consulted — see
 * {@code docs/SECURITY_BOUNDARY.md}.
 *
 * <p>A brand's {@link Brand#shortNames()} belong to other organisations too, so one
 * counts only on an often-abused domain ending or beside a bait word in its own label:
 * {@code tcb-otp.com} names Techcombank, {@code tcb-bank.com.tw} does not. Those that nobody else
 * registers, {@link Brand#wholeNames()}, also count when they are the whole registered name, and the
 * long ones anywhere in it: {@code getinstagramhelp.com}. On a free host {@link BrandOnFreeHostingRule}
 * reads those.
 *
 * <p>A brand name joined to other characters, as in {@code vnpay01.com}, is read by
 * {@link FusedBrandName}.
 *
 * <p>When several configured brands match, exactly one is chosen — the first, in
 * {@link BrandRegistry} order, whose token matched — and only that brand's domains
 * are compared. This rule never contributes more than one finding.
 */
public final class BrandDomainMismatchRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "BRAND_DOMAIN_MISMATCH";

    /** Strong signal: a named brand token paired with a domain that brand does not control. */
    private static final Severity SEVERITY = Severity.HIGH;

    private static final int POINTS = 30;

    /** What a copy of a site's address adds to the name: "www-roblox.com", "wvw-roblox.com", "robloxapp.info". */
    private static final Pattern ADDRESS_PREFIX = Pattern.compile("^(?:h?[wv]{2,7}|m|my|app|web|get)-?");

    private static final Pattern ADDRESS_SUFFIX = Pattern.compile("-?(?:app|web|online|official|com)$");

    /**
     * Busy names to leave alone; none is on the public list of reported hosts. Most look like the brand's own,
     * though no page of the brand says so, and are therefore not called official: msign.sacombank.com has the
     * name of Sacombank's app mSign, the servers under roblox.vn are named as Roblox names its own,
     * cdninstagram.com serves the pictures on instagram.com, and Facebook began as thefacebook.com. The last five
     * are of someone else: the basketball league of Spain, a shop in Taiwan, a wiki program, a research institute
     * in Belgium and a news site.
     */
    private static final Set<String> LEFT_ALONE =
            Set.of(
                    "sacombank.com",
                    "vnpost.com.vn",
                    "zadn.vn",
                    "zalo.video",
                    "zdn.vn",
                    "roblox.vn",
                    "roblox.net",
                    "cdninstagram.com",
                    "facebook.com.br",
                    "facebook.de",
                    "thefacebook.com",
                    "microsoftrewards.com",
                    "s-microsoft.com",
                    "gpubgm.com",
                    "pubg.io",
                    "shopee.com.ar",
                    "shopee.com.co",
                    "shopee.com.mx",
                    "shopee.io",
                    "shopeemobile.com",
                    "tiktok-minis.com",
                    "tiktok-minis.eu",
                    "tiktok-minis.us",
                    "tiktok-row.net",
                    "tiktok-row.org",
                    "tiktokcdn-eu.com",
                    "tiktokcdn-us.com",
                    "tiktokshopglobalselling.com",
                    "tiktokshops.eu",
                    "tiktokshops.us",
                    "airbnb.net",
                    "hsbcnet.com",
                    "binance.bh",
                    "binance.cloud",
                    "binance.info",
                    "binance.me",
                    "binance.org",
                    "binance.us",
                    "binance.vision",
                    "acb.com",
                    "momo.com.tw",
                    "tiki.org",
                    "vib.be",
                    "whats-on-netflix.com");

    /**
     * Services for links into an app or to a partner's shop, where a firm picks its name once: "mbbank.onelink.me".
     * Of 393,000 reported hosts none has the whole name of a brand in front of one of them. That such a link hides
     * where it leads is for {@link KnownUrlShortenerRule} to say.
     */
    private static final Pattern APP_LINK =
            Pattern.compile("([a-z0-9]+)\\.(?:onelink\\.me|go\\.link|sng\\.link|app\\.link|prf\\.hn|sjv\\.io)");

    /** OpenAI's own host for the pages that people make with ChatGPT. */
    private static final String CHATGPT_SITES = ".chatgpt.site";

    private static final String OPENAI = "openai";

    /** HSBC has one in most countries: "hsbc.fr", "hsbc.com.au", "hsbc.bank.in". */
    private static final Pattern HSBC_OF_A_COUNTRY = Pattern.compile("hsbc\\.(?:(?:com?|bank)\\.)?[a-z]{2}");

    /** Shorter whole names are part of others, as "icloud" is of "alicloud". */
    private static final int MIN_LENGTH_INSIDE_A_NAME = 8;

    private static final int MIN_LENGTH_IN_FRONT = 5;

    /**
     * Names that open many addresses with nothing to hide: words, places, the police of a province
     * ("congan.example.gov.vn"), a firm's own mail ("outlook.example.com") or its chat group.
     */
    private static final Set<String> COMMON_IN_FRONT =
            Set.of(
                    "booking",
                    "cellphones",
                    "congan",
                    "coopbank",
                    "discord",
                    "epass",
                    "kraken",
                    "ledger",
                    "longchau",
                    "outlook",
                    "phuongtrang",
                    "toaan",
                    "vksnd");

    /**
     * Hosts that put the name of a customer or a topic in front: the wiki "roblox.fandom.com", the machines
     * of a content network. Schools teach "steam". Amazon's shop in Belgium is amazon.com.be.
     */
    private static final Pattern NAMES_ITS_CUSTOMERS =
            Pattern.compile(
                    "(?:^|.*\\.)(?:fandom\\.com|zendesk\\.com|onelink\\.me|statuspage\\.io|webex\\.com|slack\\.com"
                            + "|stackexchange\\.com|sharepoint\\.com|zoom\\.us|goo\\.gl|ntp\\.org|box\\.com"
                            + "|canva\\.com|azure\\.com|fbcdn\\.net|com\\.be|yahoo\\.com|office\\.de|live\\.net"
                            + "|(?:edu|ac|gov)(?:\\.[a-z]{2})?"
                            + "|(?:edgekey|edgesuite|akadns|akamaized|akamaihd|fastly|cloudflare)\\.net)$");

    /** Short names that are ordinary words, so that words such as "secure" say nothing beside them. */
    private static final Set<String> ORDINARY_WORDS = Set.of("booking");

    /** A word for a person, as in "instagrammers-gourmet.com". */
    private static final String INSTAGRAMMER = "instagrammer";

    /** A page here belongs to the GitHub account of the same name, and the brands hold theirs. */
    private static final String GITHUB_PAGES = ".github.io";

    private static final String TITLE = "Hostname names a brand it is not registered to";

    private static final String EXPLANATION =
            "This address contains the name of a known brand, but the domain actually "
                    + "registered for this link does not belong to that brand. This is a common "
                    + "technique for impersonating a trusted organisation's login or account pages. "
                    + "This does not prove the link is malicious — the brand name may be an "
                    + "unrelated coincidence — but it is worth verifying before entering any "
                    + "credentials.";

    private final BrandRegistry registry;
    private final AnalysisRule abusedTld;
    private final LureWords lures;
    private final FusedBrandName fusedNames;
    private final AnalysisRule freeHosting;

    /**
     * @param abusedTld reports a domain ending that is cheap to register
     * @param lures     words that ask for something sensitive, see {@link LureWords}
     * @param fusedNames finds a brand name joined to other characters
     * @param freeHosting reports a page whose name anyone picks for free
     */
    public BrandDomainMismatchRule(
            BrandRegistry registry,
            AnalysisRule abusedTld,
            List<String> lures,
            FusedBrandName fusedNames,
            AnalysisRule freeHosting) {
        this.registry = Objects.requireNonNull(registry, "registry");
        this.abusedTld = Objects.requireNonNull(abusedTld, "abusedTld");
        this.lures = new LureWords(lures);
        this.fusedNames = Objects.requireNonNull(fusedNames, "fusedNames");
        this.freeHosting = Objects.requireNonNull(freeHosting, "freeHosting");
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");

        String registrableDomain = url.registrableDomain();
        if (registrableDomain == null || registry.isOfficialDomain(registrableDomain)
                || LEFT_ALONE.contains(registrableDomain)
                || HSBC_OF_A_COUNTRY.matcher(registrableDomain).matches()) {
            return Optional.empty();
        }

        for (Brand brand : registry.brands()) {
            if (isOwnPlace(url.asciiHost(), brand) || !names(url, brand)) {
                continue;
            }
            String evidence = brand.displayName() + " official domain(s): "
                    + brand.mainDomains();
            return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION, evidence));
        }

        return Optional.empty();
    }

    /** Whether the name in the address is there because the brand's own service, or its own link, has it. */
    private static boolean isOwnPlace(String host, Brand brand) {
        if (host.endsWith(CHATGPT_SITES)) {
            return brand.id().equals(OPENAI);
        }
        Matcher appLink = APP_LINK.matcher(host);
        return appLink.matches()
                && (brand.tokens().contains(appLink.group(1)) || brand.shortNames().contains(appLink.group(1)));
    }

    /** Scam pages are numbered: "freefire211136633". */
    private static String withoutLastDigits(String part) {
        return part.replaceFirst("[0-9]+$", "");
    }

    private boolean isWholeName(NormalizedUrl url, Brand brand) {
        String registrableDomain = url.registrableDomain();
        if (brand.wholeNames().isEmpty() || registrableDomain.endsWith(GITHUB_PAGES)) {
            return false;
        }
        String name = registrableDomain.substring(0, registrableDomain.indexOf('.'));
        String withoutOrdinaryWord = name.replace(INSTAGRAMMER, "");
        if (brand.wholeNames().stream()
                        .anyMatch(whole ->
                                whole.length() >= MIN_LENGTH_INSIDE_A_NAME && withoutOrdinaryWord.contains(whole))
                && freeHosting.analyze(url).isEmpty()) {
            return true;
        }
        String withoutPrefix = ADDRESS_PREFIX.matcher(name).replaceFirst("");
        return Stream.of(name, withoutPrefix)
                .flatMap(text -> Stream.of(text, ADDRESS_SUFFIX.matcher(text).replaceFirst("")))
                .anyMatch(brand.wholeNames()::contains);
    }

    /**
     * Whether a part of the registered name other than the short name is one of the words that count
     * when joined to a brand: "binance-gift.com". Any hotel may write "secure-hotel-booking.com".
     */
    private boolean hasBaitBeside(String label, Brand brand) {
        List<String> parts = List.of(label.split("-"));
        return parts.stream()
                        .map(BrandDomainMismatchRule::withoutLastDigits)
                        .anyMatch(part -> brand.shortNames().contains(part) && !ORDINARY_WORDS.contains(part))
                && parts.stream()
                        .filter(part -> !brand.shortNames().contains(withoutLastDigits(part)))
                        .anyMatch(fusedNames::standsBesideBait);
    }

    /**
     * Whether the address opens with a short name although the domain is another's: "icloud.find-lost.com",
     * "www.amazon.co.jp.example.cn". Shorter names, such as "tcb", stand there for too many other things.
     */
    private static boolean opensWithName(NormalizedUrl url, Brand brand) {
        List<String> inFront = url.subdomains();
        int first = !inFront.isEmpty() && inFront.getFirst().equals("www") ? 1 : 0;
        return inFront.size() > first
                && inFront.get(first).length() >= MIN_LENGTH_IN_FRONT
                && brand.shortNames().contains(inFront.get(first))
                && !COMMON_IN_FRONT.contains(inFront.get(first))
                && !NAMES_ITS_CUSTOMERS.matcher(url.registrableDomain()).matches();
    }

    private static boolean hasAlias(DomainFeatures host, Brand brand) {
        return !brand.aliases().isEmpty()
                && host.hostTokens().stream()
                        .map(BrandDomainMismatchRule::withoutLastDigits)
                        .anyMatch(brand.aliases()::contains);
    }

    private boolean names(NormalizedUrl url, Brand brand) {
        DomainFeatures host = url.domainFeatures();
        if (brand.tokens().stream().anyMatch(host.hostTokens()::contains)
                || hasAlias(host, brand)
                || fusedNames.isIn(url, brand)
                || opensWithName(url, brand)
                || isWholeName(url, brand)) {
            return true;
        }
        return host.labels().stream()
                .map(DomainFeatures.Label::value)
                .filter(label -> Arrays.stream(label.split("-")).map(BrandDomainMismatchRule::withoutLastDigits)
                        .anyMatch(brand.shortNames()::contains))
                .anyMatch(label -> lures.appearIn(label)
                        || abusedTld.analyze(url).isPresent()
                        || (url.registrableDomain().startsWith(label + ".") && hasBaitBeside(label, brand)));
    }
}
