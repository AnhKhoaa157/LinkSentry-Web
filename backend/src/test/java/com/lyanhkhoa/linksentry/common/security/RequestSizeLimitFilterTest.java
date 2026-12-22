package com.lyanhkhoa.linksentry.common.security;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockServletContext;
import org.springframework.security.test.web.servlet.setup.SecurityMockMvcConfigurers;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;

/** Runs through the real security chain and controllers. The chatbot is off here, so a small body gets 503. */
@SpringBootTest(properties = "linksentry.ratelimit.enabled=false")
@ActiveProfiles("test")
class RequestSizeLimitFilterTest {

    @Autowired
    private WebApplicationContext context;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        mockMvc = MockMvcBuilders.webAppContextSetup(context)
                .apply(SecurityMockMvcConfigurers.springSecurity())
                .build();
    }

    @Test
    @DisplayName("a body with a declared length above the limit is refused, and the web app can read why")
    void refusesDeclaredLength() throws Exception {
        mockMvc.perform(post("/api/v1/chat")
                        .header(HttpHeaders.ORIGIN, "http://localhost:5173")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(chatBody(RequestSizeLimitFilter.MAX_BODY_BYTES)))
                .andExpect(status().isContentTooLarge())
                .andExpect(header().string(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, "http://localhost:5173"))
                .andExpect(jsonPath("$.code").value("REQUEST_TOO_LARGE"));
    }

    @Test
    @DisplayName("a chunked body is refused once it has passed the limit")
    void refusesUndeclaredLength() throws Exception {
        mockMvc.perform(servletContext -> chunkedRequest(chatBody(RequestSizeLimitFilter.MAX_BODY_BYTES)))
                .andExpect(status().isContentTooLarge())
                .andExpect(jsonPath("$.code").value("REQUEST_TOO_LARGE"));
    }

    @Test
    @DisplayName("a chunked body below the limit is read as usual")
    void acceptsSmallBody() throws Exception {
        mockMvc.perform(servletContext -> chunkedRequest(chatBody(1000)))
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("CHAT_UNAVAILABLE"));
    }

    private static String chatBody(int contentLength) {
        return "{\"messages\":[{\"role\":\"USER\",\"content\":\"" + "a".repeat(contentLength) + "\"}]}";
    }

    private static MockHttpServletRequest chunkedRequest(String body) {
        MockHttpServletRequest request =
                new MockHttpServletRequest(new MockServletContext(), "POST", "/api/v1/chat") {
                    @Override
                    public int getContentLength() {
                        return -1;
                    }

                    @Override
                    public long getContentLengthLong() {
                        return -1;
                    }
                };
        request.setContentType(MediaType.APPLICATION_JSON_VALUE);
        request.setContent(body.getBytes(java.nio.charset.StandardCharsets.UTF_8));
        return request;
    }
}
