package com.lyanhkhoa.linksentry.scan.api;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.BDDMockito.given;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.lyanhkhoa.linksentry.scan.application.LicenseScanQuota;
import com.lyanhkhoa.linksentry.license.security.LicensedDeviceContext;
import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lyanhkhoa.linksentry.admin.domain.AdminIdentity;
import com.lyanhkhoa.linksentry.analysis.domain.InvalidUrlException;
import com.lyanhkhoa.linksentry.analysis.domain.RiskLevel;
import com.lyanhkhoa.linksentry.analysis.domain.RuleExecutionException;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import com.lyanhkhoa.linksentry.common.api.ResponseLocale;
import com.lyanhkhoa.linksentry.common.api.ErrorResponse;
import com.lyanhkhoa.linksentry.common.exception.GlobalExceptionHandler;
import com.lyanhkhoa.linksentry.history.application.InvalidScanHistoryRequestException;
import com.lyanhkhoa.linksentry.history.application.ScanNotFoundException;
import com.lyanhkhoa.linksentry.scan.application.ScanService;
import com.lyanhkhoa.linksentry.scan.application.BatchScanService;
import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

/**
 * Covers the wiring of {@code POST /api/v1/scans}: request validation, delegation
 * to {@link ScanService}, exception mapping, and response shape.
 *
 * <p>{@link ScanService} is mocked — its own analysis correctness is covered by
 * the {@code analysis.*} unit tests. This slice only proves the controller does
 * not leak raw input and maps every documented failure mode correctly.
 */
@WebMvcTest(ScanController.class)
@Import(GlobalExceptionHandler.class)
@AutoConfigureMockMvc(addFilters = false)
class ScanControllerTest {

    @Autowired
    private MockMvc mockMvc;

    private final ObjectMapper objectMapper = new ObjectMapper();

    @MockitoBean
    private ScanService scanService;

    @MockitoBean
    private BatchScanService batchScanService;

    @MockitoBean
    private LicenseScanQuota licenseScanQuota;

    @Test
    @DisplayName("a license that has used its daily scans gets a safe 429 without a scan")
    void licenseScanLimit() throws Exception {
        LicensedDeviceContext device =
                new LicensedDeviceContext(UUID.randomUUID(), UUID.randomUUID(), null, LicenseTier.PLUS);
        given(licenseScanQuota.remaining(device.licenseId())).willReturn(0L);

        mockMvc.perform(post("/api/v1/scans")
                        .principal(UsernamePasswordAuthenticationToken.authenticated(device, null, List.of()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"https://example.com\"}"))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.code").value("LICENSE_SCAN_LIMIT_REACHED"));
        verifyNoInteractions(scanService);
    }

    @Test
    @DisplayName("the batch size limit follows the caller's tier")
    void batchLimitFollowsTier() throws Exception {
        LicensedDeviceContext plus =
                new LicensedDeviceContext(UUID.randomUUID(), UUID.randomUUID(), null, LicenseTier.PLUS);
        String fourUrls = "{\"urls\":[\"https://a.com\",\"https://b.com\",\"https://c.com\",\"https://d.com\"]}";

        mockMvc.perform(post("/api/v1/scans/batch").contentType(MediaType.APPLICATION_JSON).content(fourUrls))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("BATCH_LIMIT_EXCEEDED"));
        verifyNoInteractions(batchScanService);

        mockMvc.perform(post("/api/v1/scans/batch")
                        .principal(UsernamePasswordAuthenticationToken.authenticated(plus, null, List.of()))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(fourUrls))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("batch scan returns a safe per-item result and the engine version")
    void batchScanReturnsPerItemResults() throws Exception {
        BatchScanResponse response = new BatchScanResponse(
                new BatchScanResponse.Data(List.of(new BatchScanResponse.Item(
                        0, BatchScanResponse.Status.COMPLETE, sampleResponse().data(), null))),
                new BatchScanResponse.Meta("0.1.0"));
        given(batchScanService.scan(anyList(), isNull(), isNull(), eq(ResponseLocale.ENGLISH))).willReturn(response);

        mockMvc.perform(post("/api/v1/scans/batch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"urls\":[\"https://example.com/account?token=raw-secret\"]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.results[0].index").value(0))
                .andExpect(jsonPath("$.data.results[0].status").value("COMPLETE"))
                .andExpect(jsonPath("$.data.results[0].result.input").value("https://example.com/account"))
                .andExpect(jsonPath("$.meta.engineVersion").value("0.1.0"))
                .andExpect(content().string(org.hamcrest.Matchers.not(
                        org.hamcrest.Matchers.containsString("raw-secret"))));
    }

    @Test
    @DisplayName("batch scan preserves a per-item error envelope and safe skipped state")
    void batchScanReturnsPerItemFailures() throws Exception {
        BatchScanResponse response = new BatchScanResponse(
                new BatchScanResponse.Data(List.of(
                        new BatchScanResponse.Item(0, BatchScanResponse.Status.FAILED, null, ErrorResponse.ofFieldErrors(
                                "INVALID_URL",
                                "The submitted value is not a supported HTTP or HTTPS URL.",
                                java.util.Map.of("url", "Enter a valid HTTP or HTTPS URL."),
                                "trace-invalid")),
                        new BatchScanResponse.Item(1, BatchScanResponse.Status.SKIPPED, null, null))),
                new BatchScanResponse.Meta("0.1.0"));
        given(batchScanService.scan(anyList(), isNull(), isNull(), eq(ResponseLocale.ENGLISH))).willReturn(response);

        mockMvc.perform(post("/api/v1/scans/batch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"urls\":[\"ftp://private.invalid/secret\",\"https://example.com\"]}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.results[0].status").value("FAILED"))
                .andExpect(jsonPath("$.data.results[0].error.code").value("INVALID_URL"))
                .andExpect(jsonPath("$.data.results[0].error.fieldErrors.url").exists())
                .andExpect(jsonPath("$.data.results[1].status").value("SKIPPED"))
                .andExpect(jsonPath("$.data.results[1].error").doesNotExist())
                .andExpect(content().string(org.hamcrest.Matchers.not(
                        org.hamcrest.Matchers.containsString("secret"))));
    }

    @Test
    @DisplayName("batch scan rejects an empty or oversized list before reaching the service")
    void batchScanValidatesListBounds() throws Exception {
        mockMvc.perform(post("/api/v1/scans/batch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"urls\":[]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.urls").exists());

        String tooManyUrls = objectMapper.writeValueAsString(java.util.Map.of(
                "urls", java.util.Collections.nCopies(51, "https://example.invalid")));
        mockMvc.perform(post("/api/v1/scans/batch")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(tooManyUrls))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));

        verifyNoInteractions(batchScanService);
    }

    @Test
    @DisplayName("a valid URL returns 200 with the analysis result")
    void validUrlReturnsResult() throws Exception {
        given(scanService.scan(anyString(), isNull(), eq(ResponseLocale.ENGLISH))).willReturn(sampleResponse());

        mockMvc.perform(post("/api/v1/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"https://example.com/account\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.score").value(20))
                .andExpect(jsonPath("$.data.riskLevel").value("MODERATE"))
                .andExpect(jsonPath("$.data.findings[0].ruleId").value("MISSING_HTTPS"))
                .andExpect(jsonPath("$.meta.engineVersion").value("0.1.0"));
    }

    @Test
    @DisplayName("a successful scan keeps the exact public wire field set")
    void successfulScanKeepsExactPublicWireFieldSet() throws Exception {
        given(scanService.scan(anyString(), isNull(), eq(ResponseLocale.ENGLISH))).willReturn(sampleResponse());

        String body = mockMvc.perform(post("/api/v1/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"https://example.com/account\"}"))
                .andExpect(status().isOk())
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode root = objectMapper.readTree(body);
        JsonNode data = root.get("data");
        JsonNode normalized = data.get("normalized");
        JsonNode finding = data.get("findings").get(0);

        assertThat(fieldNames(root)).containsExactlyInAnyOrder("data", "meta");
        assertThat(fieldNames(data))
                .containsExactlyInAnyOrder(
                        "scanId", "input", "normalized", "score", "riskLevel", "findings", "analyzedAt");
        assertThat(fieldNames(normalized))
                .containsExactlyInAnyOrder(
                        "scheme",
                        "host",
                        "asciiHost",
                        "registrableDomain",
                        "port",
                        "path",
                        "queryPresent",
                        "fragmentPresent");
        assertThat(fieldNames(finding))
                .containsExactlyInAnyOrder("ruleId", "severity", "points", "title", "explanation");
        assertThat(finding.has("evidence")).as("null optional evidence remains omitted").isFalse();
        assertThat(fieldNames(root.get("meta"))).containsExactly("engineVersion");
    }

    @Test
    @DisplayName("a blank url is rejected before reaching the service")
    void blankUrlIsRejected() throws Exception {
        mockMvc.perform(post("/api/v1/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.url").exists());
    }

    @Test
    @DisplayName("a url over the maximum length is rejected before reaching the service")
    void overlongUrlIsRejected() throws Exception {
        String overlong = "https://example.com/" + "a".repeat(2048);

        mockMvc.perform(post("/api/v1/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"" + overlong + "\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    @Test
    @DisplayName("an unsupported scheme is reported as INVALID_URL")
    void unsupportedSchemeReturnsInvalidUrl() throws Exception {
        given(scanService.scan(anyString(), isNull(), eq(ResponseLocale.ENGLISH)))
                .willThrow(new InvalidUrlException("Only http and https are supported"));

        mockMvc.perform(post("/api/v1/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"ftp://example.com/file\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_URL"))
                .andExpect(jsonPath("$.fieldErrors.url").exists());
    }

    @Test
    @DisplayName("a rule failure returns a generic 500 with no partial result, ever")
    void ruleFailureReturnsGenericErrorWithNoPartialResult() throws Exception {
        given(scanService.scan(anyString(), isNull(), eq(ResponseLocale.ENGLISH)))
                .willThrow(new RuleExecutionException("EXCESSIVE_URL_LENGTH", "IllegalStateException"));

        mockMvc.perform(post("/api/v1/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"https://example.com/account\"}"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.code").value("INTERNAL_ERROR"))
                .andExpect(jsonPath("$.message").value("The request could not be completed. Please try again later."))
                .andExpect(jsonPath("$.data").doesNotExist())
                .andExpect(jsonPath("$.score").doesNotExist())
                .andExpect(jsonPath("$.findings").doesNotExist());
    }

    @Test
    @DisplayName("malformed JSON is rejected without reaching the service")
    void malformedJsonIsRejected() throws Exception {
        mockMvc.perform(post("/api/v1/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{not json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("MALFORMED_REQUEST"));
    }

    @Test
    @DisplayName("the response never exposes the raw submitted input, only the redacted value")
    void responseNeverExposesRawInput() throws Exception {
        given(scanService.scan(anyString(), isNull(), eq(ResponseLocale.ENGLISH))).willReturn(sampleResponse());

        mockMvc.perform(post("/api/v1/scans")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"https://example.com/account?token=secret\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.input").value("https://example.com/account"))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("token=secret"))))
                .andExpect(jsonPath("$.data.originalInput").doesNotExist());
    }

    @Test
    @DisplayName("a Vietnamese language header selects Vietnamese response mapping")
    void vietnameseHeaderSelectsVietnameseResponseLocale() throws Exception {
        given(scanService.scan(anyString(), isNull(), eq(ResponseLocale.VIETNAMESE))).willReturn(sampleResponse());

        mockMvc.perform(post("/api/v1/scans")
                        .header("Accept-Language", "vi-VN")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"url\":\"https://example.com/account\"}"))
                .andExpect(status().isOk());
    }

    @Test
    @DisplayName("English, unsupported, and malformed language headers select English response mapping")
    void nonVietnameseHeadersSelectEnglishResponseLocale() throws Exception {
        for (String header : List.of("en", "fr-FR", "vi;q=not-a-number")) {
            given(scanService.scan(anyString(), isNull(), eq(ResponseLocale.ENGLISH))).willReturn(sampleResponse());

            mockMvc.perform(post("/api/v1/scans")
                            .header("Accept-Language", header)
                            .contentType(MediaType.APPLICATION_JSON)
                            .content("{\"url\":\"https://example.com/account\"}"))
                    .andExpect(status().isOk());
        }
    }

    @Test
    @DisplayName("the history collection returns only the approved privacy-safe summary shape")
    void historyCollectionReturnsSafeSummaryShape() throws Exception {
        given(scanService.list(isNull(), eq(2), isNull())).willReturn(sampleHistoryList());

        String body = mockMvc.perform(get("/api/v1/scans").param("limit", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].displayValue").value("https://example.com/account"))
                .andExpect(jsonPath("$.data.items[0].findingCount").value(1))
                .andExpect(jsonPath("$.data.nextCursor").value("opaque-cursor"))
                .andExpect(jsonPath("$.meta.retentionDays").value(30))
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode root = objectMapper.readTree(body);
        JsonNode item = root.path("data").path("items").get(0);
        assertThat(fieldNames(root)).containsExactlyInAnyOrder("data", "meta");
        assertThat(fieldNames(root.path("data"))).containsExactlyInAnyOrder("items", "nextCursor");
        assertThat(fieldNames(item))
                .containsExactlyInAnyOrder(
                        "scanId",
                        "displayValue",
                        "registrableDomain",
                        "score",
                        "riskLevel",
                        "findingCount",
                        "analyzedAt");
        assertThat(body).doesNotContain("query-secret", "fragment-secret", "credential");
    }

    @Test
    @DisplayName("invalid history parameters use the existing validation envelope")
    void invalidHistoryParametersReturnValidationEnvelope() throws Exception {
        given(scanService.list(isNull(), eq(0), isNull()))
                .willThrow(InvalidScanHistoryRequestException.invalidLimit());

        mockMvc.perform(get("/api/v1/scans").param("limit", "0"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.limit").value("Enter a value from 1 to 50."));
    }

    @Test
    @DisplayName("history filters stay in the private collection contract")
    void historyFiltersAreForwarded() throws Exception {
        given(scanService.list(isNull(), eq(20), isNull(), eq("HIGH"), eq("MISSING_HTTPS")))
                .willReturn(sampleHistoryList());

        mockMvc.perform(get("/api/v1/scans")
                        .param("limit", "20")
                        .param("riskLevel", "HIGH")
                        .param("ruleId", "MISSING_HTTPS"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].riskLevel").value("MODERATE"));
    }

    @Test
    @DisplayName("invalid history filters use the fixed validation envelope without echoing input")
    void invalidHistoryFilterReturnsValidationEnvelope() throws Exception {
        String invalidRule = "query-secret-rule";
        given(scanService.list(isNull(), isNull(), isNull(), eq("SAFE"), eq(invalidRule)))
                .willThrow(InvalidScanHistoryRequestException.invalidRiskLevel());

        mockMvc.perform(get("/api/v1/scans")
                        .param("riskLevel", "SAFE")
                        .param("ruleId", invalidRule))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.riskLevel").exists())
                .andExpect(content().string(org.hamcrest.Matchers.not(
                        org.hamcrest.Matchers.containsString(invalidRule))));
    }

    @Test
    @DisplayName("insights return only aggregate data and localized backend-owned titles")
    void insightsResponseUsesSafeAggregateShape() throws Exception {
        given(scanService.insights(isNull(), eq(7), eq(ResponseLocale.VIETNAMESE)))
                .willReturn(sampleInsights());

        String body = mockMvc.perform(get("/api/v1/scans/insights")
                        .param("windowDays", "7")
                        .header("Accept-Language", "vi-VN"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.windowDays").value(7))
                .andExpect(jsonPath("$.data.totalScans").value(4))
                .andExpect(jsonPath("$.data.riskDistribution.LOW").value(1))
                .andExpect(jsonPath("$.data.topFindings[0].ruleId").value("MISSING_HTTPS"))
                .andExpect(jsonPath("$.data.topFindings[0].title").value("Kết nối không được mã hóa"))
                .andExpect(jsonPath("$.meta.retentionDays").value(30))
                .andReturn()
                .getResponse()
                .getContentAsString();

        JsonNode root = objectMapper.readTree(body);
        assertThat(fieldNames(root)).containsExactlyInAnyOrder("data", "meta");
        assertThat(fieldNames(root.path("data"))).containsExactlyInAnyOrder(
                "windowDays", "totalScans", "scansLast7Days", "previous7Days", "riskDistribution", "topFindings");
        assertThat(fieldNames(root.path("data").path("topFindings").get(0)))
                .containsExactlyInAnyOrder("ruleId", "title", "count");
        assertThat(body).doesNotContain("query-secret", "fragment-secret", "credential", "evidence");
    }

    @Test
    @DisplayName("a non-numeric history limit is a safe validation error, never an internal error")
    void nonNumericHistoryLimitReturnsValidationEnvelope() throws Exception {
        mockMvc.perform(get("/api/v1/scans").param("limit", "not-a-number"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                .andExpect(jsonPath("$.fieldErrors.limit").value("Enter a value in the expected format."))
                .andExpect(content().string(org.hamcrest.Matchers.not(
                        org.hamcrest.Matchers.containsString("not-a-number"))));

        verifyNoInteractions(scanService);
    }

    @Test
    @DisplayName("an administrator principal cannot list licensed-device scan history")
    void adminPrincipalCannotListHistory() throws Exception {
        AdminIdentity admin = new AdminIdentity(UUID.randomUUID(), "ops", UUID.randomUUID(), Instant.MAX);

        mockMvc.perform(get("/api/v1/scans")
                        .principal(new UsernamePasswordAuthenticationToken(admin, null)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("ops"))));

        verifyNoInteractions(scanService);
    }

    @Test
    @DisplayName("a retained scan is returned with the existing response shape")
    void retainedScanReturnsExistingResponseShape() throws Exception {
        UUID scanId = UUID.fromString("2ce16fb9-d52d-4310-8d45-a4e48f31889e");
        given(scanService.get(eq(scanId.toString()), isNull(), eq(ResponseLocale.ENGLISH))).willReturn(sampleResponse());

        mockMvc.perform(get("/api/v1/scans/{scanId}", scanId))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.scanId").value(scanId.toString()))
                .andExpect(jsonPath("$.data.input").value("https://example.com/account"))
                .andExpect(jsonPath("$.data.findings[0].ruleId").value("MISSING_HTTPS"))
                .andExpect(jsonPath("$.meta.engineVersion").value("0.1.0"));
    }

    @Test
    @DisplayName("a missing, malformed, or expired scan ID returns safe SCAN_NOT_FOUND")
    void missingScanReturnsSafeNotFound() throws Exception {
        given(scanService.get(eq("not-a-uuid"), isNull(), eq(ResponseLocale.ENGLISH)))
                .willThrow(new ScanNotFoundException());

        mockMvc.perform(get("/api/v1/scans/not-a-uuid"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("SCAN_NOT_FOUND"))
                .andExpect(jsonPath("$.message").value("The requested scan could not be found."))
                .andExpect(jsonPath("$.traceId").isNotEmpty())
                .andExpect(jsonPath("$.exception").doesNotExist());
    }

    @Test
    @DisplayName("an administrator's own principal is rejected with a clean 403, never treated as anonymous")
    void adminPrincipalIsRejectedWithForbidden() throws Exception {
        UUID scanId = UUID.fromString("2ce16fb9-d52d-4310-8d45-a4e48f31889e");
        AdminIdentity admin = new AdminIdentity(UUID.randomUUID(), "ops", UUID.randomUUID(), Instant.MAX);

        mockMvc.perform(get("/api/v1/scans/{scanId}", scanId)
                        .principal(new UsernamePasswordAuthenticationToken(admin, null)))
                .andExpect(status().isForbidden())
                .andExpect(jsonPath("$.code").value("FORBIDDEN"))
                .andExpect(content().string(org.hamcrest.Matchers.not(org.hamcrest.Matchers.containsString("ops"))));

        verifyNoInteractions(scanService);
    }

    private static Set<String> fieldNames(JsonNode node) {
        Set<String> names = new LinkedHashSet<>();
        node.fieldNames().forEachRemaining(names::add);
        return names;
    }

    private static ScanResponse sampleResponse() {
        NormalizedUrlResponse normalized = new NormalizedUrlResponse(
                "https", "example.com", "example.com", "example.com", null, "/account", false, false);
        FindingResponse finding = new FindingResponse(
                "MISSING_HTTPS", Severity.LOW, 20, "Connection is not encrypted", "explanation", null);
        ScanDataResponse data = new ScanDataResponse(
                UUID.fromString("2ce16fb9-d52d-4310-8d45-a4e48f31889e"),
                "https://example.com/account",
                normalized,
                20,
                RiskLevel.MODERATE,
                List.of(finding),
                Instant.parse("2026-08-12T00:00:00Z"));
        return new ScanResponse(data, new ScanResponse.ScanMeta("0.1.0"));
    }

    private static ScanHistoryListResponse sampleHistoryList() {
        ScanHistoryListResponse.Item item = new ScanHistoryListResponse.Item(
                UUID.fromString("2ce16fb9-d52d-4310-8d45-a4e48f31889e"),
                "https://example.com/account",
                "example.com",
                20,
                RiskLevel.MODERATE,
                1,
                Instant.parse("2026-08-12T00:00:00Z"));
        return new ScanHistoryListResponse(
                new ScanHistoryListResponse.Data(List.of(item), "opaque-cursor"),
                new ScanHistoryListResponse.Meta(30));
    }

    private static ScanInsightsResponse sampleInsights() {
        return new ScanInsightsResponse(
                new ScanInsightsResponse.Data(
                        7,
                        4,
                        2,
                        1,
                        java.util.Map.of(
                                RiskLevel.LOW, 1L,
                                RiskLevel.MODERATE, 1L,
                                RiskLevel.HIGH, 1L,
                                RiskLevel.CRITICAL, 1L),
                        List.of(new ScanInsightsResponse.TopFinding(
                                "MISSING_HTTPS", "Kết nối không được mã hóa", 2))),
                new ScanInsightsResponse.Meta(30));
    }
}
