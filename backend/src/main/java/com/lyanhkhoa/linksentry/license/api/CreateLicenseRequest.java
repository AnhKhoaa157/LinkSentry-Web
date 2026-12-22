package com.lyanhkhoa.linksentry.license.api;

import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.time.Instant;

/**
 * Request body of {@code POST /api/v1/admin/licenses}.
 *
 * @param expiresAt   {@code null} means no expiry
 * @param maxDevices  {@code null} uses the default of the tier
 * @param tier        {@code null} means {@code PLUS}
 */
public record CreateLicenseRequest(
        @NotBlank(message = "Enter a label for this license.")
                @Size(max = 200, message = "Use a label of 200 characters or fewer.")
                String label,
        Instant expiresAt,
        @Min(value = 1, message = "maxDevices must be at least 1.") Integer maxDevices,
        LicenseTier tier) {}
