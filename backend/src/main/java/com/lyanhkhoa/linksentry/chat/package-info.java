/**
 * Optional help chatbot about LinkSentry itself ({@code POST /api/v1/chat}).
 *
 * <p>Stateless: the browser sends the recent turns and nothing is stored or
 * logged. Links are redacted before any text leaves the backend, and a scan
 * result is accepted only as a score, a risk level, and known rule ids.
 */
package com.lyanhkhoa.linksentry.chat;
