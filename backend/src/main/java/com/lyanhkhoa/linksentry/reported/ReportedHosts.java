package com.lyanhkhoa.linksentry.reported;

import java.io.IOException;
import java.io.InputStream;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.TimeUnit;
import java.util.function.Predicate;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/**
 * Tells whether a host is on a public list of reported phishing hosts.
 *
 * <p>The list is downloaded once the application has started, so as not to slow down a server that
 * wakes up, and once a day after that. Until then, and whenever its source is down, no host counts as
 * reported, or the last good list stays in use: a scan never waits for it and never fails because of
 * it. Only the list is requested. Its source learns nothing about what is scanned.
 */
@Component
public class ReportedHosts implements Predicate<String> {

    private static final Logger log = LoggerFactory.getLogger(ReportedHosts.class);

    private static final long MAX_BYTES = 60_000_000;
    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(10);
    private static final Duration ANSWER_TIMEOUT = Duration.ofSeconds(30);
    private static final int DOWNLOAD_MINUTES = 3;

    private final ReportedHostsProperties properties;
    private volatile HostList hosts = HostList.EMPTY;

    public ReportedHosts(ReportedHostsProperties properties) {
        this.properties = properties;
    }

    @Override
    public boolean test(String host) {
        return hosts.contains(host);
    }

    @Scheduled(fixedDelay = 24, timeUnit = TimeUnit.HOURS)
    void refresh() {
        if (!properties.enabled()) {
            return;
        }
        long start = System.nanoTime();
        try (HttpClient client = HttpClient.newBuilder().connectTimeout(CONNECT_TIMEOUT).build()) {
            // The timeout of a request ends with its headers; this also ends a body that stops coming.
            CompletableFuture.delayedExecutor(DOWNLOAD_MINUTES, TimeUnit.MINUTES).execute(client::shutdownNow);
            HttpRequest request = HttpRequest.newBuilder(properties.url())
                    .timeout(ANSWER_TIMEOUT)
                    .header("User-Agent", "LinkSentry")
                    .build();
            HttpResponse<InputStream> response = client.send(request, HttpResponse.BodyHandlers.ofInputStream());
            try (InputStream body = response.body()) {
                if (response.statusCode() != 200) {
                    throw new IOException("status " + response.statusCode());
                }
                HostList list = HostList.read(body, MAX_BYTES);
                if (list.size() < properties.minHosts()) {
                    throw new IOException("only " + list.size() + " hosts");
                }
                hosts = list;
            }
            log.info("Reported hosts loaded [hosts={}, millis={}]", hosts.size(), (System.nanoTime() - start) / 1_000_000);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
        } catch (IOException | RuntimeException exception) {
            log.warn("Reported hosts could not be loaded, keeping {} [reason={}]", hosts.size(), exception.toString());
        }
    }
}
