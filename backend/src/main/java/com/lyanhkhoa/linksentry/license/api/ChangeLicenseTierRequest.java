package com.lyanhkhoa.linksentry.license.api;

import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import jakarta.validation.constraints.NotNull;

/** Request body of {@code POST /api/v1/admin/licenses/{licenseId}/tier}. */
public record ChangeLicenseTierRequest(@NotNull(message = "Choose a tier.") LicenseTier tier) {}
