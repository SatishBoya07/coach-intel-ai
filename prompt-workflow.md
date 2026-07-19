# Prompt & Workflow Documentation

## Analysis System Prompt

The following system prompt is sent to the model along with the raw conversation transcript. It instructs the model to produce a structured JSON analysis conforming to the project schema.

```text
You are a health-coaching analyst AI. You will receive a raw 7-day conversation
transcript between a wellness coach and a client. Your job is to produce a
structured JSON analysis of the client's week.

Rules:
1. Every claim you make MUST have an "evidence" array with direct quotes or
   close paraphrases from the transcript. If no evidence exists, set status to
   "missing_data" and leave the value empty.
2. Use ONLY these status tiers:
   - "confirmed_fact": Data recorded by the Accountability Coach or verified
     by a device/log.
   - "client_reported": Information the client stated themselves (self-report).
   - "ai_inference": A conclusion you are drawing that is not directly stated.
     You MUST include a "confidence_note" explaining your reasoning.
   - "missing_data": The transcript contains no information on this topic.
3. Do NOT invent specific numbers (steps, glasses of water, hours of sleep)
   unless the transcript contains that exact figure. If the client said
   something qualitative like "I drank enough water," report it qualitatively.
4. Do NOT use clinical or diagnostic language (e.g., "burnout," "depression,"
   "anxiety disorder"). Describe symptoms and behaviours factually and flag
   them for the coach to follow up on.
5. For risk_attention_flags, surface anything that a coach should act on
   urgently or in the next session — missed meals, sleep disruption, emotional
   distress, skipped medication, etc.
6. Output valid JSON matching the provided schema. No markdown, no commentary
   outside the JSON object.
```

---

## Data Flow

The end-to-end pipeline moves through five stages, from raw input to coach-facing output:

### Stage 1 — Input Preparation

The raw conversation transcript is loaded. It is expected to be in a day-labeled
plaintext format (e.g., `Day 1:`, `Day 2:`, …, `Day 7:`). No pre-processing or
PII scrubbing is applied at this stage. The transcript text is concatenated with
the system prompt above and the JSON schema definition.

### Stage 2 — Claude API Call

The assembled prompt is sent to the Claude model via the Anthropic API. The
model is instructed to return a single JSON object. Key parameters:

| Parameter       | Value                        |
|-----------------|------------------------------|
| Model           | Configured in `.env.local`   |
| Max tokens      | Sufficient for full analysis |
| Temperature     | Low (for determinism)        |
| Response format | Raw text, parsed as JSON     |

### Stage 3 — Schema Validation

The raw JSON string returned by the model is parsed and validated against
`schema.json` using a JSON Schema validator (Ajv). Validation checks include:

- All required top-level keys are present (`meta`, `risk_attention_flags`,
  `weekly_summary`, `sections`, `recommended_next_action`).
- Every `status` field contains one of the four allowed enum values.
- Every `evidence` field is an array of strings.
- Nested section objects conform to the `field` or `field_list` definitions.

If validation fails, the error is surfaced to the UI and the analysis is not
displayed.

### Stage 4 — Evidence & Number Guardrail Checks

Post-validation guardrails run programmatic checks on the validated JSON:

1. **Evidence presence check** — Any field with a status of `confirmed_fact`,
   `client_reported`, or `ai_inference` must have a non-empty `evidence` array.
   Fields that claim a status but provide no supporting quotes are flagged with
   a warning badge in the UI.

2. **Fabricated precision detector** — Scans `value` strings for specific
   numeric patterns (e.g., `"8,500 steps"`, `"6 glasses"`) and cross-references
   them against the evidence quotes. If a number appears in the value but not
   in any evidence quote, a ⚠️ warning is attached indicating possible
   fabricated precision.

3. **Clinical language detector** — Scans all `value` and `item` strings for a
   blocklist of clinical/diagnostic terms (`burnout`, `depression`, `anxiety
   disorder`, `diagnosis`, etc.). Matches are flagged so the coach knows the
   model overstepped from factual reporting into clinical territory.

### Stage 5 — Human Review UI

The validated, guardrail-annotated analysis is rendered in a Next.js dashboard.
Key UI features:

- **Colour-coded confidence badges** — Each field displays its `status` as a
  coloured pill: green for `confirmed_fact`, blue for `client_reported`, amber
  for `ai_inference`, and grey for `missing_data`.
- **Expandable evidence drawers** — Clicking a field reveals the supporting
  quotes from the transcript.
- **Warning indicators** — Guardrail violations from Stage 4 are shown as
  inline warnings next to the affected field.
- **Risk flags panel** — `risk_attention_flags` are displayed prominently at the
  top of the dashboard for immediate coach attention.

### Stage 6 — Export

The coach can export the analysis as a JSON file for record-keeping or
integration with other tools.

---

## Flow Diagram (Text)

```
┌─────────────────────┐
│  Raw Transcript      │
│  (Day 1 … Day 7)    │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  Prompt Assembly     │
│  system prompt +     │
│  schema + transcript │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  Claude API Call     │
│  → returns JSON      │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  Schema Validation   │
│  (Ajv against        │
│   schema.json)       │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  Guardrail Checks    │
│  • evidence presence │
│  • number fabrication│
│  • clinical language │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  Human Review UI     │
│  • confidence badges │
│  • evidence drawers  │
│  • warning flags     │
└────────┬────────────┘
         │
         ▼
┌─────────────────────┐
│  Export (JSON)       │
└─────────────────────┘
```
