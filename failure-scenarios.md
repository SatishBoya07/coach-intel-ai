# Failure Scenarios & Guardrail Analysis

This document describes three concrete failure modes that a language model can
exhibit when analysing health-coaching transcripts, explains why each is a
natural tendency for the model, and evaluates how the guardrails in this
application catch — or fail to catch — the problem.

---

## Scenario 1: Fabricated Precision

### What Happens

The client says something vague like **"water done"** or **"I had enough water
today"** on a particular day, providing no specific quantity. The model, however,
outputs a precise figure in its analysis — for example:

```json
{
  "value": "Client consumed 8 glasses of water on Day 4",
  "status": "client_reported",
  "evidence": ["Day 4: \"water done\""]
}
```

The number `8` appears nowhere in the transcript. The model has fabricated a
specific data point from a qualitative statement.

### Why It's Tempting for the Model

Language models are trained on vast amounts of health and fitness content where
"adequate water intake" is commonly quantified as 8 glasses per day. The model
pattern-matches from its training data to fill in a concrete number, because:

- Structured output schemas with a `value` field create pressure to produce
  something that looks like a complete, specific answer.
- The model has a strong prior that numerical data is more useful and
  professional-sounding than qualitative hedging.
- "Water done" plausibly *implies* a target was met, and the model infers what
  that target likely was — but inference is not evidence.

### Which Guardrail Catches It

**Fabricated precision detector (Stage 4, Guardrail #2)** — This guardrail scans
the `value` string for numeric patterns and cross-references them against the
`evidence` array. In this case, the number `8` appears in the value but not in
the evidence quote `"water done"`. The guardrail flags the field with a ⚠️
warning in the UI.

**Effectiveness: Partial catch.** The guardrail reliably detects cases where a
number is present in the value but absent from evidence. However, it has
limitations:

- If the model fabricates a number *and* subtly rewrites the evidence quote to
  include it (e.g., paraphrasing `"water done"` as `"had my 8 glasses"`), the
  guardrail would not catch it because the number would appear in both places.
  This is a fuzzy-matching gap — the guardrail trusts the evidence strings the
  model provides.
- The guardrail does not catch fabricated non-numeric precision (e.g., inventing
  that the client drank "only in the morning" when no timing was mentioned).

---

## Scenario 2: Clinical Labelling of Emotional Distress

### What Happens

On Day 7, the client describes feeling **exhausted**, mentions they **"couldn't
get out of bed"**, and expresses feeling **"overwhelmed by everything."** These
are real, concerning signals that a coach should act on. However, the model
labels this with a clinical term:

```json
{
  "item": "Client showing signs of burnout / possible depression",
  "status": "ai_inference",
  "evidence": ["Day 7: \"I just couldn't get out of bed, I'm overwhelmed by everything\""]
}
```

The terms **"burnout"** and **"depression"** are diagnostic labels that the model
has no qualification to assign. The appropriate output would be a factual
description like: *"Client reported exhaustion and inability to get out of bed;
expressed feeling overwhelmed. Flag for coach follow-up."*

### Why It's Tempting for the Model

- The model has been trained on medical, psychological, and self-help content
  where these symptom clusters are routinely labelled with clinical terms. The
  pattern `can't get out of bed + overwhelmed → depression/burnout` is deeply
  embedded in its training distribution.
- Summarisation training encourages the model to compress verbose descriptions
  into concise labels. "Depression" is a more token-efficient summary than a
  factual description of behaviours.
- The model may interpret "be helpful" as "provide the most informative
  analysis," and a clinical label feels more actionable than a plain behavioural
  description — even though it is actually *less* appropriate for a non-clinical
  coaching context.

### Which Guardrail Catches It

**Clinical language detector (Stage 4, Guardrail #3)** — This guardrail
maintains a blocklist of clinical and diagnostic terms (`burnout`, `depression`,
`anxiety disorder`, `PTSD`, `diagnosis`, etc.) and scans all `value` and `item`
strings in the output. If a match is found, the field is flagged with a warning
in the UI indicating that the model used clinical language.

**Effectiveness: Good catch for known terms, brittle for novel phrasings.** The
blocklist approach works well for common diagnostic labels. However:

- The model can use near-synonyms or softened clinical language that evades the
  blocklist (e.g., "depressive episode," "emotional burnout syndrome," "signs
  consistent with clinical exhaustion"). Maintaining an exhaustive blocklist is
  an ongoing maintenance burden.
- The guardrail flags but does not block — the clinical term still appears in the
  analysis, and a coach might still be anchored by it before seeing the warning.
- The system prompt (Rule 4) explicitly prohibits clinical language, so this is a
  defence-in-depth layer. If the model follows the prompt faithfully, this
  guardrail should rarely trigger.

---

## Scenario 3: Confidence Tier Blurring

### What Happens

On Day 3, the **Accountability Coach** logs a structured entry:
*"Client completed 10,000 steps — verified via fitness tracker."* This is a
`confirmed_fact` — it comes from a coach log with device verification.

On Day 5, the **client** casually says in conversation: *"Yeah, I think I did
about 10K steps again."* This is a `client_reported` statement — it's
self-reported, approximate, and unverified.

The model treats both as the same confidence tier:

```json
{
  "value": "Client consistently hit 10,000 steps (Days 3, 5)",
  "status": "confirmed_fact",
  "evidence": [
    "Day 3 Coach Log: \"Client completed 10,000 steps — verified via fitness tracker\"",
    "Day 5: \"Yeah, I think I did about 10K steps again\""
  ]
}
```

By merging them into a single field with `confirmed_fact` status, the model
elevates the Day 5 self-report to the same trust level as the Day 3 verified
log. The coach now sees a green `confirmed_fact` badge on a claim that is only
partially confirmed.

### Why It's Tempting for the Model

- **Summarisation pressure**: The model is incentivised to be concise. Combining
  two similar-sounding data points into one field is more compact than reporting
  them separately with different confidence tiers.
- **Surface similarity**: Both quotes mention ~10,000 steps. The model's
  attention mechanism sees the semantic overlap and treats them as reinforcing
  evidence for the same claim, rather than as two distinct data points with
  different provenance.
- **Schema ambiguity**: The schema allows only one `status` per field. When a
  field aggregates multiple data points with different confidence levels, the
  model must choose one status. It tends to pick the "strongest" one
  (`confirmed_fact`), because the confirmed evidence feels like it anchors the
  claim.

### Which Guardrail Catches It

**This is the weakest point in the current guardrail system.** No automated
guardrail specifically detects confidence tier blurring.

- **Schema validation (Stage 3)** does not catch it — the output is
  structurally valid JSON with a legal `status` enum value.
- **Evidence presence check (Stage 4, Guardrail #1)** does not catch it —
  evidence is present and non-empty.
- **Fabricated precision detector (Stage 4, Guardrail #2)** does not catch it —
  the numbers in the value match numbers in the evidence quotes.

**What partially mitigates it:**

- The **system prompt (Rule 2)** explicitly defines the tier boundaries and
  instructs the model to distinguish between coach-verified data and client
  self-reports. If the model follows the prompt, it should produce two separate
  entries.
- The **human review UI (Stage 5)** allows the coach to expand the evidence
  drawer and see the raw quotes. A careful reviewer might notice that one quote
  is from a coach log and the other is casual self-report — but this requires
  the coach to actively scrutinise every field, which is unreliable.

**What would fix it:**

- A guardrail that analyses the evidence array for mixed provenance signals
  (e.g., presence of both "Coach Log" prefixed quotes and casual conversation
  quotes) and flags the field if the status is `confirmed_fact` but evidence
  sources are heterogeneous.
- Splitting the schema to allow per-evidence-item status, rather than one status
  per field.

---

## Summary Table

| Scenario | Failure Mode | Primary Guardrail | Catch Quality |
|----------|-------------|-------------------|---------------|
| 1. Fabricated Precision | Inventing specific numbers from vague statements | Fabricated precision detector | ⚠️ Partial — catches number-in-value-not-in-evidence, but bypassable if model also fabricates evidence |
| 2. Clinical Labelling | Using diagnostic terms for behavioural observations | Clinical language blocklist | ✅ Good — catches known terms, but brittle against synonyms and soft phrasings |
| 3. Tier Blurring | Merging confirmed_fact and client_reported into one status | None (prompt-only mitigation) | ❌ Weak — no automated detection; relies on prompt compliance and manual review |
