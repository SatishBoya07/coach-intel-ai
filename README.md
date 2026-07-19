# Client Intelligence Platform

A structured analysis dashboard that uses Claude to transform raw health-coaching
conversation transcripts into evidence-grounded, confidence-tiered weekly client
reports — with built-in guardrails against hallucination, fabricated precision,
and clinical overreach.

---

## What Was Built

### Core Features

- **Transcript Analysis Engine** — Accepts a 7-day coach–client conversation
  transcript and sends it to Claude with a carefully engineered system prompt
  that enforces evidence-backed, tiered-confidence output.

- **Structured JSON Output** — The model's response conforms to a strict JSON
  schema (`schema.json`) covering nutrition adherence, exercise/steps, sleep,
  water intake, symptoms & stress, engagement level, key barriers, and pending
  actions.

- **Four-Tier Confidence System** — Every data field is tagged with one of four
  status levels:
  - `confirmed_fact` — Verified by coach logs or device data.
  - `client_reported` — Self-reported by the client.
  - `ai_inference` — Model-derived conclusion with a required `confidence_note`.
  - `missing_data` — No information available in the transcript.

- **Evidence Linking** — Each field includes an `evidence` array of direct
  quotes or close paraphrases from the transcript, ensuring traceability from
  claim to source.

- **Risk & Attention Flags** — Urgent items (missed meals, sleep disruption,
  emotional distress, skipped medication) are surfaced as top-level flags for
  immediate coach attention.

- **Schema Validation** — Model output is validated against the JSON schema
  using Ajv before display, catching structural errors and invalid enum values.

- **Post-Validation Guardrails**:
  - **Evidence presence check** — Flags fields that claim a confidence status
    but provide no supporting quotes.
  - **Fabricated precision detector** — Catches specific numbers in field values
    that don't appear in the evidence quotes.
  - **Clinical language detector** — Blocklist scan for diagnostic/clinical
    terms that the model should not be using.

- **Human Review Dashboard** — Next.js UI with colour-coded confidence badges,
  expandable evidence drawers, inline guardrail warnings, and a prominent risk
  flags panel.

- **JSON Export** — Coaches can export the analysis as a JSON file for
  record-keeping or downstream integration.

---

## Key Assumptions

| Assumption | Detail |
|-----------|--------|
| **Single client** | The system analyses one client's transcript at a time. There is no multi-client batch processing or client switching. |
| **English text** | All transcripts are assumed to be in English. No multilingual support or translation layer is included. |
| **Day-labeled format** | Transcripts are expected to follow a `Day 1:`, `Day 2:`, …, `Day 7:` structure. Free-form or timestamped chat exports are not directly supported. |
| **No wearable/device integration** | The system does not connect to fitness trackers, smart scales, or health apps. Device-verified data must already be present in the transcript (e.g., recorded by the Accountability Coach). |
| **Coach-in-the-loop** | The AI output is a *draft* for coach review, not a final report delivered to the client. Human judgement is the last guardrail. |

---

## What Could Go Wrong

### Evidence Fuzzy-Matching False Negatives

The fabricated precision detector compares numbers in field values against
numbers in evidence quotes using basic string matching. If a client said
*"around ten thousand steps"* and the model writes `"10,000 steps"` in the
value, the guardrail may flag this as fabricated precision even though the
evidence supports it — just in a different surface form. Paraphrased or
numerically equivalent but textually different quotes can cause false negatives
(missed matches) and false positives (incorrect warnings).

### Model Inconsistency Across Re-Runs

Running the same transcript through the pipeline multiple times may produce
different analyses. The model may categorise the same data point as
`client_reported` in one run and `ai_inference` in another, or surface different
risk flags. Low temperature reduces but does not eliminate this variance. There
is currently no mechanism to detect or reconcile cross-run inconsistencies.

### No PII Scrubbing Pipeline

Transcripts may contain personally identifiable information — client names,
phone numbers, locations, health conditions. The current pipeline passes the raw
transcript directly to the Claude API without any PII detection or redaction.
While Anthropic's data handling policies apply, there is no application-level
safeguard against PII leaking into stored analysis JSON exports.

---

## What We'd Improve Next

### Multi-Week Trend History

Currently, each analysis is a standalone snapshot of a single week. A natural
extension is to store weekly analyses and surface trends over time — e.g.,
declining step counts over 4 weeks, recurring sleep issues, or improving
nutrition adherence. This would require a persistence layer (database or file
store) and a trend visualisation component in the UI.

### Calibration Against a Labeled Eval Set

The system has no quantitative measure of analysis quality. Building a labeled
evaluation set — where human coaches annotate the "correct" analysis for a set
of transcripts — would enable:
- Measuring precision and recall of evidence extraction.
- Tracking confidence tier accuracy (does the model correctly distinguish
  `confirmed_fact` from `client_reported`?).
- Detecting regression when prompts or models are updated.

### Retrieval-Highlighted Citations in the UI

Currently, evidence quotes are displayed as plain text strings in an expandable
drawer. A more powerful approach would highlight the quoted passages directly in
the original transcript, allowing the coach to see each claim in its full
conversational context. This would require implementing a retrieval or
text-matching layer that maps evidence strings back to transcript positions.

### Additional Improvements

- **PII detection and redaction** before the transcript reaches the API.
- **Multi-language support** with translation or multilingual model routing.
- **Batch processing** for coaches managing multiple clients.
- **Audit logging** of all analyses for compliance and review.
- **Configurable guardrail thresholds** (e.g., custom clinical term blocklists
  per coaching domain).

---

## Setup Instructions

### Prerequisites

- **Node.js** 18+ and **npm**
- An **Anthropic API key** with access to Claude

### Installation

```bash
# Clone the repository and navigate to the project
cd client-intelligence-platform

# Install dependencies
npm install
```

### Environment Configuration

Create a `.env.local` file in the project root:

```env
ANTHROPIC_API_KEY=your-api-key-here
```

### Running the Development Server

```bash
npm run dev
```

The application will be available at [http://localhost:3000](http://localhost:3000).

### Building for Production

```bash
npm run build
npm start
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Framework** | Next.js (React) |
| **Language** | TypeScript |
| **AI Model** | Claude (Anthropic API) |
| **Schema Validation** | Ajv (JSON Schema) |
| **Styling** | Tailwind CSS |
| **Runtime** | Node.js |
| **Package Manager** | npm |
