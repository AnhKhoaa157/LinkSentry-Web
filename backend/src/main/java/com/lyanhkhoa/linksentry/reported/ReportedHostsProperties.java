package com.lyanhkhoa.linksentry.reported;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.net.URI;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.validation.annotation.Validated;

/**
 * Where the list of reported hosts comes from, bound from {@code linksentry.reported-hosts.*}.
 *
 * @param enabled  turns the download on; without it no host counts as reported
 * @param url      a text file with one host a line
 * @param minHosts a shorter list is taken for a broken download and not used
 */
@Validated
@ConfigurationProperties(prefix = "linksentry.reported-hosts")
public record ReportedHostsProperties(boolean enabled, @NotNull URI url, @Min(1) int minHosts) {}
