package com.lyanhkhoa.linksentry.chat;

/**
 * Who a chat question is counted against.
 *
 * @param key        a license, device or address identity; held in memory only and never logged
 * @param address    the network address asked from; the free questions of one address are capped too
 * @param dailyLimit questions this caller may ask per UTC day
 * @param licensed   licensed callers are not held back by the limit shared by all free visitors
 */
public record ChatCaller(String key, String address, int dailyLimit, boolean licensed) {}
