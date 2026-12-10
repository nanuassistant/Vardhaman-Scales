# WhatsApp, Email, AI and Automation

## Employee-first
Employees send concise text, voice or photos through approved channels. Convert into proposed structured updates; request confirmation when ambiguous.

Examples: "JOB 102 diagnosis: motor issue"; "JOB 102 motor x1 used"; "ORDER 220 packed"; "DISPATCH 55 LR received: ABC123".

## AI boundaries
AI classifies, extracts, summarizes and drafts. Backend validates identity, role, transition, quantity, approval and idempotency before committing. Never guess ticket/order/customer/SKU/LR identity.

## WhatsApp
Official Business Platform/Cloud API or verified provider. Confirm opt-in, templates, opt-out, rate limits and current policy. Store message IDs and delivery/read status when available.

## Email
Triage enquiries and quotation requests; preserve sender, subject, attachments and thread references. Do not auto-commit commercial terms without review.

## n8n
Orchestration and notifications only; domain rules stay in tested application services. Retries, dead-letter queue and manual fallback required.

## Voice/photos
Transcription and document extraction are suggestions, not verified facts. Confirm uncertain LR, serial, price and quantity. Retain originals only under retention policy.

## Observability
Workflow run ID, input event, outcome, retries, failure reason and responsible queue.
