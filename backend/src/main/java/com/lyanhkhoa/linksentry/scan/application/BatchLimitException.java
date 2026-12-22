package com.lyanhkhoa.linksentry.scan.application;

/** The batch holds more URLs than the caller's tier accepts at once. */
public class BatchLimitException extends RuntimeException {

    public BatchLimitException(int limit) {
        super("Enter no more than " + limit + " URLs.");
    }
}
