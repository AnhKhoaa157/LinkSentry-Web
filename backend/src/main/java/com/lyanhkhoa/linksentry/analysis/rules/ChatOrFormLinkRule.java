package com.lyanhkhoa.linksentry.analysis.rules;

import com.lyanhkhoa.linksentry.analysis.domain.AnalysisRule;
import com.lyanhkhoa.linksentry.analysis.domain.NormalizedUrl;
import com.lyanhkhoa.linksentry.analysis.domain.RuleFinding;
import com.lyanhkhoa.linksentry.analysis.domain.Severity;
import java.util.List;
import java.util.Objects;
import java.util.Optional;

/**
 * Flags a link to a chat, group or online form on a service where anyone can create one.
 *
 * <p>Such a link has a well-known domain and no other warning sign, while the person behind it can
 * take any name. The points stay below the {@code MODERATE} band because most such links are
 * ordinary; the service's own home page is not reported.
 */
public final class ChatOrFormLinkRule implements AnalysisRule {

    /** Stable machine-readable identifier for this rule. */
    public static final String RULE_ID = "CHAT_OR_FORM_LINK";

    private static final Severity SEVERITY = Severity.LOW;

    private static final int POINTS = 5;

    private static final String TITLE = "Chat or form that anyone can create";

    private static final String EXPLANATION =
            "This link opens a chat, a group or an online form on a service where anyone can create one under any "
                    + "name and picture. The domain belongs to the service, so it does not tell you who is behind "
                    + "the link. Do not give a password, an OTP code or card details there. Many ordinary people "
                    + "use such links, so on its own this is only a weak signal.";

    private final List<String> addresses;

    /**
     * @param addresses a hostname ({@code t.me}), a hostname with the start of a path
     *                  ({@code docs.google.com/forms}), or a dot and a domain that gives each
     *                  user a subdomain ({@code .typeform.com})
     */
    public ChatOrFormLinkRule(List<String> addresses) {
        this.addresses = List.copyOf(addresses);
    }

    @Override
    public String id() {
        return RULE_ID;
    }

    @Override
    public Optional<RuleFinding> analyze(NormalizedUrl url) {
        Objects.requireNonNull(url, "url");
        String host = url.asciiHost();
        String address = host + url.path();
        boolean matches = addresses.stream()
                .anyMatch(known -> known.startsWith(".")
                        ? host.endsWith(known) && !host.equals("www" + known)
                        : address.startsWith(known + "/") && address.length() > known.length() + 1);
        return matches
                ? Optional.of(RuleFinding.of(RULE_ID, SEVERITY, POINTS, TITLE, EXPLANATION))
                : Optional.empty();
    }
}
