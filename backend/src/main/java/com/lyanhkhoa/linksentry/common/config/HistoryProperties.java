package com.lyanhkhoa.linksentry.common.config;

import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import jakarta.validation.constraints.Min;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Retention policy for owner-bound scan history snapshots.
 *
 * @param retentionDays     days kept for a {@code PLUS} license
 * @param teamRetentionDays days kept for a {@code TEAM} license
 */
@Validated
@ConfigurationProperties(prefix = "linksentry.history")
public record HistoryProperties(@Min(1) int retentionDays, @Min(1) int teamRetentionDays) {

    public int retentionDays(LicenseTier tier) {
        return tier == LicenseTier.TEAM ? teamRetentionDays : retentionDays;
    }
}
