package com.lyanhkhoa.linksentry.license.domain;

/**
 * What one license allows. A device without an active license is on the free allowance, which has no
 * tier here: its scan quota is {@code linksentry.anonymous-trial}, and its other limits are the
 * {@code FREE_*} constants. History retention per tier is {@code linksentry.history}.
 *
 * <p>Scores and findings are the same everywhere; only volume differs.
 */
public enum LicenseTier {
    PLUS(100, 10, 50, 3),
    TEAM(Integer.MAX_VALUE, 50, 200, 20);

    public static final int FREE_BATCH_LIMIT = 3;
    public static final int FREE_DAILY_CHATS = 5;

    /** The largest batch any tier accepts. */
    public static final int MAX_BATCH_LIMIT = 50;

    private final int dailyScans;
    private final int batchLimit;
    private final int dailyChats;
    private final int defaultMaxDevices;

    LicenseTier(int dailyScans, int batchLimit, int dailyChats, int defaultMaxDevices) {
        this.dailyScans = dailyScans;
        this.batchLimit = batchLimit;
        this.dailyChats = dailyChats;
        this.defaultMaxDevices = defaultMaxDevices;
    }

    public boolean hasUnlimitedScans() {
        return dailyScans == Integer.MAX_VALUE;
    }

    /** Scans per rolling 24 hours, shared by every device on the license. */
    public int dailyScans() {
        return dailyScans;
    }

    public int batchLimit() {
        return batchLimit;
    }

    /** Chatbot questions per UTC day, shared by every device on the license. */
    public int dailyChats() {
        return dailyChats;
    }

    /** Device cap used when an administrator does not give one. */
    public int defaultMaxDevices() {
        return defaultMaxDevices;
    }
}
