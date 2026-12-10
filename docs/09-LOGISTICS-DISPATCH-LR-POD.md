# Logistics, Dispatch, LR and Proof of Delivery

## Dispatch record
Unique internal Dispatch ID linked to customer, sales order and/or service job. Store ship-to address, contact, package count, weight/dimensions if known, contents reference, dispatch owner and planned date.

## Booking and handover
Transporter/courier, booking mode/date/time, handover person, booking reference/receipt, charges if relevant, package count and handover evidence.

## LR / GR / AWB
Support LR, GR, consignment, docket, AWB and tracking identifiers. Identifier can be pending at booking and added later without losing original booking snapshot. Store source, received time, entered-by and document/photo/PDF.

## Customer WhatsApp
After confirmed handover, send only known facts: order/service reference, transporter, booking reference if available, date and package count. State LR pending when not issued. Send second update when LR/AWB arrives. Track consent, template, recipient, message ID and delivery status.

## Tracking events
Append-only events: booked, picked up, in transit, hub, out for delivery, attempted, delayed, exception, delivered, returned. Include event time, received time, source (verified webhook/manual employee), location/notes and provider reference.

## Non-delivery investigation
Create complaint linked to dispatch. Surface booking receipt, LR, transporter, handover proof and tracking. Log transporter calls/emails, complaint ID, promises, customer messages, follow-ups and escalation for overdue/lost/damaged/refused parcels. Preserve resolution and claim/credit evidence.

## POD
Receiver name/relationship if supplied, delivered timestamp, signature/photo/document, provider confirmation ID and verification source. Restrict to authorized users and relevant customer. Never infer delivery from elapsed time or an unverified label.

## Provider fallback
Verify transporter APIs and terms before integration. Manual LR upload and status update remain available. Never claim booking/delivery without provider confirmation or authorized evidence.

## Reports
Awaiting LR, in transit, delayed, exception, not received, delivered without POD and open complaints.
