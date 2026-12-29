# Signature Connect website

The public site and staff inbox run in one Next.js application. The service catalogue is in [lib/site-data.ts](lib/site-data.ts). The chat uses approved responses built from the same data in [lib/chat-data.ts](lib/chat-data.ts).

## Local use

Use Node 24 with npm. Run `npm ci` and `npm run dev`, then open http://localhost:3000. A local SQLite file in `.data/` is created on the first chat write. No AI or Meta key is required. The chat greets visitors and answers simple typed questions without keys. Only a customer-care request starts the conversational intake. It asks for name, phone, location and package one at a time, remembers saved answers, then displays a summary for confirmation. No alert is queued before confirmation. New chat closes access to the previous transcript in that browser. Staff can still see the previous conversation.

Copy `.env.example` to `.env.local` to configure integrations. Leave production secrets out of all local tests. Use `npm run staff:password` in an interactive terminal to create a salted password hash. Set STAFF_USERNAME and STAFF_PASSWORD_HASH and restart the server. Visit `/staff` to sign in. An empty username or hash disables sign-in. Sessions expire after eight hours. Sign-out invalidates the database session.

## Verify changes

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npx playwright install chromium` and `npm run test:browser`. Set CHROMIUM_PATH to use a preinstalled Chromium executable. Browser tests start a separate production server on loopback port 34771 and use temporary test accounts and SQLite files under .data. They allow the existing public image host and block navigation to external services. Backend tests use an in-memory database and mocked provider requests. For a second database pass, TEST_PG=1 uses only a dedicated local QA PostgreSQL instance on 127.0.0.1 port 56219 with user qa, creating a fresh randomly named test database. Never use production for tests.

## Go-live checklist

1. Review the branch and the items awaiting confirmation below. Confirm who can read chats, the retention and deletion policy, staff WhatsApp destinations and permission to process customer contact details. Keep the staff login private. The supplied implementation has one staff credential. Rotate its hash when staff access changes.
2. Provision a private, backed-up PostgreSQL database. Configure DATABASE_URL with your provider's TLS settings and a dedicated role permitted to create the application's tables and indexes. On first use the app creates chats, chat_intake, messages, deliveries, receipts, staff_sessions and rate_limits. SQLite is for local use on a persistent filesystem. Use PostgreSQL for production and multiple instances.
3. Prepare a Node 24 host and an HTTPS domain. Configure APP_URL as the exact public origin without a path. Configure STAFF_USERNAME and STAFF_PASSWORD_HASH. Set a long random CRON_SECRET in the app and scheduler. Set TRUSTED_IP_HEADER only to a single-IP header that the trusted proxy overwrites. Otherwise limits are shared across visitors. The limits are 30 chat submissions per minute and six sign-in attempts per five minutes per bucket.
4. In Meta, confirm the approved WhatsApp template new_enquiry and set WHATSAPP_TEMPLATE_LANGUAGE to its exact locale. The default is en_US. Check that the five positional body variables are package, name, phone, short request and staff chat URL. Set WHATSAPP_GRAPH_VERSION to the supported version for your account, WHATSAPP_PHONE_NUMBER_ID, WHATSAPP_TOKEN, WHATSAPP_APP_SECRET and your chosen WHATSAPP_VERIFY_TOKEN. Verify every ROUTE_* destination in .env.example. Nex Business plans and corporate backup use CORPORATE. Starlink, Point to Point and uncertain enquiries use SALES. Each configured recipient gets one copy.
5. Optionally set AI_API_KEY for OpenAI and AI_MODEL for a model supporting JSON responses at the Chat Completions endpoint. The default is gpt-4.1-mini. Only the typed question and public catalogue are used for selection. Phone-like strings and email addresses are masked in the question. Do not put private data in typed questions. No model-generated prose is displayed.
6. Run the checks above. When you authorize a release, publish the reviewed commit to your hosting environment. Use `npm ci`, `npm run build` and `npm start`. Enable HTTPS, prevent caching of staff and API pages at the proxy, and confirm the public URL, secure cookies and login. Do not expose server variables to client bundles.
7. In Meta, use `https://YOUR-DOMAIN/api/whatsapp` for the callback, enter the same verification token and subscribe to WhatsApp messages and their status events. The endpoint answers the GET challenge and validates the POST signature on raw bytes. See [Meta webhook setup](https://developers.facebook.com/docs/graph-api/webhooks/getting-started/).
8. Start `npm run alerts` as a supervised worker with APP_URL and CRON_SECRET. Alternatively schedule `npm run alerts -- --once` every minute, or have your scheduler send an authenticated POST to `/api/jobs/alerts` with the Authorization header `Bearer <CRON_SECRET>`. Use one scheduling method. The worker checks at startup and every minute. Silence becomes eligible ten minutes after the last saved customer message only when a phone and confirmed request are on file. A confirmed immediate handoff already has its single alert, so the scheduler never sends another. Unconfirmed or cancelled intake does not trigger an alert.
9. With authorized test recipients, verify a manual handoff, an idle conversation and a two-recipient route. Confirm the staff link requires login, the package counts are correct, and delivery updates arrive. Verify real AI responses if enabled. Test tap-to-dial, mobile money, WhatsApp, external images, maps and the speed-test widget on actual devices before launch.
10. Monitor scheduler exits, server logs and the staff inbox. Missing configuration produces “not sent” without replaying old conversations when keys are added. Explicit transient provider errors and failed deliveries retry per recipient with backoff and a four-attempt limit. Ambiguous timeouts and interrupted sends are marked for review to avoid duplicate sends. Check provider records before any manual follow-up. Schedule database backups and deletion according to the approved retention policy.

## Local WhatsApp and Gemini testing

Set APP_URL=http://127.0.0.1:3000 and WHATSAPP_TEST_TEMPLATE=hello_world only for local testing. Set WHATSAPP_TEST_RECIPIENT to the recipient you verified in Meta, as digits with country code. Change all five ROUTE_* values to that same number during local testing. The sender refuses the test template for a non-loopback origin or a recipient mismatch. The hello_world template has no enquiry variables; the conversation remains in the staff inbox. Start a new chat for a new test. Old failed alerts are not replayed.

Confirm the summary to request an alert. The chat distinguishes saved/pending, accepted by Meta, delivered, retrying, and not sent or uncertain. Delivery confirmation needs a valid webhook receipt; running only on localhost cannot receive Meta callbacks. Staff can see the stored provider error code, message, details and trace ID. Configured secrets are redacted.

Optional Google Gemini support uses AI_PROVIDER=gemini, GEMINI_API_KEY and GEMINI_MODEL. Choose an available model in your Google AI Studio account that supports JSON responses. Gemini selects approved catalogue answers; it cannot invent prices or publish free-form claims. With missing keys or a provider failure, local answers still work. Contact intake and confirmation are handled locally. API integration is tested with mocked responses; actual model access needs your key and a live provider test.

Before production, clear WHATSAPP_TEST_TEMPLATE and WHATSAPP_TEST_RECIPIENT, restore the business ROUTE_* numbers, and configure the approved new_enquiry template and HTTPS APP_URL.

## Awaiting confirmation

- Exact Starlink plan names
- Installation fees
- Free trial conditions

The repository has no original payment QR file. The site publishes only the supplied mobile money code. Coverage enquiries open WhatsApp for the visitor to send. Network status directs visitors to support until an actual monitoring feed is provided.
