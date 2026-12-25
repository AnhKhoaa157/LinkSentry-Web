package com.lyanhkhoa.linksentry.analysis;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.DefaultUrlAnalyzer;
import com.lyanhkhoa.linksentry.analysis.domain.UrlAnalyzer;
import com.lyanhkhoa.linksentry.analysis.normalization.DefaultUrlNormalizer;
import com.lyanhkhoa.linksentry.analysis.rules.Brand;
import com.lyanhkhoa.linksentry.analysis.rules.BrandDomainMismatchRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandImpersonationApkRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandLookalikeRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandOnFreeHostingRule;
import com.lyanhkhoa.linksentry.analysis.rules.BrandRegistry;
import com.lyanhkhoa.linksentry.analysis.rules.ChatOrFormLinkRule;
import com.lyanhkhoa.linksentry.analysis.rules.EncodedCharactersRule;
import com.lyanhkhoa.linksentry.analysis.rules.ExcessiveSubdomainsRule;
import com.lyanhkhoa.linksentry.analysis.rules.ExcessiveUrlLengthRule;
import com.lyanhkhoa.linksentry.analysis.rules.FakeGovernmentDomainRule;
import com.lyanhkhoa.linksentry.analysis.rules.FakeVnDomainEndingRule;
import com.lyanhkhoa.linksentry.analysis.rules.FreeHostingPageRule;
import com.lyanhkhoa.linksentry.analysis.rules.FusedBrandName;
import com.lyanhkhoa.linksentry.analysis.rules.ImpersonationWithLureRule;
import com.lyanhkhoa.linksentry.analysis.rules.IpLiteralHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.KnownUrlShortenerRule;
import com.lyanhkhoa.linksentry.analysis.rules.MissingHttpsRule;
import com.lyanhkhoa.linksentry.analysis.rules.OftenAbusedTldRule;
import com.lyanhkhoa.linksentry.analysis.rules.PunycodeHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.RandomLookingDomainRule;
import com.lyanhkhoa.linksentry.analysis.rules.ReportedHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.SpecialUseOrPrivateHostRule;
import com.lyanhkhoa.linksentry.analysis.rules.SuspiciousKeywordsRule;
import com.lyanhkhoa.linksentry.analysis.rules.SuspiciousRedirectTargetRule;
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
                    "cutt.ly", "shorturl.at", "rb.gy", "bom.to", "bom.so", "by.com.vn", "megaurl.in", "s.id", "tiny.cc", "t.ly",
                    "lnkd.in", "tr.ee", "short.gy", "dub.sh", "clck.ru", "vk.cc", "shorturl.asia", "goo.su",
                    "surl.li", "ouo.io", "v.gd", "gg.gg", "u.to", "qrco.de", "n9.cl");

    private static final List<String> SCAM_PHRASES =
            List.of("xac-minh", "nap-the", "trung-thuong", "hoan-tien", "phat-nguoi", "nhan-qua", "khoa-tai-khoan");
    private static final List<String> TRUSTED_DOMAINS =
            List.of("gov.vn", "edu.vn", "napthe.vn", "google.com", "microsoft.com", "microsoftonline.com", "live.com",
                    "apple.com", "icloud.com", "amazon.com", "yahoo.com", "facebook.com", "github.com",
                    "vietnamairlines.com");
    private static final List<String> AGENCY_TOKENS =
            List.of("dichvucong", "vneid", "bocongan", "congan", "csgt", "bhxh", "baohiemxahoi", "vssid", "chinhphu",
                    "gdt", "thuedientu", "tongcucthue", "cucthue", "sbv", "nganhangnhanuoc", "toaan", "vienkiemsat",
                    "vksnd");
    private static final List<String> NUMBERED_NAME_WORDS = List.of(
            "support", "help", "review", "protec", "safety", "secur", "account", "business",
            "confirm", "verif", "complian", "appeal", "recover", "information", "invoice",
            "payment", "page", "login", "market", "item", "offer", "delivery", "booking", "checkin",
            "transaction", "refund", "identity", "copyright", "contact", "violation", "update",
            "case", "ticket", "order", "hotro", "xacnhan", "xacminh", "kiemtra", "thongbao",
            "khieunai", "xetduyet", "dinhdanh");

    private static final List<String> NAME_PHRASES = List.of(
            ("nop-thue,hoan-thue,tro-cap,binh-chon,dinh-danh,kich-hoat,thuong-tet,nop-phat,giai-ngan,viec-nhe,"
                    + "rut-tien,nhan-tien,truy-linh,xac-nhan,nhan-thuong,phi-ship,"
                    + "cap-nhat-cccd,cap-nhat-can-cuoc,cap-nhat-tai-khoan,cap-nhat-thong-tin,cap-nhat-sinh-trac,"
                    + "giao-lai-hang,huy-giao-dich,nang-hang-the-tin,bao-mat-tai-khoan,bao-mat-ngan-hang,"
                    + "nhan-luong-huu,chi-tra-luong-huu,quyen-gop-bao-lu,nhan-ho-tro")
                    .split(","));

    private static final List<String> FREE_PAGE_WORDS = List.of(
            "login", "logins", "signin", "sign-in", "logon", "verify", "verified", "verification",
            "account", "accounts", "secure", "confirm", "appeal", "appeals", "violation",
            "violations", "restriction", "restrictions", "restricted", "copyright", "blue-badge",
            "webmail", "mailbox", "recovery", "suspended", "suspension", "unlock", "refund",
            "airdrop", "giveaway", "billing", "banking", "claim");

    private static final List<String> FREE_HOSTS = List.of(
            ("pages.dev,workers.dev,vercel.app,netlify.app,github.io,gitlab.io,web.app,firebaseapp.com,weebly.com,wixsite.com,"
                            + "blogspot.com,wordpress.com,herokuapp.com,onrender.com,glitch.me,webflow.io,framer.app,surge.sh,000webhostapp.com,godaddysites.com,notion.site,carrd.co,"
                            + "trycloudflare.com,ngrok-free.app,ngrok-free.dev,ngrok.app,ngrok.io,r2.dev,web.core.windows.net,dweb.link,replit.app,repl.co,lovable.app,gitbook.io,mystrikingly.com,square.site,wixstudio.com,site123.me,myfreesites.net,jimdosite.com,jimdofree.com,infinityfreeapp.com,great-site.net,rf.gd,epizy.com,byethost.com,webcindario.com,altervista.org,duckdns.org,edgeone.app,webnode.page,canva.site,chatgpt.site,framer.website,fly.dev,hf.space,bubbleapps.io,softr.app,manus.space"
                            + ",weeblysite.com,appspot.com,xsph.ru,swtest.ru,pantheonsite.io,yolasite.com,nftstorage.link,typedream.app,amplifyapp.com,replit.dev,co.vu,cu.ma,zya.me,unaux.com,atwebpages.com,x10.mx,fleek.co,infura-ipfs.io,cf-ipfs.com,ic0.app,brizy.site,webwave.dev,ubpages.com,csb.app,codeanyapp.com,azurestaticapps.net,ondigitalocean.app,cleverapps.io,bitbucket.io,serveo.net,loca.lt,webador.com,figma.site,base44.app,bolt.host,start.page,ddns.net,hopto.org,sytes.net,zapto.org,myvnc.com,servehttp.com,serveirc.com,redirectme.net,serveftp.com,myftp.biz,myftp.org,dynv6.net,crabdance.com,mooo.com,zyns.com,zzux.com,jkub.com,dumb1.com,plesk.page,cprapid.com,ewp.live,w3s.link,tmweb.ru,tw1.ru,usrfiles.com,filesusr.com,liveblog365.com,iceiy.com,hstn.me")
                    .split(","));
    private static final List<String> FREE_PATH_HOSTS = List.of("sites.google.com", "telegra.ph", "storage.googleapis.com", "s3.amazonaws.com", "ipfs.io");
    private static final List<String> CHAT_OR_FORM = List.of(
            ("t.me,.t.me,telegram.me,zalo.me,m.me,wa.me,chat.whatsapp.com,discord.gg,discord.com/invite,signal.me,"
                    + "signal.group,docs.google.com/forms,forms.gle,forms.office.com,forms.cloud.microsoft,form.jotform.com,.typeform.com,tally.so/r")
                    .split(","));
    private static final List<String> LURES = List.of(
            ("login,log-in,signin,sign-in,verify,otp,dang-nhap,xac-minh,xac-thuc,cap-nhat,khoa-tai-khoan,"
                    + "thanh-toan,phi-ship,phat-nguoi,nap-the,hoan-tien,trung-thuong,nhan-qua,binh-chon,"
                    + "doi-diem,diem-thuong,reward,rewards,priority,find-my,"
                    + "activate,kich-hoat,airdrop,claim,restore,recovery,tuyen-dung,viec-lam,"
                    + "su-kien,vong-quay,kim-cuong,thanh-vien,member,membership,event,redeem,giveaway,diamond")
                    .split(","));
    private static final List<String> FUSED_WORDS = List.of(
            "quoc-gia", "ngan-hang", "dich-vu", "cong-an", "dien-luc", "dau-tu", "tang-truong", "lucky", "khuyen-mai", "uu-dai", "qua-tang", "tri-an", "ho-tro", "cskh", "khach-hang", "khach-san",
            "vay-tien", "tin-dung", "ke-khai", "cong-thong-tin", "dich-vu-cong", "wallet", "freefire", "lien-quan",
            "mall", "seller", "wholesale", "suite", "update", "security", "secure", "support", "account", "check");
    private static final List<String> ABUSED_TLDS =
            List.of("top", "xyz", "icu", "vip", "club", "cyou", "sbs", "cfd", "buzz", "lat", "bond", "xin", "win", "bid", "loan",
                    "tk", "ml", "ga", "cf", "gq", "click", "support", "help", "bar", "casa", "monster");

    // Mirrors application.yml's linksentry.brands.entries defaults, in configured
    // order — order is significant for the multi-brand tie-break both brand rules
    // apply.
    private static final Brand VIETCOMBANK =
            new Brand(
                    "vietcombank",
                    "Vietcombank",
                    List.of("vietcombank", "vcbdigibank", "vcb"),
                    List.of("vietcom"),
                    List.of("vietcombank.com.vn"),
                    2);
    private static final Brand TECHCOMBANK =
            new Brand(
                    "techcombank",
                    "Techcombank",
                    List.of("techcombank"),
                    List.of("techcom", "tcb"),
                    List.of("techcombank.com.vn", "techcombank.com"),
                    2);
    private static final Brand BIDV = new Brand("bidv", "BIDV", List.of("bidv"), List.of("bidv.com.vn"));
    private static final Brand VIETINBANK =
            new Brand(
                    "vietinbank", "VietinBank", List.of("vietinbank"), List.of("vietin", "vtb"), List.of("vietinbank.vn"), 1);
    private static final Brand AGRIBANK =
            new Brand("agribank", "Agribank", List.of("agribank"), List.of("agribank.com.vn"));
    private static final Brand ACB = new Brand("acb", "ACB", List.of("acb"), List.of("acb.com.vn"));
    private static final Brand SACOMBANK =
            new Brand(
                    "sacombank",
                    "Sacombank",
                    List.of("sacombank", "isacombank", "sacombankpay"),
                    List.of("stb"),
                    List.of("sacombank.com.vn", "isacombank.com.vn"),
                    1);
    private static final Brand MOMO = new Brand("momo", "MoMo", List.of("momo"), List.of("momo.vn"));
    private static final Brand SHOPEE = new Brand(
            "shopee",
            "Shopee",
            List.of("shopee"),
            List.of("spx"),
            List.of("shopee.vn", "shopee.com", "shope.ee", "shopee.sg", "shopee.com.my", "shopee.co.th", "shopee.ph", "shopee.co.id", "shopee.tw", "shopee.com.br", "spx.vn"),
            1);
    private static final Brand TIKI = new Brand("tiki", "Tiki", List.of("tiki"), List.of("tiki.vn"));

    private static final List<Brand> ADDED_BRANDS = List.of(
            new Brand("mbbank", "MB Bank", List.of("mbbank"), List.of("mbb"), List.of("mbbank.com.vn"), 0),
            new Brand("vpbank", "VPBank", List.of("vpbank"), List.of("vpb"), List.of("vpbank.com.vn"), 0),
            new Brand("vneid", "VNeID", List.of("vneid"), List.of(), List.of("gov.vn"), 1, true),
            new Brand("dichvucong", "Cổng Dịch vụ công", List.of("dichvucong", "dvcqg", "congdichvucong"), List.of("gov.vn")),
            new Brand("csgt", "Cục Cảnh sát giao thông", List.of("csgt", "canhsatgiaothong"), List.of("csgt.vn", "gov.vn")),
            new Brand("bhxh", "Bảo hiểm xã hội Việt Nam", List.of("bhxh", "vssid", "baohiemxahoi"), List.of("gov.vn")),
            new Brand(
                    "evn",
                    "EVN",
                    List.of("evn", "evnspc", "evnhcmc", "evnhanoi", "evnnpc", "evncpc"),
                    List.of("evn.com.vn", "evnspc.vn", "evnhcmc.vn", "evnhanoi.vn", "npc.com.vn", "cpc.vn")),
            new Brand("zalo", "Zalo", List.of("zalo"), List.of("zalo.me", "zalo.vn", "zalo.ai")),
            new Brand("facebook", "Facebook", List.of("facebook", "metaappeal", "metaforbusiness", "metabusiness", "businessmeta", "metasupport", "metaverified", "metapageappeal"), List.of("facebook.com", "fb.com", "facebook.net", "fbcdn.net", "meta.com")),
            new Brand("garena", "Garena", List.of("garena"), List.of("lienquan", "freefire"), List.of("garena.vn", "garena.com", "garena.sg", "garena.co.id", "garena.ph", "garena.tw", "napthe.vn", "garenanow.com", "freefiremobile.com"), 1),
            new Brand("lazada", "Lazada", List.of("lazada"), List.of("lazada.vn", "lazada.com", "lazada.sg", "lazada.co.th", "lazada.com.my", "lazada.com.ph", "lazada.co.id")),
            new Brand("ghtk", "Giao Hàng Tiết Kiệm", List.of("ghtk", "giaohangtietkiem"), List.of(), List.of("ghtk.vn", "giaohangtietkiem.vn"), 1, true),
            new Brand("hdbank", "HDBank", List.of("hdbank"), List.of("hdb"), List.of("hdbank.com.vn", "hdbank.vn"), 0),
            new Brand("tpbank", "TPBank", List.of("tpbank"), List.of("tpb"), List.of("tpb.vn", "tpb.com.vn"), 0),
            new Brand("vib", "VIB", List.of("vib", "vibbank"), List.of("vib.com.vn")),
            new Brand("napas", "NAPAS", List.of("napas"), List.of(), List.of("napas.com.vn"), 0),
            new Brand("vnpay", "VNPAY", List.of("vnpay"), List.of(), List.of("vnpay.vn"), 0),
            new Brand("zalopay", "Zalopay", List.of("zalopay"), List.of("zalopay.vn", "zalopay.com.vn")),
            new Brand("viettel", "Viettel", List.of("viettel", "viettelpay", "viettelmoney", "viettelpost", "viettelstore", "vietteltelecom"), List.of(), List.of("viettel.vn", "viettel.com.vn", "vietteltelecom.vn", "viettelmoney.vn", "viettelpay.vn", "viettelpost.vn", "viettelpost.com.vn", "viettelstore.vn", "viettel-ca.vn"), 0),
            new Brand("mobifone", "MobiFone", List.of("mobifone"), List.of("mobifone.vn", "mobifone.com.vn")),
            new Brand("vnpt", "VNPT", List.of("vnpt", "vinaphone"), List.of("vnpt.vn", "vnpt.com.vn", "vinaphone.com.vn", "vnpt-ca.vn", "vnpt-invoice.com.vn", "vnpt-technology.vn")),
            new Brand("vnpost", "Bưu điện Việt Nam", List.of("vnpost", "vietnampost", "buudienvietnam", "buudienvn"), List.of(), List.of("vnpost.vn", "vietnampost.vn"), 0),
            new Brand("jtexpress", "J&T Express", List.of("jtexpress"), List.of(), List.of("jtexpress.vn", "jtexpress.com", "jtexpress.sg", "jtexpress.my", "jtexpress.ph", "jtexpress.co.th", "jtexpress.com.br", "jtexpress.com.cn"), 0),
            new Brand("tiktok", "TikTok", List.of("tiktok", "tiktokshop"), List.of(), List.of("tiktok.com", "tiktokshop.com", "tiktokv.com", "tiktokcdn.com"), 0, false, List.of("tiktokshop")),
            new Brand("netflix", "Netflix", List.of("netflix"), List.of("netflix.com", "netflix.net", "netflix.shop")),
            new Brand("shb", "SHB", List.of("shbbank", "shbfinance"), List.of("shb"), List.of("shb.com.vn", "shb.la"), 1),
            new Brand("ocb", "OCB", List.of("ocbbank", "ocbomni"), List.of("ocb"), List.of("ocb.com.vn"), 0),
            new Brand("msb", "MSB", List.of("msbbank", "msbmbank"), List.of("msb"), List.of("msb.com.vn"), 0),
            new Brand("seabank", "SeABank", List.of("seabankvn", "seamobile"), List.of("seabank"), List.of("seabank.com.vn", "seanet.vn"), 0),
            new Brand("eximbank", "Eximbank", List.of("eximbankvn"), List.of("eximbank"), List.of("eximbank.com.vn"), 0),
            new Brand("lpbank", "LPBank", List.of("lpbank", "lienvietpostbank"), List.of(), List.of("lpbank.com.vn", "lienvietpostbank.com.vn"), 0),
            new Brand("namabank", "Nam A Bank", List.of("namabank"), List.of(), List.of("namabank.com.vn"), 1),
            new Brand("abbank", "ABBANK", List.of("abbank"), List.of(), List.of("abbank.vn"), 0),
            new Brand("pvcombank", "PVcomBank", List.of("pvcombank"), List.of(), List.of("pvcombank.com.vn"), 1),
            new Brand("ghn", "Giao Hàng Nhanh", List.of("giaohangnhanh"), List.of("ghn"), List.of("ghn.vn"), 1),
            new Brand("kienlongbank", "KienlongBank", List.of("kienlongbank"), List.of(), List.of("kienlongbank.com"), 2),
            new Brand("ncb", "NCB", List.of("ncbbank"), List.of("ncb"), List.of("ncb-bank.vn"), 0),
            new Brand("vietbank", "Vietbank", List.of("vietbank"), List.of(), List.of("vietbank.com.vn"), 0),
            new Brand("vietabank", "VietABank", List.of("vietabank"), List.of(), List.of("vietabank.com.vn"), 0),
            new Brand("baovietbank", "BAOVIET Bank", List.of("baovietbank"), List.of(), List.of("baovietbank.vn"), 2),
            new Brand("fecredit", "FE CREDIT", List.of("fecredit"), List.of(), List.of("fecredit.com.vn"), 1),
            new Brand("homecredit", "Home Credit", List.of("homecredit"), List.of(), List.of("homecredit.vn", "homepaylater.vn", "homecredit.net", "homecredit.co.id", "homecredit.ph", "homecredit.co.in", "homecredit.cz", "homecredit.cn"), 1),
            new Brand("vietnamairlines", "Vietnam Airlines", List.of("vietnamairlines"), List.of(), List.of("vietnamairlines.com"), 2),
            new Brand("vietjet", "Vietjet", List.of("vietjetair", "vietjet"), List.of(), List.of("vietjetair.com"), 0),
            new Brand("thegioididong", "Thế Giới Di Động", List.of("thegioididong"), List.of(), List.of("thegioididong.com"), 1),
            new Brand("dienmayxanh", "Điện Máy Xanh", List.of("dienmayxanh"), List.of(), List.of("dienmayxanh.com"), 1),
            new Brand("fptshop", "FPT Shop", List.of("fptshop"), List.of(), List.of("fptshop.com.vn"), 0),
            new Brand("steam", "Steam", List.of("steamcommunity", "steampowered"), List.of("steam"), List.of("steamcommunity.com", "steampowered.com", "steamcontent.com", "steamstatic.com"), 1, true),
            new Brand("apple", "Apple", List.of("appleid"), List.of("icloud", "apple"), List.of("apple.com", "icloud.com", "appleid.com", "icloud-content.com", "cdn-apple.com", "icloud.com.cn"), 0, true, List.of("icloud")),
            new Brand("paypal", "PayPal", List.of("paypalvn"), List.of("paypal"), List.of("paypal.com", "paypal-corp.com", "paypal.me"), 0, false, List.of("paypal")),
            new Brand("binance", "Binance", List.of("binance", "binancevn", "binancevietnam", "vietnambinance"), List.of(), List.of("binance.com"), 0),
            new Brand("telegram", "Telegram", List.of("telegramvn"), List.of("telegram"), List.of("telegram.org", "t.me"), 0),
            new Brand("instagram", "Instagram", List.of("instagramvn"), List.of("instagram"), List.of("instagram.com"), 0, false, List.of("instagram")),
            new Brand("thue", "Cơ quan Thuế", List.of("thuedientu", "etaxmobile", "tongcucthue", "cucthue", "coquanthue"), List.of("etax"), List.of("gov.vn"), 1),
            new Brand("bocongan", "Bộ Công an", List.of("bocongan"), List.of("congan"), List.of("gov.vn"), 1),
            new Brand("nganhangnhanuoc", "Ngân hàng Nhà nước Việt Nam", List.of("nganhangnhanuoc"), List.of("sbv"), List.of("gov.vn"), 1),
            new Brand("toaan", "Tòa án nhân dân", List.of("toaannhandan"), List.of("toaan"), List.of("gov.vn"), 1),
            new Brand("vienkiemsat", "Viện kiểm sát nhân dân", List.of("vienkiemsat", "vienkiemsatnhandan"), List.of("vksnd"), List.of("gov.vn"), 1),
            new Brand("bambooairways", "Bamboo Airways", List.of("bambooairways"), List.of(), List.of("bambooairways.com"), 2),
            new Brand("roblox", "Roblox", List.of("robloxvn"), List.of("roblox", "robux"), List.of("roblox.com"), 0, false, List.of("roblox")),
            new Brand("metamask", "MetaMask", List.of("metamask"), List.of(), List.of("metamask.io", "metamask.com", "metamask.github.io"), 1, true),
            new Brand("trustwallet", "Trust Wallet", List.of("trustwallet"), List.of(), List.of("trustwallet.com"), 1, true),
            new Brand("myetherwallet", "MyEtherWallet", List.of("myetherwallet"), List.of(), List.of("myetherwallet.com"), 2, true),
            new Brand("coinbase", "Coinbase", List.of("coinbase"), List.of(), List.of("coinbase.com", "coinbase-corp.com"), 1, true),
            new Brand("okx", "OKX", List.of("okxvn"), List.of("okx"), List.of("okx.com"), 0),
            new Brand("bybit", "Bybit", List.of("bybitvn"), List.of("bybit"), List.of("bybit.com"), 0),
            new Brand("bvbank", "BVBank", List.of("bvbank"), List.of(), List.of("bvbank.net.vn"), 0),
            new Brand("bacabank", "Bac A Bank", List.of("bacabank"), List.of(), List.of("baca-bank.vn"), 1),
            new Brand("pgbank", "PGBank", List.of("pgbank"), List.of(), List.of("pgbank.com.vn"), 0),
            new Brand("gpbank", "GPBank", List.of("gpbank"), List.of(), List.of("gpbank.com.vn"), 0),
            new Brand("saigonbank", "SAIGONBANK", List.of("saigonbank"), List.of(), List.of("saigonbank.com.vn"), 1),
            new Brand("scb", "SCB", List.of("scbvn", "nganhangscb"), List.of("scb"), List.of("scb.com.vn"), 0),
            new Brand("vikkibank", "Vikki Bank", List.of("vikkibank"), List.of(), List.of("vikkibank.vn"), 1),
            new Brand("vcbneo", "VCBNeo", List.of("vcbneo"), List.of(), List.of("vcbneo.com.vn"), 0),
            new Brand("mbv", "MBV", List.of("mbvbank"), List.of("mbv"), List.of("mbv.com.vn"), 0),
            new Brand("coopbank", "Co-opBank", List.of("coopbankvn"), List.of("coopbank"), List.of("co-opbank.vn"), 0),
            new Brand("shinhan", "Shinhan", List.of("shinhanbank", "shinhanfinance", "shinhanvn"), List.of("shinhan"), List.of("shinhan.com.vn", "shinhanfinance.com.vn", "shinhansec.com.vn", "shinhan.com"), 1),
            new Brand("hsbc", "HSBC", List.of("hsbc", "hsbcvn", "hsbcvietnam"), List.of(), List.of("hsbc.com.vn", "hsbc.com", "hsbc.co.uk", "hsbc.com.hk"), 0),
            new Brand("mcredit", "Mcredit", List.of("mcredit"), List.of(), List.of("mcredit.com.vn"), 0),
            new Brand("vndirect", "VNDIRECT", List.of("vndirect"), List.of(), List.of("vndirect.com.vn"), 0),
            new Brand("ssi", "Chứng khoán SSI", List.of("chungkhoanssi", "ssivn"), List.of("ssi"), List.of("ssi.com.vn"), 0),
            new Brand("tcbs", "TCBS", List.of("tcbs"), List.of(), List.of("tcbs.com.vn"), 0),
            new Brand("vetc", "VETC", List.of("vetc"), List.of(), List.of("vetc.com.vn"), 0),
            new Brand("epass", "ePass", List.of("epassvdtc", "vdtc", "giaothongso"), List.of("epass"), List.of("giaothongso.com.vn", "epass-vdtc.com.vn"), 0),
            new Brand("grab", "Grab", List.of("grabvn", "grabfood"), List.of("grab"), List.of("grab.com"), 0),
            new Brand("whatsapp", "WhatsApp", List.of("whatsappvn"), List.of("whatsapp"), List.of("whatsapp.com", "whatsapp.net", "wa.me", "whatsappbusiness.com"), 0, false, List.of("whatsapp")),
            new Brand("uniswap", "Uniswap", List.of("uniswap"), List.of(), List.of("uniswap.org"), 1, true),
            new Brand("pancakeswap", "PancakeSwap", List.of("pancakeswap"), List.of(), List.of("pancakeswap.finance"), 1, true),
            new Brand("ledger", "Ledger", List.of("ledgerlive", "ledgerwallet"), List.of("ledger"), List.of("ledger.com", "ledgerwallet.com", "ledger.fr"), 1, true),
            new Brand("trezor", "Trezor", List.of("trezor"), List.of(), List.of("trezor.io"), 0, true),
            new Brand("kraken", "Kraken", List.of("krakenvn"), List.of("kraken"), List.of("kraken.com"), 0),
            new Brand("vcbf", "VCBF", List.of("vcbf"), List.of(), List.of("vcbf.com"), 0),
            new Brand("google", "Google", List.of("google", "googlevn"), List.of("gmail", "youtube"), List.of("google.com", "google.*", "*.google", "youtube.com", "youtube.*", "gmail.com", "google.org", "google.net", "google.dev", "google-analytics.com", "google.github.io"), 0),
            new Brand("microsoft", "Microsoft", List.of("microsoft", "microsoftonline", "office365"), List.of("outlook", "hotmail"), List.of("microsoft.com", "microsoft.*", "*.microsoft", "microsoft.net", "microsoftonline.com", "microsoftonline.*", "office.com", "office365.com", "office365.us", "office365.*", "live.com", "outlook.com", "outlook.*", "office.net", "hotmail.com", "microsoft365.com", "microsoft.github.io", "microsoftonline-p.com", "microsoftonline-p.net"), 1),
            new Brand("amazon", "Amazon", List.of("amazonvn", "amazonvietnam"), List.of("amazon"), List.of("amazon.com", "amazon.*", "*.amazon", "amazon.jobs", "amazon.dev", "amazon.work", "aboutamazon.com", "amazon-corp.com"), 0),
            new Brand("walletconnect", "WalletConnect", List.of("walletconnect"), List.of(), List.of("walletconnect.com", "walletconnect.network", "walletconnect.org"), 1, true),
            new Brand("kucoin", "KuCoin", List.of("kucoin"), List.of(), List.of("kucoin.com"), 0, true),
            new Brand("dsvn", "Đường sắt Việt Nam", List.of("dsvn", "duongsatvietnam"), List.of(), List.of("dsvn.vn"), 0),
            new Brand("bachhoaxanh", "Bách Hóa Xanh", List.of("bachhoaxanh"), List.of(), List.of("bachhoaxanh.com"), 0),
            new Brand("petrolimex", "Petrolimex", List.of("petrolimex"), List.of(), List.of("petrolimex.com.vn"), 0),
            new Brand("vingroup", "Vingroup", List.of("vingroup"), List.of(), List.of("vingroup.net"), 0),
            new Brand("bookingcom", "Booking.com", List.of("bookingvn", "bookingvietnam", "bookingcom"), List.of("booking"), List.of("booking.com", "booking.cn"), 0),
            new Brand("agoda", "Agoda", List.of("agoda"), List.of(), List.of("agoda.com", "agoda.net", "agoda.cn"), 0),
            new Brand("traveloka", "Traveloka", List.of("traveloka"), List.of(), List.of("traveloka.com"), 0),
            new Brand("vexere", "Vexere", List.of("vexere"), List.of(), List.of("vexere.com"), 0),
            new Brand("futabus", "FUTA Phương Trang", List.of("futabus", "futabuslines", "xephuongtrang", "futaphuongtrang"), List.of("phuongtrang"), List.of("futabus.vn", "futa.vn"), 1),
            new Brand("dhl", "DHL", List.of("dhl", "dhlexpress", "dhltracking"), List.of(), List.of("dhl.com", "dhl.*", "*.dhl", "dpdhl.com", "dhl-news.com", "dhlexpress.nl", "dhl24.com.pl"), 1),
            new Brand("cellphones", "CellphoneS", List.of("cellphonesvn"), List.of("cellphones"), List.of("cellphones.com.vn"), 0),
            new Brand("hoanghamobile", "Hoàng Hà Mobile", List.of("hoanghamobile"), List.of(), List.of("hoanghamobile.com"), 1),
            new Brand("longchau", "FPT Long Châu", List.of("nhathuoclongchau", "nhathuoctaylongchau", "nhathuocfptlongchau", "fptlongchau"), List.of("longchau"), List.of("nhathuoclongchau.com.vn"), 1),
            new Brand("openai", "ChatGPT", List.of("chatgpt"), List.of("openai"), List.of("chatgpt.com", "openai.com", "oaistatic.com", "oaiusercontent.com"), 0),
            new Brand("vietlott", "Vietlott", List.of("vietlott"), List.of(), List.of("vietlott.vn"), 1),
            new Brand("ninjavan", "Ninja Van", List.of("ninjavan", "ninjavanvn"), List.of(), List.of("ninjavan.co"), 0),
            new Brand("xanhsm", "Xanh SM", List.of("xanhsm", "taxixanhsm", "xanhsmbike", "xanhsmexpress"), List.of(), List.of("xanhsm.com", "greensm.com"), 0),
            new Brand("samsung", "Samsung", List.of("samsungvn", "samsungvietnam"), List.of("samsung"), List.of("samsung.com", "samsungcareers.com.vn"), 0),
            new Brand("chinhphu", "Cổng thông tin Chính phủ", List.of("chinhphu", "chinhphudientu"), List.of(), List.of("chinhphu.vn", "baochinhphu.vn", "cdnchinhphu.vn", "gov.vn"), 0),
            new Brand("hdsaison", "HD SAISON", List.of("hdsaison"), List.of(), List.of("hdsaison.com.vn"), 1),
            new Brand("winmart", "WinMart", List.of("winmart", "winmartplus"), List.of(), List.of("winmart.vn"), 0),
            new Brand("discord", "Discord", List.of("discordnitro", "discordgift"), List.of("discord"), List.of("discord.com", "discord.gg", "discord.gift", "discordapp.com", "discordapp.net", "discord.media", "discordsays.com"), 0),
            new Brand("vinfast", "VinFast", List.of("vinfast", "vinfastauto"), List.of(), List.of("vinfastauto.com", "vinfast.vn", "vinfast.com", "vinfastauto.*"), 0),
            new Brand("f88", "F88", List.of("f88"), List.of(), List.of("f88.vn"), 0),
            new Brand("spotify", "Spotify", List.of("spotify"), List.of(), List.of("spotify.com", "spotify.*", "spotify.net", "spotify.dev", "spotifycdn.com", "spotifymail.com", "spotify.link", "spotify-landmark.com", "byspotify.com", "atspotify.com"), 0),
            new Brand("airbnb", "Airbnb", List.of("airbnb"), List.of(), List.of("airbnb.com", "airbnb.*", "airbnbaction.com", "airbnblove.com", "withairbnb.com"), 0),
            new Brand("opensea", "OpenSea", List.of("opensea"), List.of(), List.of("opensea.io"), 0),
            new Brand("aeon", "AEON", List.of("aeonvietnam", "aeonmallvietnam"), List.of("aeon", "aeonmall"), List.of("aeon.com.vn", "aeonmall-vietnam.com", "aeoneshop.com", "aeon.co.jp"), 0));

    private AnalyzerFixture() {
    }

    static UrlAnalyzer productionAnalyzer() {
        return new DefaultUrlAnalyzer(new DefaultUrlNormalizer(), productionRules(), new DefaultRiskScorer());
    }

    /** The ordered rule list exactly as {@code AnalysisConfig.analysisRules} wires it. */
    static List<AnalysisRule> productionRules() {
        BrandRegistry brandRegistry = productionBrandRegistry();
        AnalysisRule ipLiteral = new IpLiteralHostRule();
        AnalysisRule abusedTld = new OftenAbusedTldRule(ABUSED_TLDS);
        FusedBrandName fusedNames =
                new FusedBrandName(abusedTld, Stream.concat(LURES.stream(), FUSED_WORDS.stream()).toList());
        AnalysisRule freeHostingPage = new FreeHostingPageRule(FREE_HOSTS, FREE_PATH_HOSTS);
        AnalysisRule brandMismatch =
                new BrandDomainMismatchRule(brandRegistry, abusedTld, LURES, fusedNames, freeHostingPage);
        AnalysisRule brandLookalike = new BrandLookalikeRule(brandRegistry, fusedNames);
        AnalysisRule punycode = new PunycodeHostRule();
        AnalysisRule shortener = new KnownUrlShortenerRule(KNOWN_SHORTENERS);
        AnalysisRule fakeGovernment = new FakeGovernmentDomainRule(AGENCY_TOKENS);
        AnalysisRule fakeVnEnding = new FakeVnDomainEndingRule();
        AnalysisRule brandOnFreeHosting = new BrandOnFreeHostingRule(
                brandRegistry, FREE_PATH_HOSTS, FREE_HOSTS, List.of(brandMismatch, brandLookalike));
        AnalysisRule brandInFreePagePath = new BrandOnFreeHostingRule(brandRegistry, FREE_PATH_HOSTS);
        AnalysisRule randomDomain = new RandomLookingDomainRule();
        List<AnalysisRule> impersonation =
                List.of(brandMismatch, brandLookalike, fakeGovernment, fakeVnEnding, brandInFreePagePath);
        return List.of(
                new MissingHttpsRule(),
                ipLiteral,
                new SpecialUseOrPrivateHostRule(),
                new ExcessiveUrlLengthRule(100),
                new ExcessiveSubdomainsRule(3),
                new SuspiciousKeywordsRule(
                        SUSPICIOUS_KEYWORDS,
                        SCAM_PHRASES,
                        Stream.concat(
                                        TRUSTED_DOMAINS.stream(),
                                        brandRegistry.brands().stream()
                                                .flatMap(brand -> brand.officialDomains().stream()))
                                .toList(),
                        FREE_HOSTS,
                        FREE_PAGE_WORDS,
                        NUMBERED_NAME_WORDS,
                        NAME_PHRASES),
                brandMismatch,
                brandLookalike,
                new BrandImpersonationApkRule(brandRegistry, fusedNames),
                punycode,
                new EncodedCharactersRule(),
                shortener,
                fakeGovernment,
                fakeVnEnding,
                abusedTld,
                freeHostingPage,
                brandOnFreeHosting,
                new ChatOrFormLinkRule(CHAT_OR_FORM),
                randomDomain,
                new ReportedHostRule("reported.example"::equals, List.of("gov.vn"), FREE_HOSTS),
                new SuspiciousRedirectTargetRule(
                        new DefaultUrlNormalizer(),
                        impersonation,
                        List.of(ipLiteral, punycode, shortener, abusedTld, randomDomain)),
                new ImpersonationWithLureRule(
                        impersonation,
                        List.of(abusedTld, freeHostingPage, randomDomain),
                        LURES,
                        brandRegistry,
                        fusedNames));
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
