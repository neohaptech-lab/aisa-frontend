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
