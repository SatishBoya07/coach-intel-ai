/**
 * Hallucination guardrails for validating model output against transcript.
 */

/**
 * Levenshtein distance for fuzzy string matching.
 */
function levenshtein(a, b) {
  const matrix = [];
  for (let i = 0; i <= b.length; i++) matrix[i] = [i];
  for (let j = 0; j <= a.length; j++) matrix[0][j] = j;
  for (let i = 1; i <= b.length; i++) {
    for (let j = 1; j <= a.length; j++) {
      if (b[i - 1] === a[j - 1]) {
        matrix[i][j] = matrix[i - 1][j - 1];
      } else {
        matrix[i][j] = Math.min(
          matrix[i - 1][j - 1] + 1,
          matrix[i][j - 1] + 1,
          matrix[i - 1][j] + 1
        );
      }
    }
  }
  return matrix[b.length][a.length];
}

/**
 * Normalize text for fuzzy matching: lowercase, collapse whitespace, trim.
 */
function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, ' ').trim();
}

/**
 * Check if an evidence quote fuzzy-matches against the transcript.
 * Returns true if a close-enough match is found.
 */
export function fuzzyMatchEvidence(quote, transcript) {
  const normQuote = normalize(quote);
  const normTranscript = normalize(transcript);

  // Exact substring match
  if (normTranscript.includes(normQuote)) return true;

  // Sliding window fuzzy match
  const words = normTranscript.split(' ');
  const quoteWords = normQuote.split(' ');
  const windowSize = quoteWords.length;

  if (windowSize === 0) return false;

  // For very short quotes, just check if they appear
  if (normQuote.length < 15) {
    return normTranscript.includes(normQuote);
  }

  // Slide a window across the transcript
  for (let i = 0; i <= words.length - windowSize; i++) {
    const window = words.slice(i, i + windowSize).join(' ');
    const distance = levenshtein(normQuote, window);
    const maxLen = Math.max(normQuote.length, window.length);
    const similarity = 1 - distance / maxLen;
    if (similarity > 0.75) return true;
  }

  // Also try with partial matching — check if 70%+ of quote words appear in a nearby span
  const quoteWordSet = new Set(quoteWords);
  for (let i = 0; i <= words.length - Math.min(windowSize, words.length); i++) {
    const windowEnd = Math.min(i + windowSize + 5, words.length);
    const windowWords = new Set(words.slice(i, windowEnd));
    let matches = 0;
    for (const w of quoteWordSet) {
      if (windowWords.has(w)) matches++;
    }
    if (matches / quoteWordSet.size > 0.7) return true;
  }

  return false;
}

/**
 * Extract all numbers from a text string.
 */
export function extractNumbers(text) {
  const matches = text.match(/\d+[\.,]?\d*/g);
  return matches ? matches.map(n => n.replace(',', '')) : [];
}

/**
 * Check if a number appears in any of the evidence strings.
 */
export function numberInEvidence(number, evidenceArray) {
  const numStr = String(number);
  return evidenceArray.some(e => {
    const evidenceNums = extractNumbers(e);
    return evidenceNums.includes(numStr);
  });
}

/**
 * Run all guardrail checks on a field and return warnings.
 * @param {object} field - { value, status, evidence, confidence_note }
 * @param {string} transcript - original transcript text
 * @returns {object} { correctedStatus, warnings: string[] }
 */
export function checkField(field, transcript) {
  const warnings = [];
  let correctedStatus = field.status;

  // Guardrail 1: Force missing_data if evidence is empty but status says otherwise
  if (field.status !== 'missing_data' && (!field.evidence || field.evidence.length === 0)) {
    correctedStatus = 'missing_data';
    warnings.push('Status forced to missing_data: no evidence provided');
  }

  // Guardrail 2: Fuzzy-match each evidence string against transcript
  if (field.evidence && field.evidence.length > 0) {
    field.evidence.forEach((quote, idx) => {
      if (!fuzzyMatchEvidence(quote, transcript)) {
        warnings.push(`⚠ unverified quote: "${quote.substring(0, 60)}${quote.length > 60 ? '...' : ''}"`);
      }
    });
  }

  // Guardrail 3: Check numbers in the value against evidence
  if (field.value) {
    const valueNumbers = extractNumbers(field.value);
    valueNumbers.forEach(num => {
      // Skip very small numbers that are likely ordinals or part of text (Day 1, Day 2, etc.)
      if (parseInt(num) <= 8 && field.value.includes('Day')) return;
      if (!numberInEvidence(num, field.evidence || [])) {
        warnings.push(`⚠ check this number: ${num}`);
      }
    });
  }

  return { correctedStatus, warnings };
}

/**
 * Run guardrail checks on a field_list item (risk flags, barriers, etc.)
 */
export function checkFieldListItem(item, transcript) {
  return checkField(
    { value: item.item, status: item.status, evidence: item.evidence || [] },
    transcript
  );
}

/**
 * Run all guardrails on the entire analysis output.
 * Returns a map of section -> { correctedStatus, warnings }.
 */
export function runAllGuardrails(analysisData, transcript) {
  const results = {};

  // Weekly summary
  if (analysisData.weekly_summary) {
    results.weekly_summary = checkField(analysisData.weekly_summary, transcript);
  }

  // Sections (field type)
  const fieldSections = ['nutrition_adherence', 'exercise_steps', 'sleep', 'water_intake', 'symptoms_stress', 'engagement_level'];
  fieldSections.forEach(key => {
    if (analysisData.sections?.[key]) {
      results[key] = checkField(analysisData.sections[key], transcript);
    }
  });

  // Sections (field_list type)
  const listSections = ['key_barriers', 'pending_actions'];
  listSections.forEach(key => {
    if (analysisData.sections?.[key]) {
      results[key] = analysisData.sections[key].map(item => checkFieldListItem(item, transcript));
    }
  });

  // Risk flags
  if (analysisData.risk_attention_flags) {
    results.risk_attention_flags = analysisData.risk_attention_flags.map(item => checkFieldListItem(item, transcript));
  }

  // Recommended next action
  if (analysisData.recommended_next_action) {
    results.recommended_next_action = checkField(analysisData.recommended_next_action, transcript);
  }

  return results;
}

/**
 * Extract trend data (steps, sleep hours, water litres) from the transcript.
 * Only extracts numbers that are explicitly stated — never interpolates.
 */
export function extractTrendData(transcript) {
  const days = transcript.split(/(?=Day \d+)/);
  const trends = { steps: [], sleep: [], water: [] };

  days.forEach(dayBlock => {
    const dayMatch = dayBlock.match(/Day (\d+)/);
    if (!dayMatch) return;
    const day = parseInt(dayMatch[1]);

    // Steps
    const stepsMatch = dayBlock.match(/(?:steps|Steps)\s*(?:around\s*)?(\d[\d,]*)/i);
    trends.steps.push({ day, value: stepsMatch ? parseInt(stepsMatch[1].replace(',', '')) : null });

    // Sleep hours
    const sleepMatch = dayBlock.match(/(?:slept|sleep)\s*(?:only\s*)?(?:around\s*)?(?:better\s*last\s*night,?\s*(?:around\s*)?)?(\d+\.?\d*)\s*hours?/i);
    trends.sleep.push({ day, value: sleepMatch ? parseFloat(sleepMatch[1]) : null });

    // Water
    const waterMatch = dayBlock.match(/(?:water)\s*(?:around\s*)?(\d+\.?\d*)\s*litres?/i);
    trends.water.push({ day, value: waterMatch ? parseFloat(waterMatch[1]) : null });
  });

  return trends;
}
