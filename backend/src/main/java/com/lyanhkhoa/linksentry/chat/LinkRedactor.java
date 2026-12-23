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
                    + "|[^\\s@]{1,64}@[\\p{L}\\p{M}\\p{N}.-]{1,255}"
                    // A name with letters outside a-z, which can pass for them. Vietnamese text without a
                    // space after a full stop looks alike, so this needs a common ending or a path.
                    + "|(?<![\\p{L}\\p{M}\\p{N}-])[\\p{L}\\p{M}\\p{N}-]{1,63}(?:\\.[\\p{L}\\p{M}\\p{N}-]{1,63}){0,10}"
                    + "\\.(?:(?:com|net|org|vn|info|biz|top|xyz|vip|club|online|site|shop|store|icu|cc|live|click"
                    + "|link|life|world|pro|app|dev|asia|website|tech|win|loan|bond|monster|cyou|sbs|cfd|ru|cn)"
                    + "(?![\\p{L}\\p{M}\\p{N}])(?:\\.[\\p{L}\\p{M}\\p{N}-]{1,63}){0,10}(?:[/:?#]\\S*)?|\\p{L}{2,24}/\\S+)"
                    + "|\\b\\d{1,3}(?:\\.\\d{1,3}){3}\\b\\S*"
                    // A dotted ASCII name followed by a path or port, or ending in a two-to-24-letter label.
                    // No site ends in ".hcm" or the file endings: "TP.HCM" and "cap-nhat.apk" are no links.
                    + "|(?<![\\p{L}\\p{M}\\p{N}-])(?![a-z0-9-]{1,63}(?:\\.\\d{1,9}){0,5}\\."
                    + "(?:hcm|pdf|docx?|xlsx?|jpe?g|png|apk|exe|rar|txt|html|js)"
                    + "(?![\\p{L}\\p{M}\\p{N}/]|[.:?#-][\\p{L}\\p{N}]))"
                    + "[a-z0-9-]{1,63}(?:\\.[a-z0-9-]{1,63}){0,10}\\.[a-z]{2,24}"
                    + "(?![\\p{L}\\p{M}\\p{N}])(?:[/:?#]\\S*)?",
            Pattern.CASE_INSENSITIVE);

    private LinkRedactor() {}

    static String redact(String text) {
        return LINK.matcher(text).replaceAll(java.util.regex.Matcher.quoteReplacement(PLACEHOLDER));
    }
}
