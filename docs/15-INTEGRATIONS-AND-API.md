# Integrations and API Strategy

Potential integrations: WhatsApp Business, email, n8n, transporter/courier, accounting/invoicing, payments and analytics.

Use provider-neutral adapters; store provider IDs separately from internal IDs; manual fallback. Verify webhook signatures, persist event metadata, deduplicate and process asynchronously.

Version APIs, validate schemas, return stable errors, paginate/filter, rate-limit sensitive endpoints and document authorization. Use deployment secret manager/environment variables; never commit credentials or expose service keys client-side.

Before choosing a provider, confirm API availability, commercial plan, webhook support, data residency, rate limits, template approval, support and terms. Do not assume a transporter exposes the required APIs.
