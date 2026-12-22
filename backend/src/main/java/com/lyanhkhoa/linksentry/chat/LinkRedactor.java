package com.lyanhkhoa.linksentry.chat;

import java.util.regex.Pattern;

/** Replaces links and hostnames in chat text, so a pasted URL never reaches the AI provider. */
final class LinkRedactor {

    static final String PLACEHOLDER = "[link removed]";

    private static final Pattern LINK = Pattern.compile(
            // Any scheme, including defanged ones such as hxxps://.
            "[a-z][a-z0-9+.-]{0,20}:/{1,2}\\S+"
                    + "|\\bwww\\.\\S+"
                    // An address: contains the part before "@" too.
                    + "|[^\\s@]{1,64}@[a-z0-9.-]{1,255}"
                    + "|\\b\\d{1,3}(?:\\.\\d{1,3}){3}\\b\\S*"
                    // A dotted ASCII name followed by a path or port, or ending in a two-to-24-letter label.
                    + "|\\b[a-z0-9-]{1,63}(?:\\.[a-z0-9-]{1,63}){0,10}\\.[a-z]{2,24}\\b(?:[/:?#]\\S*)?",
            Pattern.CASE_INSENSITIVE);

    private LinkRedactor() {}

    static String redact(String text) {
        return LINK.matcher(text).replaceAll(java.util.regex.Matcher.quoteReplacement(PLACEHOLDER));
    }
}
