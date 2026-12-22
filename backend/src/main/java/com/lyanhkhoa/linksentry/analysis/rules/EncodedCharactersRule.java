package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.nio.ByteBuffer;
import java.nio.charset.CharacterCodingException;
import java.nio.charset.StandardCharsets;
import java.util.HexFormat;
import java.util.Objects;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Flags links whose path contains percent-encoded characters.
 *
 * <p><strong>Scope, stated precisely so this rule is never assumed to catch more
 * than it does:</strong> it inspects only {@link NormalizedUrl#path()}, and only
 * for a {@code %XX} sequence other than letters outside ASCII (Vietnamese, for
 * example), which every browser must encode. It never reads the query or fragment (which routinely carry legitimate tokens and are not
 * evidence of obfuscation on their own), and it does not attempt to detect nested
 * or double percent-encoding. It also does not re-check the authority component
 * for {@code @}-based user-info tricks — {@link
 * com.lyanhkhoa.linksentry.analysis.normalization.UrlNormalizer} already rejects
 * those as an invalid URL before any rule runs, so a rule never sees one.
 *
 * <p>Encoding in a path can be entirely ordinary, but it is also a way to obscure
 * a suspicious path segment from a quick visual read, so its mere presence is
 * surfaced as a weak signal.
 */
public final class EncodedCharactersRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "ENCODED_CHARACTERS";

    private static final Severity SEVERITY = Severity.LOW;

    private static final int POINTS = 10;

    private static final String TITLE = "Link path contains encoded characters";

    private static final String EXPLANATION =
            "Part of this address's path is percent-encoded rather than shown in plain "
                    + "text. This is often harmless, but it can also be used to disguise "
                    + "characters that would otherwise look suspicious at a glance.";

    private static final Pattern PERCENT_ENCODED_RUN = Pattern.compile("(?:%[0-9A-Fa-f]{2})+");

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        boolean suspicious = PERCENT_ENCODED_RUN.matcher(url.path()).results()
                .anyMatch(run -> !isNonAsciiText(run.group()));
        if (!suspicious) {
            return Optional.empty();
        }
        return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION));
    }

    /**
     * Whether the run is only UTF-8 letters, digits, and combining marks outside
     * ASCII. A URL cannot carry those unencoded, so they disguise nothing. Encoded
     * ASCII, invalid UTF-8, and invisible characters all return false.
     */
    private static boolean isNonAsciiText(String run) {
        byte[] bytes = HexFormat.of().parseHex(run.replace("%", ""));
        try {
            return StandardCharsets.UTF_8.newDecoder().decode(ByteBuffer.wrap(bytes)).codePoints()
                    .allMatch(c -> c > 127 && (Character.isLetterOrDigit(c)
                            || Character.getType(c) == Character.NON_SPACING_MARK
                            || Character.getType(c) == Character.COMBINING_SPACING_MARK));
        } catch (CharacterCodingException exception) {
            return false;
        }
    }
}
