package com.lyanhkhoa.linksentry.analysis.rules;

import com.google.common.net.InternetDomainName;
import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.Objects;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Flags a registered name that keeps switching between letters and digits
 * (e.g. {@code a8f3k2j9x7q1.top}).
 *
 * <p>Only that alternation is counted, and {@code 4x4} or {@code 24x7} counts as one number.
 * Long consonant runs are ignored because Vietnamese abbreviations such as
 * {@code bhxhtphcm} have them. Names under a hosting provider's suffix, such as
 * {@code cloudfront.net}, are assigned by the provider and are skipped.
 */
public final class RandomLookingDomainRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "RANDOM_LOOKING_DOMAIN";

    private static final Severity SEVERITY = Severity.LOW;

    private static final int POINTS = 10;

    private static final String TITLE = "Domain name looks randomly generated";

    private static final String EXPLANATION =
            "The registered domain mixes letters and digits in a way people rarely choose. Such names are often "
                    + "generated in bulk for short-lived sites, though some ordinary services use them too.";

    private static final int MIN_LENGTH = 8;
    private static final int MIN_SWITCHES = 4;
    private static final Pattern TIMES_SIGN = Pattern.compile("(?<=\\d)x(?=\\d)");

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        String domain = url.registrableDomain();
        if (domain == null || domain.startsWith("xn--")) {
            return Optional.empty();
        }
        String name = TIMES_SIGN.matcher(domain.substring(0, domain.indexOf('.'))).replaceAll("0");
        if (name.length() < MIN_LENGTH || switches(name) < MIN_SWITCHES || !isRegistryDomain(domain)) {
            return Optional.empty();
        }
        return Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION));
    }

    private static boolean isRegistryDomain(String domain) {
        InternetDomainName name = InternetDomainName.from(domain);
        return name.isTopDomainUnderRegistrySuffix();
    }

    /** How often a digit directly follows a letter or a letter directly follows a digit. */
    private static int switches(String name) {
        int switches = 0;
        for (int i = 1; i < name.length(); i++) {
            char previous = name.charAt(i - 1);
            char current = name.charAt(i);
            if (previous != '-' && current != '-' && Character.isDigit(previous) != Character.isDigit(current)) {
                switches++;
            }
        }
        return switches;
    }
}
