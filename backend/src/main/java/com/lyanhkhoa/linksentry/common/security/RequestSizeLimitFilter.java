package com.lyanhkhoa.linksentry.common.security;

import com.lyanhkhoa.linksentry.common.api.ErrorResponse;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ReadListener;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletInputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletRequestWrapper;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.ObjectMapper;

/**
 * Refuses request bodies above {@link #MAX_BODY_BYTES}. The servlet container has no such limit for
 * JSON, and Bean Validation runs only once the whole body is in memory, so a few huge requests could
 * otherwise exhaust the small heap this service runs with.
 *
 * <p>A declared length is refused at once. A chunked body has none, so it is counted while it is
 * read, and ends in a {@link RequestTooLargeException}.
 */
public final class RequestSizeLimitFilter extends OncePerRequestFilter {

    /** The largest valid body, a full batch of the longest links, is a little over 100 KB. */
    static final int MAX_BODY_BYTES = 256 * 1024;

    public static final String CODE = "REQUEST_TOO_LARGE";
    public static final String MESSAGE = "The request body is too large.";

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();

    @Override
    protected void doFilterInternal(
            HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        if (request.getContentLengthLong() <= MAX_BODY_BYTES) {
            filterChain.doFilter(new LimitedRequest(request), response);
            return;
        }
        response.setStatus(HttpStatus.CONTENT_TOO_LARGE.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        OBJECT_MAPPER.writeValue(
                response.getWriter(), ErrorResponse.of(CODE, MESSAGE, UUID.randomUUID().toString()));
    }

    private static final class LimitedRequest extends HttpServletRequestWrapper {

        private ServletInputStream limited;

        private LimitedRequest(HttpServletRequest request) {
            super(request);
        }

        @Override
        public ServletInputStream getInputStream() throws IOException {
            if (limited == null) {
                limited = new LimitedInputStream(super.getInputStream());
            }
            return limited;
        }
    }

    private static final class LimitedInputStream extends ServletInputStream {

        private final ServletInputStream source;
        private long bytesRead;

        private LimitedInputStream(ServletInputStream source) {
            this.source = source;
        }

        @Override
        public int read() throws IOException {
            int next = source.read();
            count(next == -1 ? 0 : 1);
            return next;
        }

        @Override
        public int read(byte[] buffer, int offset, int length) throws IOException {
            int read = source.read(buffer, offset, length);
            count(Math.max(read, 0));
            return read;
        }

        private void count(int bytes) throws RequestTooLargeException {
            bytesRead += bytes;
            if (bytesRead > MAX_BODY_BYTES) {
                throw new RequestTooLargeException();
            }
        }

        @Override
        public boolean isFinished() {
            return source.isFinished();
        }

        @Override
        public boolean isReady() {
            return source.isReady();
        }

        @Override
        public void setReadListener(ReadListener listener) {
            source.setReadListener(listener);
        }
    }
}
