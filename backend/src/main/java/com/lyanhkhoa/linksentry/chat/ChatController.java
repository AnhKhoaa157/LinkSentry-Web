package com.lyanhkhoa.linksentry.chat;

import com.lyanhkhoa.linksentry.common.api.ResponseLocale;
import com.lyanhkhoa.linksentry.common.ratelimit.ClientAddressProperties;
import com.lyanhkhoa.linksentry.common.ratelimit.ClientAddressResolver;
import com.lyanhkhoa.linksentry.common.trial.TrialScanAdmission;
import com.lyanhkhoa.linksentry.license.domain.LicenseTier;
import com.lyanhkhoa.linksentry.license.security.DeviceCredentialHeader;
import com.lyanhkhoa.linksentry.license.security.LicensedDeviceContext;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public, stateless help chatbot. Rate limited per address by {@code common.ratelimit}. */
@RestController
@RequestMapping("/api/v1/chat")
@Tag(name = "Chat", description = "Optional AI help about LinkSentry")
public class ChatController {

    private final ChatService chatService;
    private final TrialScanAdmission devices;
    private final ClientAddressResolver addressResolver;

    public ChatController(
            ChatService chatService, TrialScanAdmission devices, ClientAddressProperties clientAddressProperties) {
        this.chatService = chatService;
        this.devices = devices;
        this.addressResolver = new ClientAddressResolver(clientAddressProperties.trustedHeader());
    }

    @PostMapping
    @Operation(summary = "Answer a question about LinkSentry or an attached scan result")
    public ChatResponse chat(
            @Valid @RequestBody ChatRequest request,
            @RequestHeader(value = HttpHeaders.ACCEPT_LANGUAGE, required = false) String acceptLanguage,
            Authentication authentication,
            HttpServletRequest servletRequest) {
        String reply = chatService.reply(
                request, ResponseLocale.negotiate(acceptLanguage), caller(authentication, servletRequest));
        return new ChatResponse(new ChatResponse.ChatData(reply));
    }

    /** A license is counted as a whole, a free installation by device, anything else by address. */
    private ChatCaller caller(Authentication authentication, HttpServletRequest request) {
        String address = "address:" + addressResolver.resolve(request);
        if (authentication != null && authentication.getPrincipal() instanceof LicensedDeviceContext device) {
            return new ChatCaller("license:" + device.licenseId(), address, device.tier().dailyChats(), true);
        }
        String key = DeviceCredentialHeader.read(request)
                .flatMap(devices::resolveDeviceId)
                .map(deviceId -> "device:" + deviceId)
                .orElse(address);
        return new ChatCaller(key, address, LicenseTier.FREE_DAILY_CHATS, false);
    }
}
