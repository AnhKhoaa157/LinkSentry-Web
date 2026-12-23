package com.lyanhkhoa.linksentry.chat;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;

class LinkRedactorTest {

    @ParameterizedTest
    @ValueSource(
            strings = {
                "https://evil.example/login?token=secret",
                "hxxps://evil.example/a",
                "www.evil.example",
                "evil-domain.xyz",
                "evil-domain.xyz/secret?x=1",
                "http://user:secret@evil.example/",
                "secret@evil.example",
                "аpple.com",
                "secret@viêtcombank.com.vn",
                "viêtcombank.com.vn/otp?token=secret",
                "đăng-nhập.аpple.рф/secret",
                "evil.com.apk",
                "file.apk.evil.example",
                "setup.exe/secret",
                "192.168.1.1:8080/secret"
            })
    void removesLinks(String link) {
        assertThat(LinkRedactor.redact("check " + link + " please")).isEqualTo("check [link removed] please");
    }

    @ParameterizedTest
    @ValueSource(strings = {"Điểm 70/100 nghĩa là gì? Tôi nên làm gì...", "What is version 0.1.0? Is http bad.", "Tôi đã đọc.Cảm ơn bạn", "Rất tốt.Không sao, đúng/sai đều được.",
                "Tôi ở TP.HCM, tải cap-nhat.apk hoặc VNeID-2.0.apk có sao không?"})
    void keepsOrdinaryText(String text) {
        assertThat(LinkRedactor.redact(text)).isEqualTo(text);
    }
}
