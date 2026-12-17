AISA FRONTEND RULES - read before every task

Docs (in /docs): AISA_Theme_Guide_v1.1.pdf, AISA_Frontend_Setup.pdf, api-notes.md. SRS is large: read only the section for the current screen.
Stack: React, Vite, TypeScript, Ant Design 5, @ant-design/icons (outlined only), TanStack Query, Axios, React Router, Day.js.

Theme: follow the Theme Guide exactly (Ledger Navy, light mode). Never hard-code colours in components; use Ant Design theme tokens. Inter font is bundled (@fontsource-variable/inter), never from a CDN, because the app must work offline. Sentence-case labels. One navy primary button per screen. Status colours always come with a word. Debit and credit columns are plain text. Spacing only 4, 8, 12, 16, 24, 32 px.
Formatting: all money and dates go through src/utils/format.ts (formatMoney, formatDate).

API (from my team lead):
- Base URL from VITE_API_URL in .env. Never hard-code it. Contract: https://aisa-api-dev.onrender.com/openapi.json (docs page: https://aisa-api-dev.onrender.com/docs).
- Money and quantity are STRINGS like "1250.00", never numbers. No float maths. Dates YYYY-MM-DD.
- Lists take page, page_size, search and return {items, total, page, page_size}.
- Errors are {"error": {"code", "message", "fields"}}. Show the message, base logic on the code.
- Never calculate sale or purchase totals myself: use /sales/calculate and /purchases/calculate.
- Editing: send back the version. Wrong version gives 409 STALE_VERSION.
- No deletes: /cancel (with reason) for transactions, /deactivate for masters.
- Send "Authorization: Bearer <token>" on every request.
- Backend is a STUB for now (header X-AISA-Stub: true): it returns sample data and saves nothing. That is expected.
- Server may take up to 50 seconds on the first request: always show loading states, use a 60 second timeout.
- All API code lives in src/api/ with TanStack Query hooks. Components never call axios directly.

Git: do NOT run any git commands. I do git myself. Never create or commit .env files.
Code: TypeScript, no "any", small components, pages in src/pages/<module>/, shared components in src/components/.
CONTRACTS: Endpoint paths and fields for each module are in docs/contracts/<module>.md (compact, generated from the live API). Use them as the only API source. Never open openapi.json or any website. Progress is tracked in docs/PROGRESS.md: update it when screens are finished.

STANDARD SCREEN RULES (apply to every screen)
- API source: only the files in docs/contracts. Never open openapi.json or any website. Never guess a field or endpoint. If a contract lacks something, say so in the final message. If no endpoint matches a requested screen, skip that screen and report it.
- Axios baseURL already ends with /api/v1. If a contract path starts with /api/v1, drop that prefix.
- Copy the existing Parties list + drawer pattern (src/pages/parties, src/api/parties.ts). Reuse existing hooks, types and shared components; do not duplicate them.
- Lists: search box (debounced 400 ms, resets to page 1), server-side pagination from {items,total,page,page_size}, only the query filters the contract lists, loading skeleton, error state with the server message and a Retry button, empty state.
- Forms: right-side Drawer (width 520, or 720 when it has a lines grid), sentence-case labels, navy primary Save button with loading state. Edit first loads GET by id and fills the form. Update sends back the loaded version. On HTTP 409 STALE_VERSION show an Alert "This record was changed by someone else. Reload and try again." with a Reload button that refetches and resets the form.
- Errors look like {"error":{"code","message","fields"}}: put each entry of "fields" next to its form field with form.setFields, show "message" in an Alert for anything else. If a response has a warnings array, show a warning notification.
- Money and quantity are strings. Money pattern /^-?\d{1,12}(\.\d{1,2})?$/, quantity pattern /^\d{1,10}(\.\d{1,2})?$/. Use plain text inputs, never number inputs. Never parseFloat or Number. Never calculate totals; show the ones the API returns. Money is shown only through formatMoney, right-aligned, header ending in (Rs). Empty optional text fields are sent as null.
- Dates: Ant Design DatePicker with dayjs, display format DD-MMM-YYYY, send YYYY-MM-DD.
- No deletes: Activate/Deactivate row actions with a confirmation; Cancel actions open a modal with a required reason.
- Fields referencing another record (party, item, category, unit, account) use a searchable Select filled from that module's list endpoint.
- Status is always an Ant Design Tag with a word (success green, warning amber, error red, neutral grey).
- API code lives in src/api/<module>.ts as TanStack Query hooks; invalidate the list query after every mutation. Components never call axios directly.
- Replace matching "Coming soon" routes and add menu items where needed. No hard-coded colours. Do not modify existing files in src/theme or src/utils (adding a new helper file is fine).
- The backend is a stub and may not save anything; that is expected.
- When finished: move the finished screens to Done in docs/PROGRESS.md and list the files created or changed. Do not run git commands. Do not run npm run build.