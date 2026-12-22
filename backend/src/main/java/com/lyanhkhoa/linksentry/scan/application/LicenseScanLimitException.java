package com.lyanhkhoa.linksentry.scan.application;

/** The license has used its scans for the current 24 hours. */
public class LicenseScanLimitException extends RuntimeException {

    public static final String CODE = "LICENSE_SCAN_LIMIT_REACHED";
    public static final String MESSAGE = "This license has used its scans for the last 24 hours.";

    public LicenseScanLimitException() {
        super(MESSAGE);
    }
}
