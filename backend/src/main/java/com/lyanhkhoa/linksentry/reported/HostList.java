package com.lyanhkhoa.linksentry.reported;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;

/**
 * A large set of host names as sorted 64-bit fingerprints: eight bytes a name, where 400,000 strings
 * would take a good part of the free server's memory. That an unlisted name has the fingerprint of a
 * listed one is far less likely than a mistake in the list itself.
 */
final class HostList {

    static final HostList EMPTY = new HostList(new long[0]);

    private static final long HASH_START = 0xcbf29ce484222325L;
    private static final long HASH_FACTOR = 0x100000001b3L;

    private final long[] fingerprints;

    private HostList(long[] fingerprints) {
        this.fingerprints = fingerprints;
    }

    /**
     * Reads one host a line. Comments, addresses with a path and anything else that is no host are
     * skipped.
     *
     * @throws IOException when reading fails or the text is longer than {@code maxBytes}
     */
    static HostList read(InputStream text, long maxBytes) throws IOException {
        long[] found = new long[1 << 16];
        int size = 0;
        long total = 0;
        long hash = HASH_START;
        boolean isHost = true;
        boolean hasDot = false;
        byte[] buffer = new byte[1 << 16];
        for (int length = text.read(buffer); length >= 0; length = text.read(buffer)) {
            total += length;
            if (total > maxBytes) {
                throw new IOException("The list is longer than " + maxBytes + " bytes");
            }
            for (int i = 0; i < length; i++) {
                int character = buffer[i];
                if (character == '\n') {
                    if (isHost && hasDot) {
                        if (size == found.length) {
                            found = Arrays.copyOf(found, size * 2);
                        }
                        found[size++] = mixed(hash);
                    }
                    hash = HASH_START;
                    isHost = true;
                    hasDot = false;
                } else if (character != '\r') {
                    hasDot |= character == '.';
                    isHost &= isHostCharacter(character);
                    hash = (hash ^ lowerCase(character)) * HASH_FACTOR;
                }
            }
        }
        if (isHost && hasDot) {
            found = Arrays.copyOf(found, size + 1);
            found[size++] = mixed(hash);
        }
        long[] fingerprints = Arrays.copyOf(found, size);
        Arrays.sort(fingerprints);
        return new HostList(fingerprints);
    }

    boolean contains(String host) {
        long hash = HASH_START;
        for (byte character : host.getBytes(StandardCharsets.UTF_8)) {
            hash = (hash ^ lowerCase(character)) * HASH_FACTOR;
        }
        return Arrays.binarySearch(fingerprints, mixed(hash)) >= 0;
    }

    int size() {
        return fingerprints.length;
    }

    private static boolean isHostCharacter(int character) {
        int lower = lowerCase(character);
        return lower >= 'a' && lower <= 'z'
                || character >= '0' && character <= '9'
                || character == '.'
                || character == '-'
                || character == '_';
    }

    private static int lowerCase(int character) {
        return character >= 'A' && character <= 'Z' ? character + ('a' - 'A') : character;
    }

    /** Spreads what the last characters changed over all 64 bits. */
    private static long mixed(long hash) {
        long mixed = (hash ^ (hash >>> 32)) * 0xd6e8feb86659fd93L;
        return mixed ^ (mixed >>> 32);
    }
}
