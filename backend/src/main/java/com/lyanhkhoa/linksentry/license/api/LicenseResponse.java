package com.lyanhkhoa.linksentry.license.api;

import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import java.time.Instant;
import java.util.List;
import java.util.UUID;

/** Full detail for one license, returned by create and by-ID lookup. */
public record LicenseResponse(
        UUID licenseId,
        String label,
        LicenseTier tier,
        Instant expiresAt,
        int maxDevices,
        boolean revoked,
        Instant createdAt,
        List<DeviceSummaryResponse> devices) {}
