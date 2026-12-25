# LinkSentry

LinkSentry is an **explainable URL risk analysis** system. A user submits a URL as text; the backend normalizes that text, runs deterministic static rules, calculates a score, and returns the concrete signals found in the URL.

For example:

```text
https://login.vietcombank.com.vn.evil-domain.xyz/account
```

The registrable domain in this example is `evil-domain.xyz`. The string `vietcombank.com.vn` is only part of the subdomain, which the owner of `evil-domain.xyz` can choose freely. This is one of LinkSentry's main insights: show the user the domain that is actually registered instead of relying on a brand name at the beginning of a hostname.

> **AI currently used:** DeepSeek, only for explaining an existing result and for the optional help chatbot. DeepSeek does not calculate the score, choose the risk level, or receive the raw URL. Production scoring remains a deterministic Java rule engine. The `ml/` directory contains a separate local machine-learning pipeline for research; it is not connected to production scoring.

## Current status

| Component | Status | Notes |
| --- | --- | --- |
| Static URL analysis | Implemented | Text-only; no fetch, DNS lookup, or redirect following |
| Explainable rule engine | Implemented | 22 rules; each finding includes its points and explanation |
| IDNA/Unicode normalization | Implemented | ICU4J UTS #46 with Unicode/UTS #46 data `17.0.0` |
| Device licensing | Implemented | No end-user account; licenses are granted by an administrator |
| M6 persistent trial quota | Implemented in the current code | At most 5 scans per 24 hours for each unlicensed device |
| License types | Implemented | Free (no license), Plus, and Team; see [License types](#license-types) |
| Private scan history | Implemented | Devices under the same license share retained history; 30 days for Plus, 90 for Team |
| Browser extension | Implemented | Chrome/Edge Manifest V3 popup, plus right-click items for a link or a selected text |
| DeepSeek advisory | Optional, disabled by default | Available only for retained scans from licensed devices |
| Help chatbot | Optional, disabled by default | Corner chat about LinkSentry and an attached result; links are removed and long numbers, codes and passwords hidden before text reaches DeepSeek |
| Public list of reported sites | Implemented | Phishing.Database, downloaded daily and looked up on the server; no link is sent to it |
| Local ML toolkit | Implemented independently | Offline train/evaluate/predict; does not affect production scores |
| Whole-message input | Implemented | Paste or share a full SMS; the browser finds the links in it and sends only those |
| One-tap paste | Implemented | On touch screens; the clipboard is read only on that tap, and only the links found in it are sent |
| Readable foreign letters | Implemented | An `xn--` domain is also shown as it reads, with the letters outside a–z marked |
| QR code reader | Implemented | Camera or an image; the code is read in the browser, and only a link found in it is sent |
| Result as an image | Implemented | Drawn in the browser to warn family in a chat app; holds the domain, score, level and main reasons, never the link |
| Transfer codes (VietQR) | Implemented | Shows the bank, account, amount and message of a code before money is sent; read in the browser, nothing is sent or scored |
| Sender's e-mail address | Implemented | Only the domain after the `@` is sent and scored; a free mailbox such as `gmail.com` is explained on the spot |
| Words in a screenshot | Implemented | A picture without a QR code is read in the browser; only a link found in it is sent |
| Phone number check | Implemented | Says what the digits give away, such as a foreign country or a paid hotline; inside a message only those two are pointed out; nothing is looked up or sent. Digits that look like a card, an account, an ID or an OTP get advice instead, and no button that searches the web for them |
| Common scams | Implemented | Thirty-five usual scams at `/scams`, with a search box and four groups, each with a sample message to try and a link to send; the home page picks four for the time of year |
| Official domains | Implemented | `/official`: the 132 names of the brand registry with their real domains and, for 46 of them, the hotline they publish, searchable in the browser; typing only a name into the scanner shows its domain, and so does a message that names one and has a sign or no link |
| Recent checks | Implemented | Without a license, the last ten sites (host names) and scores stay on the device, never the whole link; one button clears them |
| A stranger on the phone | Implemented | `/call`: a sentence to say before hanging up, and for ten kinds of caller what the real one does not do and how to check; works offline once installed |
| Before paying | Implemented | `/pay`: eight lines to tick before sending money, each with what to do; opened from a transfer code and from a message that asks for money; the ticks stay on the page |
| Getting ready | Implemented | `/prepare`: ten things to set up on a phone before a scam comes, such as a lower transfer limit; the ticks stay on the device; works offline once installed |
| Somebody to ask | Implemented | One name and phone number saved on the device, never sent; a suspicious result, `/pay` and `/call` then offer to call that person |
| Page to print | Implemented | `/tips`: six rules in large print on one A4 page, with room for the numbers of the bank and family |
| Read aloud | Implemented | The help, call, payment, getting ready, scam and printed pages read their own text with a voice installed on the device; no button where there is none |
| Report a wrong result | Implemented | Opens a public GitHub form with the score and rule names filled in, never the link |
| Quiz | Implemented | At `/quiz`: real or fake link (ten a game, drawn from 34, explained by the registered domain), and at which message to stop (`/quiz#messages`, ten drawn from 48, with a link to the story of the scam), and the score can be sent as a challenge; runs fully in the browser |
| Share links into the app | Implemented (Android) | Installable web app; "Share → LinkSentry" scans the link without it reaching any server log |
| Rule-engine evaluation | Implemented (offline tool) | `./gradlew evaluateRules` measures precision/recall on a labeled dataset |

This README describes the current source code, including the M6 V6 migration and persistent quota keyed by `device_id`. Some M6 decision-package documents still contain historical `PROPOSED` or `DECISION_REQUIRED` labels. If those documents are used as an operational runbook, their labels and wire contracts must be synchronized separately.

## 1. Purpose and security boundary

### 1.1 What LinkSentry does

LinkSentry answers this question:

> “What lexical signals in this URL deserve further inspection?”

It does not answer this question:

> “Is the destination website definitely safe?”

The product therefore uses language such as:

- “No strong lexical risk signals were detected.”
- “This URL contains signals that deserve further review.”
- “A low score is not evidence that the link is safe.”

The product **never** presents `safe`, `trusted`, `verified`, `phishing`, or `malicious` as a definitive verdict about a URL.

### 1.2 What the backend never does

| Never do this | Reason |
| --- | --- |
| Visit the submitted URL | Prevent the backend from becoming an SSRF proxy |
| Resolve DNS | Avoid leaking the URL under analysis and avoid timing/oracle probes |
| Follow redirects | Do not chase a different destination or trigger side effects |
| Download HTML, scripts, images, or files | Keep malware bytes out of the infrastructure |
| Execute JavaScript from the destination | Prevent arbitrary code execution |
| Render the URL in an iframe | Prevent clickjacking and attacker-controlled content |
| Create a clickable link to the submitted URL | Prevent one accidental click from breaking the entire boundary |
| Call a threat-intelligence API using the URL | Do not disclose the URL to a third party |
| Log the raw URL, query, or fragment | Queries may contain tokens, PII, or credentials |

The URL is treated as **text** from beginning to end. Even when DeepSeek is enabled, the URL is not sent to DeepSeek; URL analysis and AI explanation are separate flows.

### 1.3 Sensitive-data rules

- Reject empty input and input longer than `2048` characters before parsing.
- Accept only the `http` and `https` schemes; reject `javascript:`, `data:`, `file:`, `ftp:`, and all other schemes.
- Reject embedded credentials such as `https://user:password@example.com`.
- Keep raw input only for the minimum analysis scope. UI, logs, database records, and evidence use redacted representations.
- Preserve query and fragment only as `queryPresent` and `fragmentPresent` booleans; never return or persist their contents. Only `SUSPICIOUS_REDIRECT_TARGET` reads the query, in memory, to look for an embedded address.
- Preserve an explicit port in the display value, including explicit default ports `80` and `443`.
- Persisted history contains only a safe response snapshot: redacted display value, normalized public fields, score, risk level, findings, engine version, timestamp, and owner license UUID.
- Return a device credential only once during bootstrap; persist only its SHA-256 hash in the database.
- Store administrator passwords as BCrypt hashes and store administrator session tokens only as SHA-256 hashes.

## 2. Standards, protocols, and technical decisions

### 2.1 URL and hostname processing

| Area | LinkSentry implementation |
| --- | --- |
| URI parsing | Use `java.net.URI`, then explicitly validate authority, host, and port; the parser alone is not treated as a complete URL policy |
| Scheme | Allow-list containing only `http` and `https` |
| Input limit | Maximum 2048 characters at the API and normalization boundaries |
| IDNA | ICU4J `78.3`, UTS #46 API, Unicode/UTS #46 data `17.0.0` |
| IDNA policy | `USE_STD3_RULES`, `CHECK_BIDI`, `CHECK_CONTEXTJ`, `CHECK_CONTEXTO`, and non-transitional ASCII/Unicode conversion; reject every `IDNA.Info` error |
| Registrable domain | Guava `InternetDomainName` with the bundled Public Suffix List; do not assume the last two labels are the registrable domain |
| IP classification | Local table based on the IANA IPv4/IPv6 Special-Purpose Address Registries; the code pins `iana-special-purpose-2025-10-09` |
| Time format | UTC ISO-8601 timestamps in the API; backend retention and quota use `Instant` and `Clock` |

### 2.2 API and persistence

- The API is REST/HTTP JSON under `/api/v1`.
- OpenAPI UI and the OpenAPI document are generated through `springdoc-openapi`; they should be enabled only in a local profile.
- HTTP DTOs are separate from domain records; `NormalizedUrl` must not be serialized directly.
- Scan, device, and license identifiers are opaque UUIDs; they are not used as rate-limit identities.
- Database migrations use append-only Flyway migrations; production schema is PostgreSQL.
- PostgreSQL is the source of truth for scan history, devices/licenses, and M6 trial events.
- H2 is used only for context or test profiles. SQL, migrations, and locking behavior must be tested on PostgreSQL Testcontainers.

### 2.3 Application-security principles

- Spring Security is stateless and cookie-free; there is no form login and no HTTP Basic authentication.
- CSRF is disabled because the API does not use cookie sessions. If cookie-based sessions are introduced, CSRF must be enabled again.
- CORS accepts only exact configured origins; wildcard origins are not used.
- Device authentication uses `Authorization: Device <credential>`.
- The administrator browser session uses `Authorization: Bearer <opaque-token>`; the token is not a JWT.
- `ADMIN_API_KEY` is an operator-only fallback for `/api/v1/admin/**` and is never shipped to the frontend.
- Rate-limit identity is the server-observed `HttpServletRequest.getRemoteAddr()`. In production (Render behind Cloudflare) it is instead the single IP literal in `CF-Connecting-IP`, a header the Cloudflare edge overwrites on every request (`CLIENT_ADDRESS_HEADER`). `X-Forwarded-For` and `Forwarded` are never trusted, because clients can append to them.
- Spring Security keeps default security headers such as `X-Frame-Options: DENY` and `nosniff`.

### 2.4 Extension and AI protocols

- The extension uses Chrome/Edge Manifest V3.
- The extension requests only `activeTab`, `contextMenus`, and `storage`; it does not use `tabs`, `scripting`, `webRequest`, `cookies`, or content scripts. Its small module service worker only adds the right-click items and hands the chosen links, and what it kept of a selected text (the names of the scam signs, of the stories they lead to and of the organisations it mentions, phone numbers, a sender's domain or a payment code), to the popup.
- DeepSeek is called through its HTTPS OpenAI-compatible Chat Completions API using the JDK `java.net.http.HttpClient`; no DeepSeek SDK is added.
- The AI request is synchronous, non-streaming, single-attempt, and has a 20-second timeout with no retry.
- DeepSeek receives JSON mode (`response_format: {"type":"json_object"}`); the backend strictly validates the response before returning it to the client.

The security and architecture decisions are recorded in ADRs 0001–0010, which are maintained outside this repository (see [Related documentation](#15-related-documentation)).

## 3. Overall architecture

```text
┌──────────────────────┐
│ Web React + TypeScript│
│ or MV3 Extension      │
└──────────┬───────────┘
           │ HTTP/JSON
           │ Authorization: Device ...
           v
┌──────────────────────────────────────────────┐
│ Spring Boot REST API                         │
│                                              │
│  Security/CORS/Rate limit/Trial quota        │
│                │                             │
│                v                             │
│  ScanService -> UrlAnalyzer                  │
│                   │                          │
│      Normalizer -> 20 Rules -> Scorer        │
│                   │                          │
│             ScanResponse                     │
│                │                             │
│       Licensed device only                   │
│                v                             │
│       Scan history / license scope           │
└──────────┬───────────────────────┬───────────┘
           │                       │
           v                       v
┌──────────────────────┐  ┌──────────────────────┐
│ PostgreSQL + Flyway   │  │ DeepSeek (optional)  │
│ history/license/M6    │  │ explanation only    │
└──────────────────────┘  └──────────────────────┘
```

### 3.1 Backend package-by-feature

```text
backend/src/main/java/com/lyanhkhoa/linksentry/
├── analysis/       normalization, domain objects, 22 rules, scoring
├── scan/           POST/GET scan use case and HTTP DTOs
├── reported/       public list of reported phishing hosts, in memory
├── history/        safe snapshot, owner filtering, retention
├── license/        device bootstrap, license, assignment, credential
├── admin/          administrator browser login/session
├── explanation/    DeepSeek port, service, provider adapter
├── common/security stateless security, CORS, authentication filters
├── common/ratelimit per-address token buckets
├── common/trial    M6 persistent device-scoped trial quota
├── common/config   typed configuration properties
└── health/         stable liveness endpoint
```

Dependency direction:

```text
Controller/API -> Application service -> Framework-free domain
JPA/Flyway/HTTP adapters -> Domain contracts
```

Rules in `analysis.domain` and `analysis.rules` must not import Spring, JPA, Jackson, or an HTTP client. A rule is a deterministic function with no I/O and no mutable shared state. The frontend is feature-first; server state belongs to TanStack Query and local UI state belongs to React component state.

## 4. Detailed operational flows

### Flow A - First web or extension startup

1. `LicenseProvider` checks for a credential in `localStorage` on the web or `chrome.storage.local` in the extension.
2. If no credential exists, the client calls `POST /api/v1/devices` with an optional `clientLabel` such as `web` or `extension`.
3. The backend creates a `device_installation`, a public activation code, and a high-entropy random credential.
4. The backend returns the credential exactly once. The client stores it immediately but never renders, logs, or sends the credential to the user.
5. Later requests include:

   ```http
   Authorization: Device <device-credential>
   ```

6. `GET /api/v1/devices/me` returns the current state: `PENDING`, `LICENSED`, `EXPIRED`, or `REVOKED`.

If this setup fails, for example because the server is unreachable, the next scan repeats it first.

If the server no longer recognizes the credential (`INVALID_DEVICE_CREDENTIAL`), the client deletes it and bootstraps a new installation. If the device is merely pending, expired, or revoked, the client **does not** delete the credential because it remains the valid identity of that installation.

### Flow B - Administrator grants a license

```text
User opens the License page
        │
        ├─ copies activationCode
        v
Administrator signs in to /admin
        │  or an operator uses ADMIN_API_KEY
        v
Create license -> Grant activationCode -> device receives LICENSED authority
        │
        v
Web/extension refreshes GET /api/v1/devices/me
```

Detailed sequence:

1. The administrator creates a license with a label, optional expiry, and `maxDevices` (default `2`, commonly one web installation and one extension installation).
2. The administrator receives an activation code from the user and grants that code to the license.
3. `DeviceAuthenticationFilter` checks the credential on every request. Only an active assignment with a non-expired, non-revoked license creates a `LicensedDeviceContext`.
4. An activation code is only a public lookup code; copying it does not grant authority. Authority appears only after the server records the assignment.
5. The administrator can extend expiry, revoke the entire license, or revoke one device without affecting other devices.

There are two separate administrator mechanisms:

- `/admin` in the frontend uses the administrator username/password bootstrapped through `ADMIN_BOOTSTRAP_USERNAME` and `ADMIN_BOOTSTRAP_PASSWORD`. The browser session is an opaque bearer token stored in `admin_session` as a hash.
- `X-Admin-Api-Key` with `ADMIN_API_KEY` is reserved for operator automation and curl; the frontend never knows this key.

### Flow C - M6: persistent device-scoped trial quota

M6 separates two concepts:

- **Authentication/entitlement:** whether the device currently has an active license.
- **Trial admission:** whether an unlicensed device still has trial scans available.

`POST /api/v1/scans` passes through these steps:

1. CORS handles the origin and preflight request.
2. `RateLimitFilter` obtains the server-observed client address and consumes a token from the scan bucket. This rate limit is independent of the trial quota.
3. `DeviceAuthenticationFilter` reads `Authorization: Device ...` and checks the current assignment.
4. If the device is licensed, the request bypasses the trial quota and continues.
5. If the device is not licensed, `AnonymousTrialFilter` requires a credential that resolves to a **known device installation**. `PENDING`, `EXPIRED`, and `REVOKED` devices can still use trial; only licensed entitlement bypasses the quota.
6. `DeviceTrialQuotaService` locks the device row inside a PostgreSQL transaction, deletes events **strictly older** than `now - 24h`, counts the remaining events, and inserts a new event if fewer than 5 exist.
7. After the transaction commits successfully, the request enters the controller and analysis begins.

M6 outcomes:

| Situation | HTTP | Code |
| --- | --- | --- |
| Missing, malformed, or unknown device credential | `401` | `TRIAL_DEVICE_REQUIRED` |
| Device has already used 5 admissions in the rolling 24-hour window | `429` | `ANONYMOUS_TRIAL_EXHAUSTED` |
| Database, locking, or persistence failure during admission | `503` | `TRIAL_QUOTA_UNAVAILABLE` |
| Licensed device | Trial quota does not apply | General rate limit still applies |

M6 does not store the raw URL, credential, IP address, query, fragment, or user-agent in `device_trial_scan_event`. The table contains only `event_id`, `device_id`, and `admitted_at`. Old events are swept periodically. This is a safety quota, not fraud detection, device attestation, or a replacement for a WAF or gateway.

### License types

Scores and findings are the same for everyone. Only the volume differs, and all
devices on a license share its limits.

| | Free (no license) | Plus | Team |
| --- | --- | --- | --- |
| Scans per rolling 24 hours | 5 | 100 | Unlimited |
| Links per batch | 3 | 10 | 50 |
| Saved history | None | 30 days | 90 days |
| Chatbot questions per UTC day | 5 per device | 50 | 200 |
| Default device cap | 1 | 3 | 20 |

Limits live in `LicenseTier.java`, except the Free scan quota and the history
days, which are environment variables. `frontend/src/features/license/tiers.ts`
repeats them for display. Licenses created before types existed became Team.
Over the limit, the API returns `429 LICENSE_SCAN_LIMIT_REACHED`,
`429 CHAT_LIMIT_REACHED`, or `400 BATCH_LIMIT_EXCEEDED`.
A Free question that the chatbot could not answer is not counted for that device. One network address can ask at most 40 Free questions a day (`CHAT_DAILY_LIMIT_PER_ADDRESS`), whatever the number of devices.

### Flow D - Analyze one URL

After a request passes the security and trial gates, `ScanController` calls `ScanService`, which calls `UrlAnalyzer`:

```text
raw input
   │
   ├─ validate length/scheme/authority/credential/port
   v
DefaultUrlNormalizer
   │
   ├─ lowercase scheme/host
   ├─ IDNA UTS #46 -> asciiHost
   ├─ Public Suffix List -> registrableDomain + subdomains
   ├─ IP scope classification
   ├─ build DomainFeatures from asciiHost
   └─ create redacted NormalizedUrl
   v
20 AnalysisRule
   │
   ├─ each rule returns 0 or 1 RuleFinding
   ├─ no I/O, DNS, or fetching
   └─ finding evidence must be safe/redacted
   v
Sort findings: points descending, ruleId ascending
   v
RiskScorer: sum points -> clamp 0..100 -> RiskLevel
   v
ScanResponse: score + risk + normalized fields + findings
```

If a rule throws an exception, the analyzer fails the whole scan with generic `INTERNAL_ERROR`; it does not silently produce a partial score. Logs contain only scan IDs, risk levels, and rule IDs, never the URL.

### Flow E - Trial scan versus licensed scan

| Request type | Analysis | History | `scanId` | Retrieval/AI explanation |
| --- | --- | --- | --- | --- |
| Trial/unlicensed | Yes | No | `null` | No |
| Licensed device | Yes | Yes, owned by `license_id` | UUID | Yes, while retained and when AI is enabled |

Licensed scans create immutable snapshots in `scan_history` and `scan_history_finding`. History is retained for 30 days by default; retrieval checks the cutoff even before scheduled cleanup. All devices granted to the same license share that license's history.

### Flow F - Open a private result

1. The frontend renders an internal `/scans/{scanId}` link only for a response that contains a `scanId`.
2. `GET /api/v1/scans/{scanId}` requires a licensed device.
3. The backend parses the canonical UUID, finds a retained snapshot, and filters by `owner_license_id`.
4. A malformed, missing, expired, ownerless, or cross-license ID returns the same `404 SCAN_NOT_FOUND` response.
5. An administrator token cannot read scans; device credentials and administrator sessions are separate security domains.

### Flow G - AI explanation for a retained scan

1. The user clicks **Explain this result** on their retained scan.
2. The frontend calls `POST /api/v1/scans/{scanId}/explanation` with no request body and no URL.
3. The backend requires a licensed device and reuses the lookup, retention, and owner filtering used by `GET /api/v1/scans/{scanId}`.
4. `ExplanationService` loads `ScanHistory` and creates a `ScanSummary` containing only allowed fields.
5. The backend deterministically builds `riskLevel` and up to three `keyFindings` in the existing finding order.
6. Only `DeepSeekExplanationProvider` may call DeepSeek to create `summary` and `recommendedActions`.
7. The backend strictly validates the output and returns it. AI cannot change the score, risk level, key findings, severity, points, persistence, or access control.

## 5. Rule engine and scoring

Each rule is a separate class and returns at most one `RuleFinding` containing `ruleId`, `severity`, `points`, `title`, `explanation`, and optional evidence. `severity` is a descriptive label; `points` are what contribute to the score.

### 5.1 The 20 current rules

| Rule ID | Detects | Severity | Points | Configuration/description |
| --- | --- | ---: | ---: | --- |
| `MISSING_HTTPS` | Uses `http` instead of `https` | LOW | 5 | Weak signal; HTTP does not prove malicious intent |
| `IP_LITERAL_HOST` | Host is a public IPv4/IPv6 literal | MEDIUM | 15 | There is no domain name for the user to compare |
| `SPECIAL_USE_OR_PRIVATE_HOST` | Private, loopback, link-local, documentation, or other special-use IP | MEDIUM | 15 | Uses the local address table; does not check reachability |
| `EXCESSIVE_URL_LENGTH` | Total raw input exceeds the configured threshold | LOW | 10 | Default `>100`; uses length only and does not echo raw text |
| `EXCESSIVE_SUBDOMAINS` | Subdomain depth exceeds the configured threshold | MEDIUM | 20 | Default `>3`; catches attempts to hide a brand at the beginning of a hostname |
| `SUSPICIOUS_KEYWORDS` | Sensitive words occur in a subdomain label, or a Vietnamese scam phrase anywhere in the hostname | MEDIUM | 20 | `login`, `verify`, `secure`, `account`, `update`, `confirm`, `signin`, `banking`, `password`, `billing`; `xac-minh`, `nap-the`, `trung-thuong`, `hoan-tien`, `phat-nguoi`, `nhan-qua`, `khoa-tai-khoan`, `sinh-trac-hoc`, `thu-hoi-tien`, `thu-hoi-von`, `lay-lai-tien`, `xac-thuc`, `nang-han-muc`, `huy-hoi-vien`, `huy-dich-vu`, `nhan-li-xi` with or without hyphens. In the registered name only, since genuine organisations use them in a subdomain: `nop-thue`, `hoan-thue`, `tro-cap`, `binh-chon`, `dinh-danh`, `kich-hoat`, `thuong-tet`, `nop-phat`, `giai-ngan`, `viec-nhe`, `rut-tien`, `nhan-tien`, `truy-linh`, `xac-nhan`, `nhan-thuong`, `phi-ship`, `cap-nhat-cccd`, `cap-nhat-can-cuoc`, `cap-nhat-tai-khoan`, `cap-nhat-thong-tin`, `cap-nhat-sinh-trac`, `giao-lai-hang`, `huy-giao-dich`, `nang-hang-the-tin`, `bao-mat-tai-khoan`, `bao-mat-ngan-hang`, `nhan-luong-huu`, `chi-tra-luong-huu`, `quyen-gop-bao-lu`, `nhan-ho-tro`. In the page name on a free host, whole words such as `login`, `account`, `verified`, `appeal`, `violation`, `restricted`, `copyright` and `blue-badge` count too, as in `account-appeal-c2c4e.firebaseapp.com`. Trusted domains such as `google.com` and `edu.vn`, and the official brand domains below, are skipped. A registered name with a word such as `support`, `review` or `invoice` and a number of five or more digits counts too, as in `pagereviewer-no13569745.io.vn`. So does one with a hyphen that asks for something in English, as in `halifax-secure-verify.com`: a part such as `login`, `verify`, `payee` or `redelivery`, or two such as `account` and `support`. That finds 5,900 names on a public list of 393,000 reported hosts, and 10 among a million popular ones; machines of a cloud provider are left out |
| `BRAND_DOMAIN_MISMATCH` | Brand token occurs in the host but the registrable domain is not the official domain | HIGH | 30 | Small curated registry; no live lookup. Abbreviations that other organisations share need a second sign, see 5.2 |
| `BRAND_LOOKALIKE_HOSTNAME` | Host resembles a brand through bounded obfuscation | MEDIUM or HIGH | 20 or 30 | A mistyped name, jumbled letters, hyphen collapse, ASCII lookalike spelling, or accented and foreign letters (HIGH, 30) |
| `BRAND_IMPERSONATION_APK` | Brand token or bounded lookalike in the host, outside the official domain, and a path ending in `.apk` | MEDIUM | 20 | Targets fake banking or government app downloads; only the literal final `.apk` suffix is read, with no decoding |
| `PUNYCODE_HOST` | A hostname label starts with `xn--` | MEDIUM | 15 | Punycode can be legitimate; this is only a review signal |
| `ENCODED_CHARACTERS` | Path contains `%XX` encoding | LOW | 10 | Letters outside ASCII, such as Vietnamese, are ignored; so are query and fragment |
| `KNOWN_URL_SHORTENER` | Registrable domain belongs to the list of services that shorten links, such as `bit.ly`, or forward them, to an app for example, such as `onelink.me` and `app.link` | LOW | 10 | A legitimate service can hide the final destination too |
| `FAKE_GOVERNMENT_DOMAIN` | Host contains `gov` with a Vietnamese marker (`vn` or an agency name), or `govvn` inside a name, but is not under a government domain | HIGH | 30 | `.gov.vn` is reserved for Vietnamese state bodies |
| `FAKE_VN_DOMAIN_ENDING` | Registered name starts with `vn-` and has another name in front, such as `techcombank.vn-ctt.vip`, the same with `com-`, `org-` or `gov-`, such as `usps.com-tracking-help.cc`, or the path starts with a `.vn` ending, such as `techcombank.cfd/com.vn` | HIGH | 30 | The name in front is not where the link goes. The first shape was not found among a million popular hosts. A name in front that only says what the machine does, as in `shop.com-example.de`, does not count |
| `OFTEN_ABUSED_TLD` | Domain ending is in the often-abused list | LOW | 5 | `top`, `xyz`, `icu`, `vip`, `club`, `cyou`, `sbs`, `cfd`, `buzz`, `lat`, `bond`, `xin`, `win`, `bid`, `loan`, `tk`, `ml`, `ga`, `cf`, `gq`, `click`, `support`, `help`, `bar`, `casa`, `monster`, `shop`, `my.id`, `biz.id`; alone it stays in the LOW band |
| `FREE_HOSTING_PAGE` | Page on a host where anyone can publish for free, such as `pages.dev` or `sites.google.com`, or behind a free name or tunnel such as `ddns.net` or `trycloudflare.com` | LOW | 5 | Alone it stays in the LOW band |
| `BRAND_ON_FREE_HOSTING` | Brand token in the page name on `sites.google.com`, `telegra.ph`, `storage.googleapis.com`, `s3.amazonaws.com` or `ipfs.io`; or, for 15 points and MEDIUM, a brand name of 6 or more letters joined to other letters in the subdomain of another free host, such as `accessoinstagramlogin.altervista.org`, or `meta` or `fb` as a part of its own, such as `meta-kinor.pages.dev` | HIGH or MEDIUM | 30 or 15 | The only brand check that reads the path; other hosts are never read this way. A fan's blog can carry a joined name too, so it only reaches the MODERATE band; `github.io` is left out |
| `CHAT_OR_FORM_LINK` | A chat, group or form on a service where anyone can create one, such as `t.me`, `zalo.me` or Google Forms | LOW | 5 | Alone it stays in the LOW band; the service's home page is not reported |
| `RANDOM_LOOKING_DOMAIN` | Registered name of 8 or more characters switches between letters and digits at least 4 times | LOW | 10 | Provider-assigned names such as `cloudfront.net` are skipped, and `4x4` or `24x7` counts as one number |
| `REPORTED_HOST` | The host, or its registrable domain, is on the public [Phishing.Database](https://github.com/Phishing-Database/Phishing.Database) list | HIGH | 40 | Looked up in a copy in memory; see [Reported hosts](#reported-hosts) |
| `SUSPICIOUS_REDIRECT_TARGET` | A query parameter holds an address that matches a host rule the link itself does not, or hides its host behind `@` | MEDIUM, or HIGH when that address imitates a brand or government name | 20, or 45 | Read as text, never opened, and never repeated in the finding |
| `IMPERSONATION_WITH_LURE` | An imitated brand or government name together with a sign-in, verification, payment, or prize word | MEDIUM, or HIGH on an often-abused TLD, free host, or random-looking domain | 20, or 45 | Words are read in the host and path only once an impersonation rule matches |

The rule list and configuration are assembled in `common.config.AnalysisConfig`. Current thresholds and lists can be changed through `backend/src/main/resources/application.yml` instead of being hidden inside domain-class `if` statements.

#### Reported hosts

`reported/ReportedHosts.java` downloads the active domains of [Phishing.Database](https://github.com/Phishing-Database/Phishing.Database) (about 393,000 hosts, 11 MB) once the server has started and once a day after that. It keeps them as sorted 64-bit fingerprints, about 3 MB of memory. Submitted links are only looked up there: the source of the list learns nothing about them.

- When the download fails, is cut short, or gives fewer than 50,000 hosts, the last good list stays in use. A scan never waits for it, so just after a start the rule can still be silent.
- The list also names well-known sites by mistake. Official domains of the brand registry, `gov.vn`, platforms where anyone can publish, and the exceptions under `linksentry.rules.reported-host` in `application.yml` are left alone. Compared with the million most visited names (Cisco Umbrella, December 2026), these exceptions brought the matches from 3,143 down to 164, none of them among the first thousand; most of the rest are tracking hosts and throwaway names.
- `REPORTED_HOSTS_ENABLED=false` turns it off. Tests never download it.

### 5.2 Deliberately bounded brand detection

The current registry is manually curated local data containing:

| Brand | Official domain |
| --- | --- |
| Vietcombank | `vietcombank.com.vn` |
| Techcombank | `techcombank.com.vn`, `techcombank.com` |
| BIDV | `bidv.com.vn` |
| VietinBank | `vietinbank.vn` |
| Agribank | `agribank.com.vn` |
| ACB | `acb.com.vn` |
| Sacombank | `sacombank.com.vn`, `isacombank.com.vn` |
| MoMo | `momo.vn` |
| Shopee | `shopee.vn`, `shopee.com`, `shope.ee`, `shopee.sg`, `shopee.com.my`, `shopee.co.th`, `shopee.ph`, `shopee.co.id`, `shopee.tw`, `shopee.com.br`, `spx.vn` |
| Tiki | `tiki.vn` |
| MB Bank | `mbbank.com.vn` |
| VPBank | `vpbank.com.vn` |
| VNeID | `gov.vn` |
| Cổng Dịch vụ công | `gov.vn` |
| Cục Cảnh sát giao thông | `csgt.vn`, `gov.vn` |
| Bảo hiểm xã hội Việt Nam | `gov.vn` |
| EVN | `evn.com.vn`, `evnspc.vn`, `evnhcmc.vn`, `evnhanoi.vn`, `npc.com.vn`, `cpc.vn` |
| Zalo | `zalo.me`, `zalo.vn`, `zalo.ai` |
| Facebook | `facebook.com`, `fb.com`, `facebook.net`, `fbcdn.net`, `meta.com`, `facebookmail.com`, `metamail.com` |
| Garena | `garena.vn`, `garena.com`, `garena.sg`, `garena.co.id`, `garena.ph`, `garena.tw`, `napthe.vn`, `garenanow.com`, `freefiremobile.com` |
| Lazada | `lazada.vn`, `lazada.com`, `lazada.sg`, `lazada.co.th`, `lazada.com.my`, `lazada.com.ph`, `lazada.co.id` |
| Giao Hàng Tiết Kiệm | `ghtk.vn`, `giaohangtietkiem.vn` |
| HDBank | `hdbank.com.vn`, `hdbank.vn` |
| TPBank | `tpb.vn`, `tpb.com.vn` |
| VIB | `vib.com.vn` |
| NAPAS | `napas.com.vn` |
| VNPAY | `vnpay.vn` |
| Zalopay | `zalopay.vn`, `zalopay.com.vn` |
| Viettel | `viettel.vn`, `viettel.com.vn`, `vietteltelecom.vn`, `viettelmoney.vn`, `viettelpay.vn`, `viettelpost.vn`, `viettelpost.com.vn`, `viettelstore.vn`, `viettel-ca.vn` |
| MobiFone | `mobifone.vn`, `mobifone.com.vn` |
| VNPT, VinaPhone | `vnpt.vn`, `vnpt.com.vn`, `vinaphone.com.vn`, `vnpt-ca.vn`, `vnpt-invoice.com.vn`, `vnpt-technology.vn` |
| Bưu điện Việt Nam | `vnpost.vn`, `vietnampost.vn` |
| J&T Express | `jtexpress.vn`, `jtexpress.com`, `jtexpress.sg`, `jtexpress.my`, `jtexpress.ph`, `jtexpress.co.th`, `jtexpress.com.br`, `jtexpress.com.cn` |
| TikTok | `tiktok.com`, `tiktokshop.com`, `tiktokv.com`, `tiktokcdn.com` |
| Netflix | `netflix.com`, `netflix.net`, `netflix.shop` |
| SHB | `shb.com.vn`, `shb.la` |
| OCB | `ocb.com.vn` |
| MSB | `msb.com.vn` |
| SeABank | `seabank.com.vn`, `seanet.vn` |
| Eximbank | `eximbank.com.vn` |
| LPBank | `lpbank.com.vn`, `lienvietpostbank.com.vn` |
| Nam A Bank | `namabank.com.vn` |
| ABBANK | `abbank.vn` |
| PVcomBank | `pvcombank.com.vn` |
| Giao Hàng Nhanh | `ghn.vn` |
| KienlongBank | `kienlongbank.com` |
| NCB | `ncb-bank.vn` |
| Vietbank | `vietbank.com.vn` |
| VietABank | `vietabank.com.vn` |
| BAOVIET Bank | `baovietbank.vn` |
| FE CREDIT | `fecredit.com.vn` |
| Home Credit | `homecredit.vn`, `homepaylater.vn`, `homecredit.net`, `homecredit.co.id`, `homecredit.ph`, `homecredit.co.in`, `homecredit.cz`, `homecredit.cn` |
| Vietnam Airlines | `vietnamairlines.com` |
| Vietjet | `vietjetair.com` |
| Thế Giới Di Động | `thegioididong.com` |
| Điện Máy Xanh | `dienmayxanh.com` |
| FPT Shop | `fptshop.com.vn` |
| Steam | `steamcommunity.com`, `steampowered.com`, `steamcontent.com`, `steamstatic.com` |
| Apple | `apple.com`, `icloud.com`, `appleid.com`, `icloud-content.com`, `cdn-apple.com`, `icloud.com.cn` |
| PayPal | `paypal.com`, `paypal-corp.com`, `paypal.me` |
| Binance | `binance.com` |
| Telegram | `telegram.org`, `t.me` |
| Instagram | `instagram.com` |
| Cơ quan Thuế | `gov.vn` |
| Bộ Công an | `gov.vn` |
| Ngân hàng Nhà nước Việt Nam | `gov.vn` |
| Tòa án nhân dân | `gov.vn` |
| Viện kiểm sát nhân dân | `gov.vn` |
| Bamboo Airways | `bambooairways.com` |
| PUBG Mobile | `pubgmobile.com`, `zing.vn`, `vnggames.com`, `pubg.com` |
| Roblox | `roblox.com` |
| MetaMask | `metamask.io`, `metamask.com`, `metamask.github.io` |
| Trust Wallet | `trustwallet.com` |
| MyEtherWallet | `myetherwallet.com` |
| Coinbase | `coinbase.com`, `coinbase-corp.com` |
| OKX | `okx.com` |
| Bybit | `bybit.com` |
| BVBank | `bvbank.net.vn` |
| Bac A Bank | `baca-bank.vn` |
| PGBank | `pgbank.com.vn` |
| GPBank | `gpbank.com.vn` |
| SAIGONBANK | `saigonbank.com.vn` |
| SCB | `scb.com.vn` |
| Vikki Bank | `vikkibank.vn` |
| VCBNeo | `vcbneo.com.vn` |
| MBV | `mbv.com.vn` |
| Co-opBank | `co-opbank.vn` |
| Shinhan | `shinhan.com.vn`, `shinhanfinance.com.vn`, `shinhansec.com.vn`, `shinhan.com` |
| HSBC | `hsbc.com.vn`, `hsbc.com`, `hsbc.co.uk`, `hsbc.com.hk` |
| Mcredit | `mcredit.com.vn` |
| VNDIRECT | `vndirect.com.vn` |
| Chứng khoán SSI | `ssi.com.vn` |
| TCBS | `tcbs.com.vn` |
| VETC | `vetc.com.vn` |
| ePass | `giaothongso.com.vn`, `epass-vdtc.com.vn` |
| Grab | `grab.com` |
| WhatsApp | `whatsapp.com`, `whatsapp.net`, `wa.me`, `whatsappbusiness.com` |
| Uniswap | `uniswap.org` |
| PancakeSwap | `pancakeswap.finance` |
| Ledger | `ledger.com`, `ledgerwallet.com`, `ledger.fr` |
| Trezor | `trezor.io` |
| Kraken | `kraken.com` |
| VCBF | `vcbf.com` |
| Google | `google.com`, `google.*`, `*.google`, `youtube.com`, `youtube.*`, `gmail.com`, `google.org`, `google.net`, `google.dev`, `google-analytics.com`, `google.github.io` |
| Microsoft | `microsoft.com`, `microsoft.*`, `*.microsoft`, `microsoft.net`, `microsoftonline.com`, `microsoftonline.*`, `office.com`, `office365.com`, `office365.us`, `office365.*`, `live.com`, `outlook.com`, `outlook.*`, `office.net`, `hotmail.com`, `microsoft365.com`, `microsoft.github.io`, `microsoftonline-p.com`, `microsoftonline-p.net`, `mcas.ms` |
| Amazon | `amazon.com`, `amazon.*`, `*.amazon`, `amazon.jobs`, `amazon.dev`, `amazon.work`, `aboutamazon.com`, `amazon-corp.com` |
| WalletConnect | `walletconnect.com`, `walletconnect.network`, `walletconnect.org` |
| KuCoin | `kucoin.com` |
| Đường sắt Việt Nam | `dsvn.vn` |
| Bách Hóa Xanh | `bachhoaxanh.com` |
| Petrolimex | `petrolimex.com.vn` |
| Vingroup | `vingroup.net` |
| Booking.com | `booking.com`, `booking.cn` |
| Agoda | `agoda.com`, `agoda.net`, `agoda.cn` |
| Traveloka | `traveloka.com` |
| Vexere | `vexere.com` |
| FUTA Phương Trang | `futabus.vn`, `futa.vn` |
| DHL | `dhl.com`, `dhl.*`, `*.dhl`, `dpdhl.com`, `dhl-news.com`, `dhlexpress.nl`, `dhl24.com.pl` |
| CellphoneS | `cellphones.com.vn` |
| Hoàng Hà Mobile | `hoanghamobile.com` |
| FPT Long Châu | `nhathuoclongchau.com.vn` |
| ChatGPT | `chatgpt.com`, `openai.com`, `oaistatic.com`, `oaiusercontent.com` |
| Vietlott | `vietlott.vn` |
| Ninja Van | `ninjavan.co` |
| Xanh SM | `xanhsm.com`, `greensm.com` |
| Samsung | `samsung.com`, `samsungcareers.com.vn` |
| Cổng thông tin Chính phủ | `chinhphu.vn`, `baochinhphu.vn`, `cdnchinhphu.vn`, `gov.vn` |
| HD SAISON | `hdsaison.com.vn` |
| WinMart | `winmart.vn` |
| Discord | `discord.com`, `discord.gg`, `discord.gift`, `discordapp.com`, `discordapp.net`, `discord.media`, `discordsays.com` |
| VinFast | `vinfastauto.com`, `vinfast.vn`, `vinfast.com`, `vinfastauto.*` |
| F88 | `f88.vn` |
| Spotify | `spotify.com`, `spotify.*`, `spotify.net`, `spotify.dev`, `spotifycdn.com`, `spotifymail.com`, `spotify.link`, `spotify-landmark.com`, `byspotify.com`, `atspotify.com` |
| Airbnb | `airbnb.com`, `airbnb.*`, `airbnbaction.com`, `airbnblove.com`, `withairbnb.com` |
| OpenSea | `opensea.io` |
| AEON | `aeon.com.vn`, `aeonmall-vietnam.com`, `aeoneshop.com`, `aeon.co.jp` |

`google.*` covers the name under any country, such as `google.com.vn` or `google.co.uk`, but not under endings that anyone can register cheaply, such as `google.id.vn`. `*.google` covers the ending that Google itself runs. A result names three official domains at most.

`BRAND_DOMAIN_MISMATCH` matches exact host tokens split on `.` and `-`. If the registrable domain is official for any brand in the registry, the rule does not fire. Short tokens can collide with unrelated organisations of the same name, for example other companies called EVN or VIB. If a brand is not in the registry, the rule cannot detect it.

`meta` is an ordinary word, and `meta.vn` is a shop, so it counts as Facebook's name only next to another warning sign, as described below, or as a part of its own in the page name on a free host. The names that fake appeal pages use (`meta-appeal`, `meta-business`, `meta-support` and the like) always count: on a public phishing list they cover some 850 hosts, and none of 991,000 popular ones.

Fake Facebook pages also write the name in short forms, such as `fbook.com-3099.example.com` or `casefb623710.example.com`. `aliases` holds 37 of them, taken from that list. One counts when it stands whole between dots and hyphens, also with digits after it, and never when it is mistyped, because `fbook` is one letter from "book". The names of PUBG Mobile (`pubgmobile`, `pubgm`, `pubg`) count with digits after them too.

`vcb` counts as Vietcombank's name. Names and abbreviations that other organisations use too (`vietcom`, `techcom`, `tcb`, `vietin`, `vtb`, `stb`, `mbb`, `vpb`, `hdb`, `tpb`, `shb`, `ocb`, `msb`, `seabank`, `eximbank`, `ghn`, `ncb`, `icloud`, `paypal`, `telegram`, `instagram`, `spx`, `longchau`, `discord`, `lienquan`, `freefire`, `congan`, `sbv`, `toaan`, `vksnd`, `roblox`, `robux`, `okx`, `bybit`, `scb`, `mbv`, `coopbank`, `shinhan`, `ssi`, `epass`, `grab`, `whatsapp`, `ledger`, `kraken`, `gmail`, `youtube`, `outlook`, `hotmail`, `amazon`, `aeon`, `aeonmall`, `meta`, `fb`, `mfb`) count only on an often-abused TLD or next to a sign-in, verification, payment, or prize word in the same label, also with digits after them: `tcb-otp.com` matches Techcombank, and a Taiwanese bank's `tcb-bank.com.tw` does not. Likewise `web-telegram.vip` matches and the newspaper `star-telegram.com` does not.

That second sign is a word from `impersonation-lures.words` in the same label, an often-abused TLD, or, in the registered name only, a part from `fused-words` beside it: `binance-gift.com`. `booking` is left out of the last one, because any hotel may write `secure-hotel-booking.com`. A name of five letters or more also counts when the whole address opens with it although the domain is another's, such as `icloud.example-lost.com`; common words (`ledger`, `outlook`, `congan` and others), school and government domains, and hosts that name their customers (`roblox.fandom.com`) do not. Of the hosts on a public phishing list that name one of these abbreviations, this finds some 350 more, and none among a million popular ones.

A few abbreviations (`roblox`, `instagram`, `whatsapp`, `paypal`, `icloud`) also count without a second sign when they are the whole registered name, alone or beside what a copied address adds, for example `roblox.mk`, `www-roblox.com` and `instagram-app.net`. On a public phishing list this finds 58 more names of 393,000; on 991,000 popular hosts it added only `roblox.vn` and `roblox.net`, which look like the brand's own and are left out by name.

A brand name joined to other characters counts only when it starts or ends a part of the registered name and the rest is one of these:

- digits, or the country (`vn`, `vietnam`): `vnpay01.com`, `shopeevn.com`
- a bait word, from `impersonation-lures.words` or `fused-words`: `zalopaylucky.com`. The country may follow it, and digits may follow a name that the word stands before: `kekhaithuedientuvn.com`, `nganhangtpbank68.com`
- anything, if the brand name has at least five letters and the TLD is often abused: `techcombankabc.top`
- two more letters after a brand name of at least ten, unless its mistyped names are switched off below: `dichvuconghs.com`
- three or more letters that end in a garbled "bank": `vcbdlgrcbonk.com`

The names of brands with `read-inside-names` (VNeID, Giao Hàng Tiết Kiệm, MetaMask, Trust Wallet, MyEtherWallet, Coinbase, Uniswap, PancakeSwap, WalletConnect, KuCoin, Apple ID, Trezor, Ledger and Steam) count anywhere in the registered name when they have at least five letters: `helpmetamaskteam.com`, `bcavneid.com`. No other name among a million popular hosts contains one. `facebook`, `instagram`, `whatsapp`, `tiktokshop` and `pubgmobile` count anywhere too, except in `instagrammer` and on a free host. The popular list has four such names (`facebookvirtualassistant.com`, `sssinstagram.com`, `bmwhatsapp.com` and `whatsapphattim.com`); no page of the brand names them as its own.

Other joined names are left alone, because most belong to the brand itself or to unrelated words: `tiktokcdn-us.com`, `vibe.com`.

Some addresses that do name a brand are left alone too:

- a link into an app that starts with the whole name of a brand, such as `mbbank.onelink.me`. A firm picks its name there once, and there is no such link among 393,000 reported hosts; `mbbank-hotro.onelink.me` still counts. As anyone can sign up, `KNOWN_URL_SHORTENER` still says that the link hides where it leads
- busy names that look like the brand's own although no page of the brand says so, such as `sacombank.com` and `tiktokcdn-us.com`, and busy names of others who share the name, such as `momo.com.tw`, a shop in Taiwan. The list is short and written by hand; none of it is among the reported hosts
- pages made with ChatGPT, on `chatgpt.site`: the address names ChatGPT because OpenAI runs the host. They still count as free pages, and another brand's name in front of it still counts

`BRAND_LOOKALIKE_HOSTNAME` does not use broad fuzzy matching, embeddings, or a model. It uses five bounded signals:

1. A mistyped name: one insertion, deletion, substitution, or adjacent transposition away from a token of at least five characters. A token of at least eight characters also counts between hyphens, as in `metemask-login.com`, and a token of six or seven beside a bait word, as in `ff-member-garenaa.com`. Ordinary words near a name, such as `arena` near Garena, are left alone. Two edits count for the whole label of long, invented names: Vietcombank, Techcombank, KienlongBank, BAOVIET Bank, Vietnam Airlines, Bamboo Airways and MyEtherWallet. All of it is off for brands whose name is one edit from another real one: MB Bank (ABBANK), VPBank (TPBank), LPBank (VPBank), ABBANK (MB Bank), HDBank (TD Bank), TPBank (OTP Bank), Bưu điện Việt Nam (InPost), NAPAS (Tapas), J&T Express (IT Express), VNPAY (OnPay), Viettel (Viettex), TikTok (TikTak), Vietbank and VietABank (each other), Vietjet (Vietnet), FPT Shop (Fitshop), PGBank and GPBank (each other), BVBank (VPBank), VNDIRECT (indirect), Trezor (tresor), Agoda (Agora), Traveloka (TravelOK), VinFast (WinFast), Spotify (Sportify), and Apple (Applied). It is also off for OCB, MSB, SeABank, Eximbank, NCB, PayPal, Binance, Telegram, Instagram, Roblox, OKX, Bybit, SCB, MBV, Co-opBank, HSBC, SSI, ePass, Grab, WhatsApp, Kraken, Google, Amazon, KuCoin, Booking.com, CellphoneS, Vexere, Petrolimex, Vingroup, Cổng thông tin Chính phủ, WinMart, Discord, Airbnb, OpenSea, AEON, PUBG Mobile and Bách Hóa Xanh, whose names others share or were not measured, and for the short names VCBNeo, Mcredit, TCBS, VETC, DSVN and F88.
2. Hyphen collapse: remove hyphens from a label and compare it exactly with the token. Parts that stand side by side count too, as in `apple-id-findmy.com`; that finds 355 more names on the phishing list and none among a million popular hosts.
3. Accented and foreign letters. A Punycode label is decoded locally, its accents are left out, and letters that Unicode lists as lookalikes (UTS #39) are read as the letter they resemble. A hyphen-separated part with such a letter matches when it equals a brand's token or short name, or starts or ends with a token of at least five letters; the whole label also matches the display name. So `vietcömbank.com`, `shopéevn.com`, `binаnce.com` and `аpple.com` (the last two with a Cyrillic `а`) all match. This is on for every brand and adds 30 points instead of 20, because no one writes a brand's name this way by accident.
4. Jumbled letters: a label or hyphen-separated part has the letters of a token of at least six characters in another order after the same first letter (`kucion`, `ganera`), or keeps the first and last letter and repeats one of them (`trezoor`). This is on for every brand except six-letter banks, because `ababank.com` is a real bank beside ABBANK. A few ordinary words such as `applied` are left alone. It finds about 440 more names on the phishing list.
5. ASCII lookalike spelling: a label or hyphen-separated part equals a token of at least four characters after reading `rn` as `m`, `vv` as `w`, and `0 1 3 4 5` as `o l/i e a s`.

Short names such as `amazon` and `icloud` are too close to ordinary words for that, so the rule holds a fixed list of misspellings of them (`amaozn`, `lcloud`, `lnstagram` and 38 more) that a public list of reported pages contains and no busy host uses.

`BRAND_DOMAIN_MISMATCH` and `BRAND_LOOKALIKE_HOSTNAME` do not read the path, query, fragment, credentials, DNS, or page content; `BRAND_IMPERSONATION_APK` reads only whether the path's final segment ends in `.apk`. Evidence names only the brand display name, official domain, and general signal type; it does not echo attacker-controlled hostnames or labels.

### 5.3 Score and risk level

The score is the sum of finding `points`, clamped to `0..100`.

| Score | Risk level | Meaning |
| ---: | --- | --- |
| `0..9` | `LOW` | No strong signal was detected |
| `10..39` | `MODERATE` | Signals deserve review |
| `40..69` | `HIGH` | Multiple signals or one strong signal are present |
| `70..100` | `CRITICAL` | Multiple strong signals occur together |

`LOW` is not a `SAFE` enum and is not a probability of safety. The score is a policy heuristic, has no accuracy claim, and must not be used as a verdict about website content.

## 6. Which AI is used and where

### 6.1 DeepSeek - production AI explanation

**Provider:** DeepSeek.

**Model:** The model is not hard-coded in the application. Deployments must set `DEEPSEEK_MODEL`; the current ADR points to `deepseek-v4-flash` as an approved deployment choice, but the environment always selects the actual model. `DEEPSEEK_API_KEY` is a secret and must not be committed.

**DeepSeek does not:**

- Calculate the score.
- Select `riskLevel`.
- Select key findings.
- Decide license or access control.
- See the raw URL, redacted URL, hostname, path, port, query, fragment, credential, remote address, scan ID, or finding evidence.
- Persist generated explanations.

**DeepSeek receives:**

```text
score
riskLevel
engineVersion
findings[]:
  ruleId
  severity
  points
  title
  generic explanation
```

**DeepSeek is asked to return:**

```json
{
  "summary": "A short, risk-oriented advisory sentence.",
  "recommendedActions": [
    "One or two concrete actions."
  ]
}
```

The provider sends one HTTPS POST to DeepSeek's OpenAI-compatible endpoint with `stream=false`, `max_tokens=300`, `thinking.type=disabled`, JSON mode, and a 20-second timeout. There is no retry and no streaming.

The backend strictly validates the response:

- The top-level object must contain exactly `summary` and `recommendedActions`.
- Keys may not be missing, extra, or duplicated.
- `summary` must be non-blank and at most 300 characters.
- There must be one or two actions; each must be non-blank and at most 200 characters.
- Invalid JSON, an invalid shape, timeout, non-2xx response, or provider failure becomes `503 AI_EXPLANATION_UNAVAILABLE` with a fixed message.

The frontend renders AI output as ordinary React text nodes. It does not parse Markdown/HTML, use `dangerouslySetInnerHTML`, or create anchors. `riskLevel` and `keyFindings` in the response remain backend-deterministic; `data.explanation` is a legacy alias equal to `summary` for v1 compatibility.

The feature is disabled by default:

```text
AI_EXPLANATIONS_ENABLED=false
DEEPSEEK_API_KEY=
DEEPSEEK_MODEL=
```

When enabled, both the API key and model must be configured; missing configuration fails fast during startup.

### 6.2 `ml/` - local machine learning, not the production engine

`ml/` is an offline Python pipeline for feature and baseline-model research. Spring Boot does not call it, it does not replace `DefaultRiskScorer`, and it does not change the API response.

- The feature extractor reads URL text only; it does not fetch, resolve DNS, or follow redirects.
- The sample dataset contains approximately 90 synthetic, hand-authored rows; it must not be used to claim real-world accuracy.
- Available models are `logreg` (default), `random_forest`, and `gradient_boosting`.
- The pipeline uses scikit-learn, StandardScaler, precision/recall/F1, ROC-AUC, and a confusion matrix.
- The default split is `70/15/15`, grouped by canonical host and path so query/fragment/scheme variants do not leak between train and test.
- `predict` returns a predicted risk probability and advisory wording; it does not echo the URL and does not use the word “safe”.

Moving ML into production scoring, or allowing a model to affect risk levels or findings, requires a new ADR and product approval. That is not the current flow.

The same dataset schema also measures the production rule engine: `./gradlew evaluateRules --args="<dataset.csv>"` (from `backend/`) prints precision, recall, F1, and per-rule firing rates for the deterministic rules. See [Rule-engine evaluation](#rule-engine-evaluation).

## 7. Main API

Base path: `/api/v1`.

### Devices and licensing

| Method | Endpoint | Auth | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/v1/devices` | Public | Create a device installation; return credential once |
| `GET` | `/api/v1/devices/me` | `Authorization: Device` | Read the current installation state |
| `POST` | `/api/v1/admin/licenses` | Admin session or `X-Admin-Api-Key` | Create a license |
| `GET` | `/api/v1/admin/licenses` | Admin | List licenses |
| `GET` | `/api/v1/admin/licenses/{licenseId}` | Admin | Read a license and its active devices |
| `POST` | `/api/v1/admin/licenses/{licenseId}/devices` | Admin | Grant an activation code |
| `POST` | `/api/v1/admin/licenses/{licenseId}/extend` | Admin | Change expiry |
| `POST` | `/api/v1/admin/licenses/{licenseId}/tier` | Admin | Change the license type (`PLUS` or `TEAM`) |
| `POST` | `/api/v1/admin/licenses/{licenseId}/revoke` | Admin | Revoke the whole license |
| `GET` | `/api/v1/admin/devices/by-code/{activationCode}` | Admin | Look up a device by activation code |
| `GET` | `/api/v1/admin/devices/{deviceId}` | Admin | Look up a device by UUID |
| `POST` | `/api/v1/admin/devices/{deviceId}/revoke` | Admin | Revoke one device assignment |

### Scans and explanations

| Method | Endpoint | Auth | Result |
| --- | --- | --- | --- |
| `POST` | `/api/v1/scans` | Public route; M6 requires a known device credential for trial | Analyze a URL; trial returns `scanId:null`, licensed scans return a UUID |
| `GET` | `/api/v1/scans` | Licensed device | List retained scan summaries for the license; cursor pagination with optional `riskLevel` and `ruleId` filters |
| `GET` | `/api/v1/scans/insights` | Licensed device | Private 7- or 30-day insights (`windowDays`): totals, risk distribution, top findings |
| `GET` | `/api/v1/scans/{scanId}` | Licensed device | Read a retained snapshot in the same license |
| `POST` | `/api/v1/scans/{scanId}/explanation` | Licensed device | Request DeepSeek advisory when enabled |
| `GET` | `/api/v1/health` | Public | `{ "status":"UP", "service":"linksentry-api" }` |
| `GET` | `/actuator/health` | Public according to deployment | Liveness/readiness with dependency details hidden |

Scan request:

```http
POST /api/v1/scans
Content-Type: application/json
```

```json
{
  "url": "https://login.example.com/account"
}
```

Abbreviated response:

```json
{
  "data": {
    "scanId": null,
    "input": "https://login.example.com/account",
    "normalized": {
      "scheme": "https",
      "host": "login.example.com",
      "asciiHost": "login.example.com",
      "registrableDomain": "example.com",
      "port": null,
      "path": "/account",
      "queryPresent": false,
      "fragmentPresent": false
    },
    "score": 20,
    "riskLevel": "MODERATE",
    "findings": [
      {
        "ruleId": "SUSPICIOUS_KEYWORDS",
        "severity": "MEDIUM",
        "points": 20,
        "title": "Address uses a sensitive-sounding word",
        "explanation": "...",
        "evidence": null
      }
    ],
    "analyzedAt": "2026-08-21T00:00:00Z"
  },
  "meta": {
    "engineVersion": "0.30.0"
  }
}
```

The error envelope contains `code`, `message`, `traceId`, and `timestamp`, and may contain `fieldErrors`. Important codes include:

| HTTP | Code | Meaning |
| ---: | --- | --- |
| `400` | `VALIDATION_ERROR` / `INVALID_URL` | Invalid body or URL |
| `401` | `TRIAL_DEVICE_REQUIRED` | M6 requires a valid trial device credential |
| `401` | `UNAUTHORIZED` / `INVALID_DEVICE_CREDENTIAL` | A protected route has no valid credential |
| `403` | `FORBIDDEN` | Valid credential, but wrong security domain |
| `404` | `SCAN_NOT_FOUND` | Malformed, expired, ownerless, or cross-license scan |
| `409` | `DEVICE_LIMIT_EXCEEDED` | License already has its maximum number of devices |
| `409` | `DEVICE_ALREADY_ASSIGNED` | Device is active under another license |
| `413` | `REQUEST_TOO_LARGE` | Body above 256 KB |
| `415` | `UNSUPPORTED_MEDIA_TYPE` | Body not sent as JSON |
| `429` | `RATE_LIMITED` | General token bucket is exhausted |
| `429` | `ANONYMOUS_TRIAL_EXHAUSTED` | M6 trial quota is exhausted |
| `503` | `TRIAL_QUOTA_UNAVAILABLE` | M6 cannot check or persist the quota |
| `503` | `AI_EXPLANATION_UNAVAILABLE` | AI is disabled, unconfigured, or the provider failed |
| `500` | `INTERNAL_ERROR` | Unexpected server error with a generic message |

`401` means there is no valid credential; `403` means there is a valid credential but no authority for that route. No endpoint returns a stack trace, exception details, API key, credential, or raw URL.

## 8. Rate limiting and anti-abuse

The general rate limiter uses in-memory token buckets, independently per route and keyed by the server-observed remote address. The M6 trial quota is database-backed per device and is a separate control.

| Bucket | Default capacity | Refill/minute | Applies to |
| --- | ---: | ---: | --- |
| `scan` | 20 | 10 | `POST /api/v1/scans` |
| `scan-lookup` | 30 | 60 | `GET /api/v1/scans`, `/api/v1/scans/insights`, and `/api/v1/scans/{scanId}` |
| `device` | 5 | 5 | Device bootstrap/status |
| `explanation` | 5 | 2 | DeepSeek explanation; strictest bucket |
| `chat` | 6 | 3 | `POST /api/v1/chat` |
| `admin` | 10 | 10 | `/api/v1/admin/**` |
| `admin-auth-login` | 5 | 5 | Administrator browser login only |
| `other` | 30 | 60 | Everything else that queries the database: `/api/v1/health/database`, and any request with an `Authorization` header |

Every request matching a bucket consumes a token before Bean Validation or the controller; malformed bodies and invalid URLs still count against the rate limit. `429 RATE_LIMITED` includes `Retry-After`, but does not disclose quota, bucket key, remote address, or `RateLimit-*` headers.

A body above 256 KB is refused with `413 REQUEST_TOO_LARGE` before it is read into memory; one without a declared length is cut off at that size.

Buckets are keyed by client address. Behind Render, the connection address belongs to the proxy, so the `prod` profile keys on Cloudflare's `CF-Connecting-IP` instead. The header is used only when it appears once and holds one IP literal, parsed without DNS; otherwise the connection address is used. IPv6 addresses are grouped by /64. Each outcome is logged once per process without any address, so after a deploy the Render logs should show `Rate-limit client address header CF-Connecting-IP: present with one IP literal`. On a host without Cloudflare, set `CLIENT_ADDRESS_HEADER` to an empty value.

Rate-limit state is not shared between replicas. A multi-instance deployment needs a gateway/WAF or shared/sticky strategy if global quotas are required. M6 trial events are persistent and row-locked in PostgreSQL, but M6 itself is not abuse monitoring.

## 9. Web app and browser extension

### Web app

Main routes:

- `/` - scanner.
- `/methodology` - explanation of registrable domains, signals, and limitations.
- `/help` - what to do after opening a link, typing a password, dialling `*21*` or texting for a SIM change, losing a Zalo or Facebook account, sending a picture of an ID card, sending money, or installing an unknown app. General advice, linked from every result above low risk. It lists the hotline that twenty banks and wallets publish on their own sites (`frontend/src/features/official/hotlines.ts`, with the month they were last looked up); a number from anywhere else must not be added. Someone who sent money can fill in a few boxes there and get one text to read to the bank or show the police, or print it as a letter to the police with the name and ID number left blank to write by hand; it is neither sent nor saved.
- `/official` - the official domains of the names that scams borrow, as text to copy or type. `frontend/src/features/official/officialSites.ts` is a copy of the brand registry; a test fails when it differs from the evidence file. After changing a brand, change it there too.
- `/call` - for someone with a stranger on the phone: one sentence to say before hanging up, then, for ten kinds of caller, what the real one does not do, how to check it, and the hotlines of `hotlines.ts`. Opened from the home page and from a pasted phone number. The choice is neither sent nor saved.
- `/pay` - eight lines to tick before sending money, each with what to do. A transfer code and a message that asks for money lead to it. The ticks are neither sent nor saved.
- `/prepare` - ten things to set up on a phone in advance (`frontend/src/features/prepare/steps.ts`). The ticks are kept in the browser under `linksentry.prepared` and never sent. The page also saves one person to call, under `linksentry.family`: a suspicious result, `/pay` and `/call` then show a button that dials them. Under a message with signs, a second button asks somebody by message: it sends the signs and the page of that scam, never the message itself.
- `/help`, `/call`, `/pay`, `/prepare`, `/official`, `/scams` and `/quiz` have their own title when shared in a chat app: `frontend/sharePreviews.ts` writes a copy of `index.html` for each.
- `/quiz` - ten links to tell apart, drawn from 34, or ten made-up messages (`/quiz#messages`). Genuine ones come from the brand registry evidence; the fake ones use made-up registered domains, never a real company's.
- `/license` - activation code and state for the current installation.
- `/history` - retained scans and private insights for a licensed installation.
- `/scans/{scanId}` - private retained scan.
- `/admin/login` and `/admin` - administrator console separate from the public app.

On phones the menu is a row of tabs at the bottom of the screen; the footer leads to the other pages.

The frontend uses React, TypeScript, and Vite. It has a shared Axios client, TanStack Query for server state, and Zod for request/response validation. The frontend does not calculate scores, risk levels, or findings; the backend is the source of truth.

#### Pasting a whole message

The scanner accepts a link or a whole message, such as an SMS. `src/features/scanner/findLinks.ts` finds the links in the browser, so the rest of the message is never sent. It also reads links that a warning wrote so that no app opens them, such as `hxxps://vcb-xacthuc[.]top`, and links that a scammer wrote to get past a filter, such as `vcb-uudai(chấm)com` or `vcb-uudai dot com`.

Facebook, Google and other sites replace the links on their pages with one of their own, such as `l.facebook.com/l.php?u=…`. `unwrapLink.ts` reads the real address inside it, and only that address is checked and sent. Google's fast copies (`google.com/amp/s/…`) and translated pages (`….translate.goog`) are read the same way. The extension does the same.

- A domain without `https://`, common in scam messages, counts as a link and is read as `https`. In a message it needs a well-known ending or another sign of a link, so that `bi khoa.De mo khoa` is not mistaken for one.
- A host is never cut short, so a deceptive host such as `vietcombank.com.vn.evil.top` cannot turn into the genuine one it starts with. If a browser would read another host in the text around a link, that host is the one checked.
- A name before `@`, as in `vietcombank.com.vn@evil.top`, only makes a link look like another site, and it may hold a password. `nameBeforeHost.ts` leaves it out in the browser, the page points it out, and only the real address `evil.top` is sent. The API itself refuses links that carry such a name.
- One link is filled in and scanned. With several links, the page lists them all to be ticked, because a scam message can put a genuine link before the fake one. Each round takes as many as the license allows and ticks the rest for the next one.

`messageSigns.ts` then points out what else scam messages often do, such as asking for an OTP, threatening to lock an account, asking for a picture of your ID, or claiming to be a relative with a new number. This also works for a message without a link.

- It runs in the browser on hand-written word patterns, with or without Vietnamese accents. The message is never sent, stored, or shown to the AI.
- News such as a relative in hospital or a private video counts only when the message also asks for money. A Tet bonus, lucky money or a teasing question ("is this you in the video?") counts only when the message also points to a link.
- It is advice, not a finding: it adds nothing to the score, and says that genuine messages can do the same. When nothing stands out next to a link it stays silent, because "no signs" would read as proof. A message without a link gets three questions to ask oneself instead (`MessageQuestions.tsx`). That matters: on made-up scam messages it had never seen, it pointed something out in four to eight of ten, and in almost none of the everyday ones. When adding wording, write new messages first and measure on those, not on the ones the wording was made for.
- The usual advice of a bank, such as `KHONG cung cap OTP cho bat ky ai`, is not mistaken for a request.

#### Checking who sent an e-mail

An e-mail address alone, or as mail apps show it (`Vietcombank <no-reply@example.com>`), is read by `src/features/scanner/senderAddress.ts`. Only the domain after the `@` is sent and scored; the part before it names a person and stays in the browser. Free mail services are not scored but explained. The page also says that a sender can be faked, so the right domain proves nothing.

#### Going to another page and back

`src/features/scanner/scanMemory.ts` keeps the last result in memory while the visitor reads another page, so coming back costs no second scan. A reload clears it.

#### Scanning a QR code

Below the link field, **Use the camera** and **Choose an image** read a QR code. A screenshot can also be pasted anywhere on the page. `src/features/scanner/qr/readQr.ts` decodes the picture in the browser, so neither the picture nor the text of a code without a link is sent anywhere.

- A link in the code is scanned at once, like a shared one. For any other code, `qr/qrAction.ts` tells what a phone would do with it, such as call, text a short number, join a Wi-Fi network or, for Telegram and WhatsApp, sign someone else in to the reader's account. Nothing of it is sent.
- A VietQR transfer code is read by `qr/transferCode.ts`: bank, account or card number, amount and message, with what to compare in the banking app. A code with a wrong checksum is not shown, because one wrong digit is another account. Other payment codes, which also start with `000201`, are only named.
- The decoder is the [`qr`](https://github.com/paulmillr/qr) package, plain JavaScript. It is a separate file of about 18 KB compressed, downloaded only when one of the buttons is used.
- A picture without a code is read for its words by [`tesseract.js`](https://github.com/naptha/tesseract.js), see `src/features/scanner/ocr/readText.ts`. Its files are served from this site and downloaded only then. It needs WebAssembly, which `vercel.json` allows for its worker file alone; the pages themselves still may not use it. It skips white letters on a coloured bubble, so when it finds hardly any text the background is flattened (`flattenBackground.ts`) and the picture read once more.
- The camera turns off as soon as a code is read, on request, and when the page is hidden or left. `Permissions-Policy` allows the camera only for the site itself (`camera=(self)`).

#### Sending a result as an image

A moderate, high or critical result can be sent as a picture, for example to family in Zalo. `src/features/scanner/resultImage.ts` draws it in the browser: phones open the share sheet, computers save a PNG file.

- It holds what the copied summary holds: registered domain, score, level, the three findings that weigh most, the advice and a note that this is no verdict. The link itself is never in it.
- The domain is written as `vcb-rewards[.]com`, and a long one wraps instead of being shortened.
- A low result offers no picture, because "low risk" would travel as proof that a link is safe.

#### When the server is asleep

The free Render plan stops the backend after 15 idle minutes, and starting it again takes about a minute. `src/lib/api/serverWake.ts` handles this for the web app, the administrator console, and the extension:

- If the server has not answered in the last 10 minutes, a request first waits until `GET /api/v1/health` answers. The request itself is sent once, so a scan is never counted twice.
- After 3 seconds of waiting, a notice explains the delay. A scan submitted meanwhile runs by itself once the server is up, unless the user cancels it, edits the link, or leaves the page.
- After 6 minutes without an answer, the request fails with a connection error.

#### Installing the app and sharing into it

The web app is an installable PWA (`public/manifest.webmanifest`). On Android, tap **Install LinkSentry** on the home page, or choose **Install app** or **Add to Home screen** in the browser menu. Afterwards, **Share → LinkSentry** from any app (Zalo, Messenger, SMS, the browser) opens LinkSentry and scans the shared link, or the links in a shared message. A shared picture, such as a screenshot of a chat, is read on the phone like one chosen on the page. An app installed before this was added offers pictures once Android has refreshed it, which can take a few days; installing it again is quicker. iOS Safari does not support share targets.

What was shared never reaches a server log or the browser history:

1. The manifest's `share_target` sends the share as a `POST` to `/share-target`, so it travels in the request body, not the URL.
2. The service worker (`/sw.js`, built from `src/pwa/serviceWorker.ts`) answers that POST itself; it never reaches Vercel. It keeps the `url`, `text`, `title` and `image` fields in memory for at most 60 seconds and redirects to `/?shared=1`, a marker that carries no data.
3. The page removes the marker from the address bar, takes the fields from the service worker over a `MessageChannel`, exactly once, and uses the first text that contains a link, or else the picture, or else the text.

The same service worker lets the app open without a network (`src/pwa/offline.ts`), for what it does on the device: the signs in a message, the help page and the usual scams. The network always comes first. Only the app's own files are kept, never the address that was opened, an API answer or anything a visitor typed. An installed app also keeps the help, pay, scams and official pages before they are opened.

### Extension

Build it with:

```bash
cd frontend
npm ci
npm run build:extension
```

The output is `linksentry/` in the repository root. To load it locally:

1. Start PostgreSQL and the backend.
2. Set `VITE_API_BASE_URL` to the local API and update `host_permissions` in the manifest if necessary.
3. Open `chrome://extensions` or `edge://extensions`.
4. Enable Developer mode, choose **Load unpacked**, and select the `linksentry/` directory.
5. Open an `http://` or `https://` tab, click the LinkSentry icon, and choose **Scan this tab**.

The extension inspects the active tab only after the popup opens and reads the raw tab URL again only after the user clicks scan. The URL is not kept in React state, stored, logged, rendered, or opened automatically.

Two right-click items (localized) hand links to the popup:

- **Check this link with LinkSentry** on any `http`/`https` link. On Facebook, Google and similar pages it checks the address the link leads to.
- **Check the selected text with LinkSentry** on a selected text, such as a message. The service worker reads it with the web app's `findLinks.ts` and `messageSigns.ts` and keeps only the links, the organisations the text names, and the names of the scam signs, such as `secret` for a message that asks for an OTP, so the text itself is never stored or sent. The popup explains those signs, with or without a link in the text. A selected phone number is explained too; of the numbers inside a message it keeps only foreign ones and paid hotlines. Of a selected e-mail address it keeps only the domain, which is scored unless it belongs to a free mail service. A selected VietQR code is read on the device, and the popup shows the bank, account and amount in it. Several links go to the batch endpoint, up to the limit of the license type (3 without a license), and the popup lists each registered domain with its score, the riskiest one open. A link hidden under other words is not part of the selected text; the first item checks it.

The service worker parks the links in `chrome.storage.session` (memory only, readable only by the extension, expires after 60 seconds) and opens the popup, which takes them exactly once and scans them. If the browser does not let the popup open by itself, a `1` badge on the toolbar icon asks the user to click it. Like the tab URL, a link never enters React state and is never rendered or logged.

Permissions:

| Permission | Purpose |
| --- | --- |
| `activeTab` | Read the current tab URL after user interaction |
| `contextMenus` | Show "Check this link" when right-clicking an http(s) link; grants no access to page content |
| `storage` | Store the device credential and UI language in `chrome.storage.local`, and hand a right-clicked link to the popup through `chrome.storage.session` |
| Exact `host_permissions` | Call only the configured API origin; no wildcard and no `<all_urls>` |

The trial extension has core scanning only. A licensed extension can request an AI explanation because the response contains a real `scanId`; the gate uses the server response, not a client-only flag.

## 10. Local setup

### Prerequisites

| Tool | Version |
| --- | --- |
| JDK | **25** (LTS) |
| Node.js | **20.19+**; Node 24 is recommended |
| npm | 10+ |
| Docker | Compose v2+ |
| PostgreSQL | 17-alpine through `compose.yaml` |

Gradle does not need to be installed globally; use the wrapper in `backend/`.

### Run the stack in separate terminals

**1. Start PostgreSQL**

```bash
docker compose up -d db
docker compose ps
```

**2. Start the backend**

Linux/macOS:

```bash
cd backend
./gradlew bootRun
```

Windows PowerShell:

```powershell
Set-Location backend
.\gradlew.bat bootRun
```

Check the API:

```text
GET http://localhost:8080/api/v1/health
```

Response:

```json
{"status":"UP","service":"linksentry-api"}
```

Local Swagger/OpenAPI (only with the `local` profile; the `prod` profile and the Docker image never serve them):

```text
http://localhost:8080/swagger-ui.html
http://localhost:8080/v3/api-docs
```

**3. Start the frontend**

```bash
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173`. The frontend calls `http://localhost:8080` by default. If the API origin changes, update `VITE_API_BASE_URL` and the corresponding `CORS_ALLOWED_ORIGINS` value.

### Run everything with Docker Compose

```bash
docker compose --profile backend --profile frontend up -d --build
docker compose ps
```

The frontend container only serves static files; the browser still calls the API origin baked into the bundle. Changing `VITE_API_BASE_URL` or `FRONTEND_PORT` requires a rebuild and matching CORS configuration.

Stop the stack while keeping the database volume:

```bash
docker compose --profile backend --profile frontend down
```

Remove the database volume only when intentionally resetting local data:

```bash
docker compose down -v
```

### Enable the administrator and DeepSeek locally

Spring Boot does not automatically read a `.env` file. Load variables through the IDE, shell, or a secret manager. PowerShell example:

```powershell
$env:ADMIN_BOOTSTRAP_USERNAME = "ops"
$env:ADMIN_BOOTSTRAP_PASSWORD = "change-me-to-a-long-password"
$env:ADMIN_API_KEY = "operator-secret-set-outside-the-repo"

$env:AI_EXPLANATIONS_ENABLED = "true"
$env:DEEPSEEK_API_KEY = "set-real-key-outside-the-repo"
$env:DEEPSEEK_MODEL = "deepseek-v4-flash"

Set-Location backend
.\gradlew.bat bootRun
```

Never commit secrets. Do not place secrets in `frontend/.env*`; every `VITE_` variable is shipped in the browser bundle.

### Quick troubleshooting

**PostgreSQL port `5432` is already in use**

```powershell
$env:POSTGRES_PORT = "55432"
docker compose up -d db
$env:SPRING_DATASOURCE_URL = "jdbc:postgresql://localhost:55432/linksentry"
Set-Location backend
.\gradlew.bat bootRun
```

**Backend does not start because of a connection error** - PostgreSQL may not be healthy, or `SPRING_DATASOURCE_*` may not match Compose.

**Health card shows Offline** - check the backend port, `VITE_API_BASE_URL`, and the exact origin in `CORS_ALLOWED_ORIGINS`.

**AI returns `503 AI_EXPLANATION_UNAVAILABLE`** - check `AI_EXPLANATIONS_ENABLED`, `DEEPSEEK_API_KEY`, and `DEEPSEEK_MODEL`. A deliberately disabled feature returns the same error code.

## 11. Important configuration

Example files:

| File | Contents |
| --- | --- |
| `.env.example` | Database/Compose local defaults |
| `backend/.env.example` | Datasource, CORS, device licensing, administrator, DeepSeek |
| `frontend/.env.example` | `VITE_API_BASE_URL` |
| `backend/src/main/resources/application.yml` | Typed Spring configuration and default policy |
| `frontend/src/extension/public/manifest.json` | MV3 permissions and exact API host |

| Variable | Default | Meaning |
| --- | --- | --- |
| `SPRING_PROFILES_ACTIVE` | `local` (`prod` in the Docker image) | `local` adds Swagger UI and debug logging; deployments use `prod` |
| `SPRING_DATASOURCE_URL` | `jdbc:postgresql://localhost:5432/linksentry` | PostgreSQL URL |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Exact browser origins |
| `REPORTED_HOSTS_ENABLED` | `true` | Downloads the public list of reported phishing hosts at start-up and once a day |
| `ENGINE_VERSION` | `0.30.0` | Version returned in every scan |
| `HISTORY_RETENTION_DAYS` | `30` | Days to retain scans of a Plus license |
| `HISTORY_TEAM_RETENTION_DAYS` | `90` | Days to retain scans of a Team license |
| `LICENSE_PENDING_DEVICE_RETENTION` | `30d` | Remove devices never granted after this period |
| `ANONYMOUS_TRIAL_ENABLED` | `true` | Enable the M6 trial gate |
| `ANONYMOUS_TRIAL_MAX_SCANS` | `5` | Trial admissions in the rolling window |
| `ANONYMOUS_TRIAL_WINDOW` | `24h` | Rolling quota window |
| `RATE_LIMIT_ENABLED` | `true` | Enable general token buckets |
| `CLIENT_ADDRESS_HEADER` | empty (`CF-Connecting-IP` in `prod`) | Edge header holding the visitor's IP for rate limiting; leave empty without Cloudflare |
| `AI_EXPLANATIONS_ENABLED` | `false` | Enable DeepSeek explanations |
| `DEEPSEEK_API_KEY` | empty | Provider secret key |
| `DEEPSEEK_MODEL` | empty | Required model ID when AI is enabled |

Rule policy defaults:

- `linksentry.rules.excessive-url-length.max-length = 100`.
- `linksentry.rules.excessive-subdomains.max-depth = 3`.
- Suspicious keywords and the services that shorten or forward links are configured in `application.yml`.
- The brand registry is local curated data; adding or changing a brand is a policy change that requires review.

## 12. Commands and tests

### Frontend

Run from `frontend/`:

| Command | Purpose |
| --- | --- |
| `npm ci` | Install exactly from the lockfile |
| `npm run dev` | Vite development server |
| `npm run format:check` | Check Prettier formatting |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Run `tsc --noEmit` |
| `npm run test:run` | Run Vitest once |
| `npm run test:e2e` | Test the built site and the browser extension in Chromium with a fake API: main flows, history, admin and accessibility, on a phone and a desktop. Run `npx playwright install chromium` once first |
| `npm run build` | Typecheck and production build |
| `npm run build:extension` | Build the MV3 popup into root `linksentry/` |

### Backend

Run from `backend/`:

| Linux/macOS | Windows PowerShell | Purpose |
| --- | --- | --- |
| `./gradlew bootRun` | `.\gradlew.bat bootRun` | Start the API |
| `./gradlew test --no-daemon` | `.\gradlew.bat test --no-daemon` | Run unit, web, and integration tests |
| `./gradlew build --no-daemon` | `.\gradlew.bat build --no-daemon` | Build, test, and assemble the boot jar |
| `./gradlew bootJar` | `.\gradlew.bat bootJar` | Assemble the executable jar |
| `./gradlew evaluateRules` | `.\gradlew.bat evaluateRules` | Measure the production rules on a labeled dataset (see below) |

The full backend test suite requires Docker because of PostgreSQL Testcontainers. H2 is not evidence for migration, PostgreSQL type, locking, or constraint behavior.

### Rule-engine evaluation

`evaluateRules` scores a labeled CSV with the production rules, read from the real `application.yml`, and prints a Markdown report: a confusion matrix, precision, recall, F1, and false-positive rate for flagging at `MODERATE`, `HIGH`, and `CRITICAL`, then mean scores and each rule's firing rate on risky versus benign rows. It fetches and resolves nothing and never prints a URL.

```bash
cd backend
./gradlew evaluateRules --args="../ml/data/sample_dataset.csv"
```

The dataset uses the `ml/` schema: a header row with `url` and `label` (`1` risky, `0` benign). The bundled sample is synthetic, so its numbers only show that the tool works. For real numbers, combine a public phishing URL feed (label `1`) with a list of popular legitimate sites (label `0`), and keep that data out of the repository.

### Local ML

Run tests from the repository root:

```bash
python -m unittest discover -s ml/tests
```

Train, evaluate, and predict:

```bash
cd ml
python -m linksentry_ml train --data data/sample_dataset.csv --model logreg --output-dir artifacts
python -m linksentry_ml evaluate --data data/sample_dataset.csv --model-dir artifacts
python -m linksentry_ml predict "https://example.test/some/path" --model-dir artifacts
```

## 13. Repository layout

```text
.
├── backend/            Spring Boot REST API, analysis engine, Flyway migrations
├── frontend/           React/TypeScript web app and MV3 extension source
├── ml/                 Offline advisory ML toolkit, synthetic dataset, tests
├── compose.yaml        PostgreSQL and optional backend/frontend containers
├── .github/            CI for frontend, backend, and ml; Dependabot configuration
└── LICENSE             MIT
```

The backend is organized package-by-feature (section 3.1) and the frontend feature-first.

### Main versions

| Component | Version |
| --- | ---: |
| Java toolchain | 25 (LTS) |
| Gradle wrapper | 9.9.4 |
| Spring Boot | 4.2.1 |
| springdoc-openapi | 3.3.0 |
| PostgreSQL image | 17-alpine |
| Testcontainers | 1.21.4 |
| React / React DOM | 19.3.1 |
| TypeScript | 6.0.3 |
| Vite | 8.4.4 |
| TanStack Query | 5.108.9 |
| Zod | 4.6.7 |
| Vitest | 5.1.2 |
| ICU4J | 79.1 |
| Guava | 33.8.0-jre |
| Bucket4j | 8.23.0 |

The frontend lockfile is committed and CI uses `npm ci`. Major dependency upgrades require reading migration notes and running all relevant gates first.

## 14. Accepted limitations

- Static analysis cannot see page content, redirect destinations, cloaking, or domain takeover.
- The list of reported hosts misses most new scam sites and names some sites by mistake. No such public list was found for Vietnamese phone numbers, so a number is only explained by its digits.
- The brand registry is not live and does not cover every brand.
- Valid Punycode does not mean phishing.
- Brand lookalike detection covers only the four bounded techniques above; multi-character typos, or a name fused with a word that is not on the list may not be detected.
- Score and risk level are policy heuristics, not probabilities, and have no accuracy claim.
- The general rate limiter is in-memory per instance; multiple replicas do not automatically create a global quota. Its per-visitor keys rely on the edge header (`CF-Connecting-IP`) in production.
- The M6 persistent quota reduces replay after restart and provides concurrency control through PostgreSQL row locking, but it is not device attestation; copied browser storage can still clone a credential until it is revoked.
- An ungranted trial device may be cleaned up after `LICENSE_PENDING_DEVICE_RETENTION`; devices with assignment history are retained.
- AI explanation depends on DeepSeek availability and cost when enabled, but the deterministic scan core does not depend on AI.
- The ML toolkit uses a sample synthetic dataset and has not been productionized.
- There is no global scan-list endpoint; history is always scoped to a license.

## 15. Related documentation

| Document | Contents |
| --- | --- |
| [backend/DEPLOYMENT.md](backend/DEPLOYMENT.md) | Administrator/license deployment and environment variables |
| [backend/src/main/resources/db/migration/README.md](backend/src/main/resources/db/migration/README.md) | Migration history (V1–V8) and conventions |
| [ml/README.md](ml/README.md) | Offline ML toolkit and limitations |

The design notes (security boundary, architecture, API contract, implementation guide, and ADRs 0001–0010) are kept in a local `docs/` folder that is not published with this repository.

## License

The list of reported hosts comes from Phishing.Database, Copyright (c) 2018-2025 Mitchell Krog, Nissar Chababy and contributors, under the [MIT licence](https://github.com/Phishing-Database/Phishing.Database/blob/master/LICENSE). It is downloaded at run time and is not part of this repository.

[MIT](LICENSE). LinkSentry is a static-analysis and risk-explanation project, not a replacement for a phishing-protection service or professional security review.
