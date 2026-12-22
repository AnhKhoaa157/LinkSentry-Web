package com.lyanhkhoa.linksentry.common.security;

import java.io.IOException;

/** The body of a request passed {@link RequestSizeLimitFilter#MAX_BODY_BYTES} while it was being read. */
public final class RequestTooLargeException extends IOException {

    private static final long serialVersionUID = 1L;

    RequestTooLargeException() {
        super("The request body is too large");
    }
}
