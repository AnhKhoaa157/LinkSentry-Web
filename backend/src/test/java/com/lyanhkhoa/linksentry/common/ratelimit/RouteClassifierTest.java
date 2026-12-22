package com.lyanhkhoa.linksentry.common.ratelimit;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.mock.web.MockHttpServletRequest;

/**
 * Proves only the documented scan, device, and admin request shapes are ever charged against a bucket,
 * and that every excluded route (health, actuator, OpenAPI, CORS preflight, wrong method,
 * wrong path depth) falls through unmatched rather than needing an allow-list.
 */
class RouteClassifierTest {

    private final RouteClassifier classifier = new RouteClassifier();

    @Test
    @DisplayName("POST /api/v1/scans classifies as SCAN_CREATE")
    void classifiesScanCreate() {
        assertThat(classifier.classify(request("POST", "/api/v1/scans"))).contains(RateLimitedRoute.SCAN_CREATE);
        assertThat(classifier.classify(request("POST", "/api/v1/scans/batch")))
                .contains(RateLimitedRoute.SCAN_CREATE);
    }

    @Test
    @DisplayName("GET /api/v1/scans/{scanId} classifies as SCAN_LOOKUP")
    void classifiesScanLookup() {
        assertThat(classifier.classify(request("GET", "/api/v1/scans/2ce16fb9-d52d-4310-8d45-a4e48f31889e")))
                .contains(RateLimitedRoute.SCAN_LOOKUP);
    }

    @Test
    @DisplayName("GET /api/v1/scans classifies as SCAN_LOOKUP")
    void classifiesScanHistoryList() {
        assertThat(classifier.classify(request("GET", "/api/v1/scans")))
                .contains(RateLimitedRoute.SCAN_LOOKUP);
    }

    @Test
    @DisplayName("GET /api/v1/scans/insights reuses the licensed scan-lookup bucket")
    void classifiesScanInsights() {
        assertThat(classifier.classify(request("GET", "/api/v1/scans/insights")))
                .contains(RateLimitedRoute.SCAN_LOOKUP);
    }

    @Test
    @DisplayName("POST /api/v1/scans/{scanId}/explanation classifies as EXPLANATION, its own strict bucket")
    void classifiesExplanation() {
        assertThat(classifier.classify(
                        request("POST", "/api/v1/scans/2ce16fb9-d52d-4310-8d45-a4e48f31889e/explanation")))
                .contains(RateLimitedRoute.EXPLANATION);
    }

    @Test
    @DisplayName("POST /api/v1/chat classifies as CHAT, its own strict bucket")
    void classifiesChat() {
        assertThat(classifier.classify(request("POST", "/api/v1/chat"))).contains(RateLimitedRoute.CHAT);
    }

    @Test
    @DisplayName("GET on the explanation path is not classified as EXPLANATION")
    void explanationRouteRequiresPost() {
        assertThat(classifier.classify(
                        request("GET", "/api/v1/scans/2ce16fb9-d52d-4310-8d45-a4e48f31889e/explanation")))
                .isEmpty();
    }

    @Test
    @DisplayName("device bootstrap and status routes classify into their separate stricter bucket")
    void classifiesDeviceRoutes() {
        assertThat(classifier.classify(request("POST", "/api/v1/devices"))).contains(RateLimitedRoute.DEVICE);
        assertThat(classifier.classify(request("GET", "/api/v1/devices/me"))).contains(RateLimitedRoute.DEVICE);
        assertThat(classifier.classify(request("OPTIONS", "/api/v1/devices"))).isEmpty();
    }

    @Test
    @DisplayName("the bare device collection GET is not classified as device status")
    void bareDeviceCollectionGetIsNotClassified() {
        assertThat(classifier.classify(request("GET", "/api/v1/devices"))).isEmpty();
    }

    @Test
    @DisplayName("every admin route, of any method, classifies into the admin bucket")
    void classifiesAdminRoutes() {
        assertThat(classifier.classify(request("POST", "/api/v1/admin/licenses"))).contains(RateLimitedRoute.ADMIN);
        assertThat(classifier.classify(request("GET", "/api/v1/admin/licenses"))).contains(RateLimitedRoute.ADMIN);
        assertThat(classifier.classify(request("GET", "/api/v1/admin/licenses/2ce16fb9-d52d-4310-8d45-a4e48f31889e")))
                .contains(RateLimitedRoute.ADMIN);
        assertThat(classifier.classify(
                        request("POST", "/api/v1/admin/licenses/2ce16fb9-d52d-4310-8d45-a4e48f31889e/devices")))
                .contains(RateLimitedRoute.ADMIN);
        assertThat(classifier.classify(
                        request("POST", "/api/v1/admin/devices/2ce16fb9-d52d-4310-8d45-a4e48f31889e/revoke")))
                .contains(RateLimitedRoute.ADMIN);
    }

    @Test
    @DisplayName("admin console login classifies into its own bucket, separate from the admin-key bucket")
    void classifiesAdminAuthLogin() {
        assertThat(classifier.classify(request("POST", "/api/v1/admin-auth/login")))
                .contains(RateLimitedRoute.ADMIN_AUTH_LOGIN);
    }

    @Test
    @DisplayName("whatever else queries the database shares one bucket: its health check, and any credential")
    void otherDatabaseUseSharesOneBucket() {
        assertThat(classifier.classify(request("GET", "/api/v1/health/database"))).contains(RateLimitedRoute.OTHER);
        for (String path : List.of("/api/v1/admin-auth/session", "/api/v1/health", "/api/v1/unknown")) {
            MockHttpServletRequest withCredential = request("GET", path);
            withCredential.addHeader("Authorization", "Device made-up");
            assertThat(classifier.classify(withCredential)).contains(RateLimitedRoute.OTHER);
        }
    }

    @Test
    @DisplayName("admin console session and logout routes without a credential are not rate limited")
    void adminAuthSessionAndLogoutAreNotClassified() {
        assertThat(classifier.classify(request("GET", "/api/v1/admin-auth/session"))).isEmpty();
        assertThat(classifier.classify(request("POST", "/api/v1/admin-auth/logout"))).isEmpty();
        assertThat(classifier.classify(request("GET", "/api/v1/admin-auth/login"))).isEmpty();
    }

    @Test
    @DisplayName("a path deeper than one segment is not classified as a lookup")
    void deeperPathIsNotLookup() {
        assertThat(classifier.classify(request("GET", "/api/v1/scans/abc/extra"))).isEmpty();
    }

    @Test
    @DisplayName("CORS preflight OPTIONS is never classified, even on a scan path")
    void optionsIsNeverClassified() {
        assertThat(classifier.classify(request("OPTIONS", "/api/v1/scans"))).isEmpty();
        assertThat(classifier.classify(request("OPTIONS", "/api/v1/scans/2ce16fb9-d52d-4310-8d45-a4e48f31889e")))
                .isEmpty();
    }

    @Test
    @DisplayName("health, actuator, and OpenAPI routes are never classified")
    void unrelatedRoutesAreNeverClassified() {
        assertThat(classifier.classify(request("GET", "/api/v1/health"))).isEmpty();
        assertThat(classifier.classify(request("GET", "/actuator/health"))).isEmpty();
        assertThat(classifier.classify(request("GET", "/v3/api-docs"))).isEmpty();
        assertThat(classifier.classify(request("GET", "/swagger-ui.html"))).isEmpty();
    }

    @Test
    @DisplayName("the wrong method on an otherwise-matching path is not classified")
    void wrongMethodIsNotClassified() {
        assertThat(classifier.classify(request("DELETE", "/api/v1/scans/2ce16fb9-d52d-4310-8d45-a4e48f31889e")))
                .isEmpty();
        assertThat(classifier.classify(request("POST", "/api/v1/scans/2ce16fb9-d52d-4310-8d45-a4e48f31889e")))
                .isEmpty();
    }

    private static MockHttpServletRequest request(String method, String path) {
        return new MockHttpServletRequest(method, path);
    }
}
