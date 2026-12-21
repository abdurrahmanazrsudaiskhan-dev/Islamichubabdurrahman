# Security Policy

- All AI API requests (`GEMINI_API_KEY`) are executed exclusively on the server via `/api/ai/*` Express routes. Never place secret API keys in client-side code or commit `.env`.
- Inputs to `/api/ai/*` endpoints are validated and length-bounded on the server.
- No raw HTML injection (`dangerouslySetInnerHTML`) is used; AI responses are rendered through safe React elements.
- Local worship records, Zakat calculations, chat history, and Islamic Will drafts remain inside the user's browser storage by default.
- If optional Supabase cloud sync is enabled, Row Level Security (RLS) policies isolate each user's data.

To report a security issue, please open a private security advisory in the repository.
