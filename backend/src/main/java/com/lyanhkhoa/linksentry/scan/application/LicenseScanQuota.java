package com.lyanhkhoa.linksentry.scan.application;

import com.lyanhkhoa.linksentry.history.domain.ScanHistoryRepository;
import com.lyanhkhoa.linksentry.license.domain.License;
import com.lyanhkhoa.linksentry.license.domain.LicenseRepository;
import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.UUID;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Rolling 24-hour scan allowance of a license, counted from its retained scans, so there is no second
 * counter to keep in step. Concurrent requests can pass the check together and go slightly over the
 * limit; the per-address rate limit bounds by how much.
 */
@Component
public class LicenseScanQuota {

    private static final Duration WINDOW = Duration.ofHours(24);

    private final LicenseRepository licenseRepository;
    private final ScanHistoryRepository historyRepository;
    private final Clock clock;

    public LicenseScanQuota(
            LicenseRepository licenseRepository, ScanHistoryRepository historyRepository, Clock clock) {
        this.licenseRepository = licenseRepository;
        this.historyRepository = historyRepository;
        this.clock = clock;
    }

    /** Scans the license may still run now; {@link Long#MAX_VALUE} when its tier has no limit. */
    @Transactional(readOnly = true)
    public long remaining(UUID licenseId) {
        LicenseTier tier = licenseRepository.findById(licenseId).map(License::tier).orElse(LicenseTier.PLUS);
        if (tier.hasUnlimitedScans()) {
            return Long.MAX_VALUE;
        }
        long used = historyRepository.countSince(licenseId, Instant.now(clock).minus(WINDOW));
        return Math.max(0, tier.dailyScans() - used);
    }
}
