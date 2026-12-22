package com.lyanhkhoa.linksentry.common.ratelimit;

import jakarta.servlet.http.HttpServletRequest;
import java.util.Optional;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.security.web.servlet.util.matcher.PathPatternRequestMatcher;
import org.springframework.security.web.util.matcher.RequestMatcher;
import org.springframework.stereotype.Component;

/**
 * Decides whether a request counts against a rate-limit bucket.
 *
 * <p>Scan, device, and admin endpoints are limited, matched by exact method and path.
 * Beyond those, only what queries the database is limited, together in one bucket: the
 * database health check, and any request with an {@code Authorization} header, because the
 * authentication filters look its credential up whatever the path. Health, actuator health,
 * Swagger/OpenAPI, and static files without that header are never classified, and neither is a
 * CORS preflight.
 */
@Component
public class RouteClassifier {

    private final RequestMatcher scanCreate =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/v1/scans");

    private final RequestMatcher batchScanCreate =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/v1/scans/batch");

    private final RequestMatcher scanList =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.GET, "/api/v1/scans");

    // A single "*" segment matches exactly one path element (no "/"), mirroring the
    // controller's one-segment {scanId} path variable — it does not match the bare
    // collection path or a deeper path.
    private final RequestMatcher scanLookup =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.GET, "/api/v1/scans/*");

    private final RequestMatcher deviceBootstrap =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/v1/devices");

    private final RequestMatcher deviceStatus =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.GET, "/api/v1/devices/me");

    // The costliest route: each request pays for an outbound DeepSeek call, so it
    // gets its own independent, deliberately strict bucket rather than sharing
    // scanLookup's. A single "*" segment matches only the {scanId} path variable,
    // the same as scanLookup — never the bare collection path or a deeper path.
    private final RequestMatcher explanation =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/v1/scans/*/explanation");

    // Also pays for an outbound DeepSeek call, and is open to every visitor.
    private final RequestMatcher chat =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/v1/chat");

    // Any method: admin routes include the browser dashboard and operator automation,
    // so there is no preflight OPTIONS to exclude the way there is for the browser-facing
    // matchers above.
    private final RequestMatcher admin = PathPatternRequestMatcher.withDefaults().matcher("/api/v1/admin/**");

    // A wholly separate route family from `admin` above: the browser-facing admin
    // console login, never gated by ADMIN_API_KEY. Only the login attempt itself
    // gets its own strict bucket — a brute-force target — the way scan/device
    // bootstrap do; the session-check and logout routes share the last bucket.
    private final RequestMatcher adminAuthLogin =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.POST, "/api/v1/admin-auth/login");

    private final RequestMatcher databaseHealth =
            PathPatternRequestMatcher.withDefaults().matcher(HttpMethod.GET, "/api/v1/health/database");

    Optional<RateLimitedRoute> classify(HttpServletRequest request) {
        if (scanCreate.matches(request) || batchScanCreate.matches(request)) {
            return Optional.of(RateLimitedRoute.SCAN_CREATE);
        }
        if (scanList.matches(request)) {
            return Optional.of(RateLimitedRoute.SCAN_LOOKUP);
        }
        if (scanLookup.matches(request)) {
            return Optional.of(RateLimitedRoute.SCAN_LOOKUP);
        }
        if (explanation.matches(request)) {
            return Optional.of(RateLimitedRoute.EXPLANATION);
        }
        if (chat.matches(request)) {
            return Optional.of(RateLimitedRoute.CHAT);
        }
        if (deviceBootstrap.matches(request) || deviceStatus.matches(request)) {
            return Optional.of(RateLimitedRoute.DEVICE);
        }
        if (adminAuthLogin.matches(request)) {
            return Optional.of(RateLimitedRoute.ADMIN_AUTH_LOGIN);
        }
        if (admin.matches(request)) {
            return Optional.of(RateLimitedRoute.ADMIN);
        }
        if (databaseHealth.matches(request) || request.getHeader(HttpHeaders.AUTHORIZATION) != null) {
            return Optional.of(RateLimitedRoute.OTHER);
        }
        return Optional.empty();
    }
}
