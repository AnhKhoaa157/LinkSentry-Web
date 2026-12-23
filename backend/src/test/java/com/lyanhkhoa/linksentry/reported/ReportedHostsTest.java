package com.lyanhkhoa.linksentry.reported;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.sun.net.httpserver.HttpServer;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.net.InetAddress;
import java.net.InetSocketAddress;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class ReportedHostsTest {

    private HttpServer source;
    private volatile int status = 200;
    private volatile String text = "one.example\ntwo.example\n";

    @BeforeEach
    void startSource() throws IOException {
        source = HttpServer.create(new InetSocketAddress(InetAddress.getLoopbackAddress(), 0), 0);
        source.createContext("/list.txt", exchange -> {
            byte[] body = text.getBytes(StandardCharsets.UTF_8);
            exchange.sendResponseHeaders(status, body.length);
            exchange.getResponseBody().write(body);
            exchange.close();
        });
        source.start();
    }

    @AfterEach
    void stopSource() {
        source.stop(0);
    }

    @Test
    void readsOneHostALineAndSkipsTheRest() throws IOException {
        HostList list = read("# a comment.\r\nOne.Example\r\n\nlocalhost\nbad.example/path\nlast.example");

        assertThat(list.size()).isEqualTo(2);
        assertThat(list.contains("one.example")).isTrue();
        assertThat(list.contains("last.example")).isTrue();
        assertThat(list.contains("bad.example")).isFalse();
        assertThat(list.contains("example")).isFalse();
    }

    @Test
    void tellsManySimilarHostsApart() throws IOException {
        HostList list = read(IntStream.range(0, 200_000)
                .mapToObj(number -> "host" + number + ".example\n")
                .collect(Collectors.joining()));

        assertThat(IntStream.range(0, 200_000)).allMatch(number -> list.contains("host" + number + ".example"));
        assertThat(IntStream.range(200_000, 400_000)).noneMatch(number -> list.contains("host" + number + ".example"));
    }

    @Test
    void refusesATextWithoutEnd() {
        assertThatThrownBy(() -> HostList.read(new ByteArrayInputStream(new byte[100]), 99))
                .isInstanceOf(IOException.class);
    }

    @Test
    void reportsNothingBeforeTheListIsThere() {
        assertThat(hosts(true, 1).test("one.example")).isFalse();
    }

    @Test
    void looksUpTheDownloadedList() {
        ReportedHosts hosts = hosts(true, 2);
        hosts.refresh();

        assertThat(hosts.test("one.example")).isTrue();
        assertThat(hosts.test("three.example")).isFalse();
    }

    @Test
    void keepsTheLastGoodListWhenADownloadIsNoGood() {
        ReportedHosts hosts = hosts(true, 2);
        hosts.refresh();

        text = "three.example\n";
        hosts.refresh();
        assertThat(hosts.test("one.example")).isTrue();
        assertThat(hosts.test("three.example")).isFalse();

        text = "three.example\nfour.example\n";
        status = 503;
        hosts.refresh();
        assertThat(hosts.test("one.example")).isTrue();

        source.stop(0);
        hosts.refresh();
        assertThat(hosts.test("one.example")).isTrue();
    }

    @Test
    void downloadsNothingWhenTurnedOff() {
        ReportedHosts hosts = hosts(false, 1);
        hosts.refresh();

        assertThat(hosts.test("one.example")).isFalse();
    }

    private ReportedHosts hosts(boolean enabled, int minHosts) {
        URI url = URI.create("http://localhost:" + source.getAddress().getPort() + "/list.txt");
        return new ReportedHosts(new ReportedHostsProperties(enabled, url, minHosts));
    }

    private static HostList read(String text) throws IOException {
        return HostList.read(new ByteArrayInputStream(text.getBytes(StandardCharsets.UTF_8)), 60_000_000);
    }
}
