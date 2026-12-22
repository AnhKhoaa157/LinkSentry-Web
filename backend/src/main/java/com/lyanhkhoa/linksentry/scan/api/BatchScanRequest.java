package com.lyanhkhoa.linksentry.scan.api;

import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.List;

/** Request body for {@code POST /api/v1/scans/batch}. The caller's tier can lower the limit further. */
public record BatchScanRequest(
        @NotEmpty(message = "Enter at least one URL.")
                @Size(
                        max = LicenseTier.MAX_BATCH_LIMIT,
                        message = "Enter no more than " + LicenseTier.MAX_BATCH_LIMIT + " URLs.")
                List<@NotNull(message = "Enter a URL.") String> urls) {}
