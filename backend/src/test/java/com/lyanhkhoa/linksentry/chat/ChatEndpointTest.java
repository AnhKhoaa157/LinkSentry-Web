package com.lyanhkhoa.linksentry.chat;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

/** The default configuration: reachable anonymously, but switched off. */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ChatEndpointTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    @DisplayName("is off by default and says so without a reason")
    void offByDefault() throws Exception {
        send("{\"messages\":[{\"role\":\"USER\",\"content\":\"Hi\"}]}")
                .andExpect(status().isServiceUnavailable())
                .andExpect(jsonPath("$.code").value("CHAT_UNAVAILABLE"));
    }

    @Test
    @DisplayName("rejects an empty conversation")
    void rejectsEmpty() throws Exception {
        send("{\"messages\":[]}")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"));
    }

    private org.springframework.test.web.servlet.ResultActions send(String json) throws Exception {
        return mockMvc.perform(
                post("/api/v1/chat").contentType(MediaType.APPLICATION_JSON).content(json));
    }
}
