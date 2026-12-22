package com.lyanhkhoa.linksentry.scan.application;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import com.lyanhkhoa.linksentry.history.domain.ScanHistoryRepository;
import com.lyanhkhoa.linksentry.license.domain.License;
import com.lyanhkhoa.linksentry.license.domain.LicenseRepository;
import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.time.ZoneOffset;
import java.util.Optional;
import java.util.UUID;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class LicenseScanQuotaTest {

    private static final Instant NOW = Instant.parse("2026-12-22T00:00:00Z");
    private static final UUID LICENSE_ID = UUID.randomUUID();

    private final LicenseRepository licenses = mock(LicenseRepository.class);
    private final ScanHistoryRepository history = mock(ScanHistoryRepository.class);
    private final LicenseScanQuota quota =
            new LicenseScanQuota(licenses, history, Clock.fixed(NOW, ZoneOffset.UTC));

    @Test
    @DisplayName("Plus has 100 scans in a rolling 24 hours")
    void plus() {
        license(LicenseTier.PLUS);
        when(history.countSince(LICENSE_ID, NOW.minus(Duration.ofHours(24)))).thenReturn(99L, 100L, 101L);

        assertThat(quota.remaining(LICENSE_ID)).isEqualTo(1);
        assertThat(quota.remaining(LICENSE_ID)).isZero();
        assertThat(quota.remaining(LICENSE_ID)).isZero();
    }

    @Test
    @DisplayName("Team has no scan limit")
    void team() {
        license(LicenseTier.TEAM);

        assertThat(quota.remaining(LICENSE_ID)).isEqualTo(Long.MAX_VALUE);
    }

    private void license(LicenseTier tier) {
        when(licenses.findById(LICENSE_ID))
                .thenReturn(Optional.of(new License(LICENSE_ID, "label", tier, null, 3, null, NOW)));
    }
}
