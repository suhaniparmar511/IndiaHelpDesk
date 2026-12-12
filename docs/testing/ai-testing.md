# IndiaHelpDesk – AI Assistant Testing (`Phase 8`)

## 1. Configuration Observed
- **Provider Layer:** Configured for Gemini / OpenAI via `backend/.env` (`AI_PROVIDER=gemini`, `AI_MODEL=gemini-2.5-flash`, `AI_EMBEDDING_MODEL=text-embedding-004`).
- **Current Key Status:** `hasGemini: false`, `hasOpenAI: false` in `backend/.env`. External LLM generation and external embedding API calls are therefore **not active (blocked pending API key)**; all retrieval and synthesis were tested using the deterministic MongoDB-grounded RAG fallback pipeline.

## 2. Automated AI Test Results (`backend/src/tests/ai.test.js` – 4/4 Passed)
1. **English RAG Queries:** Verified service discovery (`Income Certificate`), document checklists, land records (`AnyRoR`), and scheme comparison (`PM-KISAN` vs `PM Fasal Bima Yojana`).
2. **Gujarati & Hindi Detection + Multilingual Grounding:** Verified Gujarati (`"મારે આવકનો દાખલો કઢાવવો છે..."`, `"ખેડૂતો માટે કઈ સરકારી યોજનાઓ છે?"`) and Hindi (`"मुझे आय प्रमाण पत्र बनवाना है..."`) queries detect the right language and return grounded responses.
3. **Accuracy & Draft Exclusion:** Verified nonexistent `"Pradhan Mantri Mars Colony Yojana"` returns the grounded not-found message without fabricating details, off-topic weather queries are refused, and unpublished `draft` records never enter `knowledgedocuments`.
4. **Security & Ownership:** Verified prompt-injection refusal, strict `chatconversations` user ownership isolation, and `401`/`403` protection on `/api/admin/ai/*`.

## 3. Live AI Endpoint Probes
- `POST /api/ai/chat` (EN): `200 OK` in `1157 ms`
- `POST /api/ai/chat` (GU): `200 OK` in `806 ms`

## 4. Limitations
- Live Gemini/OpenAI LLM phrasing and vector embeddings could not be tested without an API key in `backend/.env`.
