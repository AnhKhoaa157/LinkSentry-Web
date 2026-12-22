package com.lyanhkhoa.linksentry.history.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import com.lyanhkhoa.linksentry.license.domain.LicenseRepository;
import com.lyanhkhoa.linksentry.license.domain.License;
import com.lyanhkhoa.linksentry.analysis.domain.RiskLevel;
import com.lyanhkhoa.linksentry.common.config.HistoryProperties;
import com.lyanhkhoa.linksentry.history.domain.ScanHistory;
import com.lyanhkhoa.linksentry.history.domain.ScanHistoryCursor;
import com.lyanhkhoa.linksentry.history.domain.ScanHistoryFilter;
import com.lyanhkhoa.linksentry.history.domain.ScanHistoryFindingCount;
import com.lyanhkhoa.linksentry.history.domain.ScanHistoryInsightsAggregate;
import com.lyanhkhoa.linksentry.history.domain.ScanHistoryRepository;
import com.lyanhkhoa.linksentry.history.domain.ScanHistorySummary;
import com.lyanhkhoa.linksentry.history.domain.StoredNormalizedUrl;
import java.time.Clock;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ScanHistoryServiceTest {

    private static final Instant FIXED_NOW = Instant.parse("2026-08-16T12:00:00Z");
    private static final UUID OWNER_ID = UUID.fromString("11111111-1111-4111-8111-111111111111");
    private final LicenseRepository licenseRepository = mock(LicenseRepository.class);
    private final Clock fixedClock = Clock.fixed(FIXED_NOW, ZoneOffset.UTC);

    @Test
    @DisplayName("a Team license keeps history longer than a Plus license")
    void retentionFollowsTier() {
        ScanHistoryService service = new ScanHistoryService(
                mock(ScanHistoryRepository.class), licenseRepository, new HistoryProperties(30, 90), fixedClock);

        when(licenseRepository.findById(OWNER_ID)).thenReturn(Optional.of(license(LicenseTier.PLUS)));
        assertThat(service.retentionDays(OWNER_ID)).isEqualTo(30);
        when(licenseRepository.findById(OWNER_ID)).thenReturn(Optional.of(license(LicenseTier.TEAM)));
        assertThat(service.retentionDays(OWNER_ID)).isEqualTo(90);
    }

    private static License license(LicenseTier tier) {
        return new License(OWNER_ID, "label", tier, null, 2, null, FIXED_NOW);
    }

    @Test
    @DisplayName("save delegates to the repository exactly once with the same snapshot")
    void saveDelegatesToRepositoryOnce() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(30, 90), fixedClock);
        ScanHistory scanHistory = sampleHistory(FIXED_NOW);

        service.save(scanHistory);

        verify(repository).save(scanHistory);
    }

    @Test
    @DisplayName("findRetained computes the retention cutoff from the injected clock, not wall-clock time")
    void findRetainedUsesInjectedClockToComputeCutoff() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        UUID scanId = UUID.randomUUID();
        when(repository.findRetained(eq(scanId), eq(OWNER_ID), any(Instant.class))).thenReturn(Optional.empty());
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(30, 90), fixedClock);

        service.findRetained(scanId, OWNER_ID);

        // 30 days before the fixed clock's instant, computed deterministically.
        verify(repository).findRetained(scanId, OWNER_ID, Instant.parse("2026-07-17T12:00:00Z"));
    }

    @Test
    @DisplayName("findRetained honors a differently configured retention window")
    void findRetainedHonorsConfiguredRetentionDays() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        UUID scanId = UUID.randomUUID();
        when(repository.findRetained(eq(scanId), eq(OWNER_ID), any(Instant.class))).thenReturn(Optional.empty());
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(7, 90), fixedClock);

        service.findRetained(scanId, OWNER_ID);

        verify(repository).findRetained(scanId, OWNER_ID, Instant.parse("2026-08-09T12:00:00Z"));
    }

    @Test
    @DisplayName("findRetained returns empty, without throwing, when the repository has no match")
    void findRetainedReturnsEmptyWhenRepositoryHasNoMatch() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        UUID scanId = UUID.randomUUID();
        when(repository.findRetained(eq(scanId), eq(OWNER_ID), any(Instant.class))).thenReturn(Optional.empty());
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(30, 90), fixedClock);

        assertThat(service.findRetained(scanId, OWNER_ID)).isEmpty();
    }

    @Test
    @DisplayName("listRetained requests one extra row and emits a cursor for the last visible item")
    void listRetainedBuildsStableNextCursor() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(30, 90), fixedClock);
        ScanHistorySummary newest = summary(
                "ffffffff-ffff-4fff-8fff-ffffffffffff", FIXED_NOW.minusSeconds(60));
        ScanHistorySummary second = summary(
                "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee", FIXED_NOW.minusSeconds(120));
        ScanHistorySummary extra = summary(
                "dddddddd-dddd-4ddd-8ddd-dddddddddddd", FIXED_NOW.minusSeconds(180));
        when(repository.findRetainedPage(
                        OWNER_ID,
                        Instant.parse("2026-07-17T12:00:00Z"),
                        Optional.empty(),
                        3))
                .thenReturn(List.of(newest, second, extra));

        ScanHistoryPage page = service.listRetained(OWNER_ID, 2, null);

        assertThat(page.items()).containsExactly(newest, second);
        assertThat(page.retentionDays()).isEqualTo(30);
        assertThat(ScanHistoryCursorCodec.decode(page.nextCursor()))
                .isEqualTo(new ScanHistoryCursor(second.analyzedAt(), second.scanId()));
    }

    @Test
    @DisplayName("listRetained decodes and forwards an opaque cursor without exposing its internals")
    void listRetainedForwardsDecodedCursor() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(30, 90), fixedClock);
        ScanHistoryCursor cursor = new ScanHistoryCursor(
                FIXED_NOW.minusSeconds(120),
                UUID.fromString("eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee"));
        String encoded = ScanHistoryCursorCodec.encode(cursor);
        when(repository.findRetainedPage(
                        OWNER_ID,
                        Instant.parse("2026-07-17T12:00:00Z"),
                        Optional.of(cursor),
                        21))
                .thenReturn(List.of());

        ScanHistoryPage page = service.listRetained(OWNER_ID, null, encoded);

        assertThat(page.items()).isEmpty();
        assertThat(page.nextCursor()).isNull();
    }

    @Test
    @DisplayName("invalid page limits and cursors fail before the repository is called")
    void invalidListParametersFailBeforeRepositoryCall() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(30, 90), fixedClock);

        assertThatThrownBy(() -> service.listRetained(OWNER_ID, 0, null))
                .isInstanceOf(InvalidScanHistoryRequestException.class);
        assertThatThrownBy(() -> service.listRetained(OWNER_ID, 51, null))
                .isInstanceOf(InvalidScanHistoryRequestException.class);
        assertThatThrownBy(() -> service.listRetained(OWNER_ID, 20, "not-a-cursor"))
                .isInstanceOf(InvalidScanHistoryRequestException.class);
        assertThatThrownBy(() -> service.listRetained(OWNER_ID, 20, null, "SAFE", null))
                .isInstanceOf(InvalidScanHistoryRequestException.class);
        assertThatThrownBy(() -> service.listRetained(OWNER_ID, 20, null, null, "not-a-rule"))
                .isInstanceOf(InvalidScanHistoryRequestException.class);
        assertThatThrownBy(() -> service.insights(OWNER_ID, 14))
                .isInstanceOf(InvalidScanHistoryRequestException.class);
        verifyNoInteractions(repository);
    }

    @Test
    @DisplayName("bounded filters are validated and forwarded without changing the opaque cursor")
    void boundedFiltersAreForwarded() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(30, 90), fixedClock);
        ScanHistoryFilter filter = new ScanHistoryFilter(
                Optional.of(RiskLevel.HIGH), Optional.of("MISSING_HTTPS"));
        when(repository.findRetainedPage(
                        OWNER_ID,
                        Instant.parse("2026-07-17T12:00:00Z"),
                        filter,
                        Optional.empty(),
                        21))
                .thenReturn(List.of());

        assertThat(service.listRetained(OWNER_ID, 20, null, "HIGH", "MISSING_HTTPS").items()).isEmpty();
    }

    @Test
    @DisplayName("insights return aggregate invariants and the retention window from the injected clock")
    void insightsUseRetainedAggregateProjection() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(30, 90), fixedClock);
        ScanHistoryInsightsAggregate aggregate = new ScanHistoryInsightsAggregate(
                4,
                2,
                1,
                Map.of(
                        RiskLevel.LOW, 1L,
                        RiskLevel.MODERATE, 1L,
                        RiskLevel.HIGH, 1L,
                        RiskLevel.CRITICAL, 1L),
                List.of(new ScanHistoryFindingCount("MISSING_HTTPS", 2)));
        when(repository.findRetainedInsights(
                        eq(OWNER_ID),
                        eq(Instant.parse("2026-07-17T12:00:00Z")),
                        eq(FIXED_NOW),
                        eq(Instant.parse("2026-07-17T12:00:00Z")),
                        eq(Instant.parse("2026-08-09T12:00:00Z")),
                        eq(Instant.parse("2026-08-02T12:00:00Z")),
                        any(Set.class)))
                .thenReturn(aggregate);

        assertThat(service.insights(OWNER_ID, 30)).isEqualTo(aggregate);
    }

    @Test
    @DisplayName("a missing owner returns an empty page without touching persistence")
    void missingOwnerReturnsEmptyPage() {
        ScanHistoryRepository repository = mock(ScanHistoryRepository.class);
        ScanHistoryService service = new ScanHistoryService(repository, licenseRepository, new HistoryProperties(30, 90), fixedClock);

        ScanHistoryPage page = service.listRetained(null, null, null);

        assertThat(page.items()).isEmpty();
        assertThat(page.nextCursor()).isNull();
        verifyNoInteractions(repository);
    }

    private ScanHistory sampleHistory(Instant analyzedAt) {
        StoredNormalizedUrl normalized = new StoredNormalizedUrl(
                "https", "example.com", "example.com", "example.com", null, "/", true, false);
        return new ScanHistory(
                UUID.randomUUID(), "https://example.com/", normalized, 0, RiskLevel.LOW, List.of(), "0.1.0",
                analyzedAt, OWNER_ID);
    }

    private ScanHistorySummary summary(String scanId, Instant analyzedAt) {
        return new ScanHistorySummary(
                UUID.fromString(scanId),
                "https://example.com/account",
                "example.com",
                40,
                RiskLevel.HIGH,
                2,
                analyzedAt);
    }
}
