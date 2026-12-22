package com.lyanhkhoa.linksentry.history.application;

import com.lyanhkhoa.linksentry.common.config.HistoryProperties;
import com.lyanhkhoa.linksentry.history.domain.ScanHistoryRepository;
import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import java.time.Clock;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Removes snapshots older than the retention window of the license that owns them. */
@Service
public class ScanHistoryRetentionService {

    private final ScanHistoryRepository repository;
    private final HistoryProperties historyProperties;
    private final Clock clock;

    public ScanHistoryRetentionService(
            ScanHistoryRepository repository, HistoryProperties historyProperties, Clock clock) {
        this.repository = repository;
        this.historyProperties = historyProperties;
        this.clock = clock;
    }

    /**
     * Scheduled hourly in UTC. The public method is also directly callable from
     * tests, so retention behavior never depends on waiting for a scheduler tick.
     */
    @Scheduled(cron = "0 0 * * * *", zone = "UTC")
    @Transactional
    public void purgeExpired() {
        Instant now = Instant.now(clock);
        for (LicenseTier tier : LicenseTier.values()) {
            repository.deleteOlderThan(cutoff(now, historyProperties.retentionDays(tier)), tier);
        }
        repository.deleteUnownedOlderThan(cutoff(now, historyProperties.retentionDays()));
    }

    private static Instant cutoff(Instant now, int retentionDays) {
        return now.minus(retentionDays, ChronoUnit.DAYS);
    }
}
