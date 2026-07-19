export const SAMPLE_CONVERSATION = `Day 1
Client: Good morning. Slept only around 5 hours last night. Daughter had exams, so I was awake late.
Client: Did some mopping, sweeping, Surya Namaskar and walking inside the house.
Client: Generally feeling happy today.
Coach: Good. Please keep sharing your daily updates for water, sleep, steps, exercise and meals.
Client: Had tea and some soaked nuts.
Client: Lunch was kadhi with soya and green vegetables.
Coach: Did you have salad before lunch?
Client: No. I still need to stock vegetables properly. Will do it tomorrow.
Client: Feeling some acidity since morning.
Coach: Did it start after eating something?
Client: No. Slept very late and did a lot of work today. Got up with acidity.
Coach: Did you walk after meals?
Client: Yes, around 15 minutes.

Day 2
Client: Walk and water done.
Client: Can I have banana stem, mint and ginger juice?
Coach: Yes.
Client: Tea 1 cup and 1 apple.
Client: Didn't eat much in the evening. Just a small piece of paneer.
Client: Still having acidity and bloating.
Coach: Please don't skip meals completely. Try to keep the meals simple.

Day 3
Client: I had to go to school after a few days. Very hectic morning.
Client: Coconut water, tea, prunes and some seeds till now.
Coach: Nothing else till now?
Client: No. I didn't get time.
Coach: Slowly we need to adjust the routine around your school schedule also.
Client: Yes. I know it will take time.
Client: Lunch had lots of vegetables, curd and some protein.
Client: Forgot ACV today. Not yet in the habit.
Coach: Set a reminder around meal timings.
Client: Yes, will do.
Accountability Coach: Today's update: Water 4 litres, Sleep 5 hours, Steps around 8,000, Exercise only walking.

Day 4
Client: Breakfast was 1.5 vegetable chapatis with seeds and ajwain.
Client: One cup tea.
Client: 4,500 steps so far.
Coach: Did you carry lunch to school?
Client: Yes.
Client: ACV done today.
Client: Lunch done. Trying to eat slowly.
Coach: Good. Chew properly and avoid rushing meals.
Client: Did around 20 minutes walking, stretching and breathing today. Feeling really good.

Day 5
Client: Weight seems slightly up even though I'm eating almost half of what I used to eat.
Coach: It is not always about eating less. Your body needs adequate nutrition.
Coach: Protein seems low in breakfast on some days.
Client: I didn't have sprouts today. Have ordered them.
Coach: You can also have boiled chana, moong or chhole.
Client: Forgot to mention, I had roasted chana at school.
Client: Did 20 minutes stretching and running.

Day 6
Client: Yesterday energy was very good. Today feeling low again.
Client: Bloating is back and I feel like I have gained weight.
Coach: Food intake was low today. Protein was also missing.
Client: I had roasted chana and kala chana.
Client: I am not getting enough time to plan meals. Next week should be easier.
Coach: That could be one of the main barriers right now. Let's keep the plan practical.

Day 7
Client: Steps 6,000 today.
Client: Sleep around 5.5 hours.
Client: Did mopping and sweeping also, lots of movement.
Client: Breakfast and lunch were okay.
Client: Sorry I missed your call. There was a stressful situation at work.
Accountability Coach: Tried calling you. Please update when free.
Client: Had a very hectic day today.
Client: There is a lot of office pressure and politics going on.
Client: During a meeting today I was so tired that my head went down on the table and I actually slept for a few seconds.
Client: Feeling very low.
Client: I feel I can sleep for days.
Coach: That sounds like a very exhausting day. Please rest today. We also need to look at your sleep and stress more carefully.

Day 8
Client: Slept better last night, around 8 hours.
Client: Energy feels much better today.
Client: Water around 3.5 litres.
Client: Did 30 minutes exercise.
Client: Steps around 8,000.
Client: Weight is around 83 kg. Waist almost same.
Client: Still having bloating on and off.
Client: But overall energy is much better than before.
Coach: That is good progress. Let's continue tracking sleep, bloating, meals and movement consistently.`;

export const SAMPLE_OUTPUT_JSON = {
  "meta": {
    "analysis_date": "2026-07-19",
    "conversation_span": "Day 1 to Day 8",
    "model_used": "manual-analysis (Claude, following embedded system prompt)"
  },
  "risk_attention_flags": [
    {
      "item": "Severe fatigue / possible sleep debt and work stress: client involuntarily fell asleep briefly during a work meeting and described feeling very low and wanting to sleep for days.",
      "status": "client_reported",
      "evidence": [
        "During a meeting today I was so tired that my head went down on the table and I actually slept for a few seconds.",
        "Feeling very low.",
        "I feel I can sleep for days."
      ]
    },
    {
      "item": "Persistent bloating and acidity recurring across multiple days despite coach guidance, worth monitoring for pattern (e.g., meal skipping, timing).",
      "status": "client_reported",
      "evidence": [
        "Feeling some acidity since morning.",
        "Still having acidity and bloating.",
        "Bloating is back and I feel like I have gained weight.",
        "Still having bloating on and off."
      ]
    },
    {
      "item": "Client perceives weight as stagnant/slightly up despite reducing food intake, which the coach has already flagged as a nutrition-adequacy issue rather than an intake-quantity issue.",
      "status": "client_reported",
      "evidence": [
        "Weight seems slightly up even though I'm eating almost half of what I used to eat.",
        "Weight is around 83 kg. Waist almost same."
      ]
    }
  ],
  "weekly_summary": {
    "value": "Over the 8-day window, the client maintained daily light movement (walking, mopping, stretching) and generally engaged well with check-ins, but nutrition was inconsistent (skipped salad, ACV, sprouts on separate days; recurring low breakfast protein flagged by coach). Acidity and bloating recurred through the week. Day 7 stood out with a significant stress/fatigue event at work and a low mood, followed by improved sleep, energy, and reported bloating still present but described as better overall by Day 8.",
    "status": "ai_inference",
    "evidence": [
      "Did some mopping, sweeping, Surya Namaskar and walking inside the house.",
      "Feeling some acidity since morning.",
      "During a meeting today I was so tired that my head went down on the table and I actually slept for a few seconds.",
      "Energy feels much better today."
    ],
    "confidence_note": "This is a synthesized summary across the full week; individual facts within it are grounded in the cited evidence, but the synthesis itself is an inference."
  },
  "sections": {
    "nutrition_adherence": {
      "value": "Partial adherence. Client generally followed meal suggestions but had recurring gaps: skipped pre-lunch salad (Day 1), skipped/forgot ACV (Day 3, done Day 4), missed sprouts (Day 5), and coach flagged low breakfast protein on multiple days.",
      "status": "client_reported",
      "evidence": [
        "No. I still need to stock vegetables properly. Will do it tomorrow.",
        "Forgot ACV today. Not yet in the habit.",
        "ACV done today.",
        "I didn't have sprouts today. Have ordered them.",
        "Protein seems low in breakfast on some days."
      ],
      "confidence_note": "Based on client's own day-by-day statements and coach's direct observations in the same conversation."
    },
    "exercise_steps": {
      "value": "Consistent light activity most days: walking, mopping/sweeping, stretching, and one day of running. Step counts where mentioned: ~8,000 (Day 3, logged), 4,500 (Day 4, partial-day count), 6,000 (Day 7), ~8,000 (Day 8).",
      "status": "client_reported",
      "evidence": [
        "Today's update: Water 4 litres, Sleep 5 hours, Steps around 8,000, Exercise only walking.",
        "4,500 steps so far.",
        "Did around 20 minutes walking, stretching and breathing today.",
        "Steps 6,000 today.",
        "Did 30 minutes exercise.",
        "Steps around 8,000."
      ],
      "confidence_note": "Day 3's figures come from a formal 'Accountability Coach' log entry (more structured than casual chat mentions); other days are the client's own casual reports."
    },
    "sleep": {
      "value": "Sleep was low for most of the week (~5 to 5.5 hours), with one clear improvement to ~8 hours on Day 8, coinciding with reported improved energy.",
      "status": "client_reported",
      "evidence": [
        "Slept only around 5 hours last night.",
        "Sleep 5 hours",
        "Sleep around 5.5 hours.",
        "Slept better last night, around 8 hours."
      ]
    },
    "water_intake": {
      "value": "Water intake was reported as done on Day 1-2 without a number, logged at 4 litres on Day 3, and self-reported at 3.5 litres on Day 8. No specific figures for Days 4-7.",
      "status": "client_reported",
      "evidence": [
        "Walk and water done.",
        "Today's update: Water 4 litres...",
        "Water around 3.5 litres."
      ],
      "confidence_note": "Day 3 figure is from the formal Accountability Coach log; other days lack a specific number where not cited."
    },
    "symptoms_stress": {
      "value": "Recurring acidity (Days 1-2) and bloating (Days 2, 6, 8) alongside a significant acute stress/exhaustion episode on Day 7 (falling asleep briefly at work, low mood, wanting to sleep for days), followed by reported improvement in energy by Day 8.",
      "status": "client_reported",
      "evidence": [
        "Feeling some acidity since morning.",
        "Still having acidity and bloating.",
        "Bloating is back and I feel like I have gained weight.",
        "There is a lot of office pressure and politics going on.",
        "I actually slept for a few seconds.",
        "Still having bloating on and off."
      ]
    },
    "engagement_level": {
      "value": "Generally high engagement — the client sent detailed daily updates on most days and responded to coach prompts and suggestions. Some gaps appeared around Day 3 and Day 6-7 (less time to plan, one missed coach call), coinciding with a busier school/work schedule.",
      "status": "ai_inference",
      "evidence": [
        "Sorry I missed your call. There was a stressful situation at work.",
        "I am not getting enough time to plan meals. Next week should be easier.",
        "Yes. I know it will take time."
      ],
      "confidence_note": "Inferred from the pattern of consistent daily messages plus the client's own comments about time constraints; not a stated metric."
    },
    "key_barriers": [
      {
        "item": "Limited time to plan and stock meals/protein sources, tied to a school-schedule change.",
        "status": "client_reported",
        "evidence": [
          "I still need to stock vegetables properly. Will do it tomorrow.",
          "I am not getting enough time to plan meals. Next week should be easier.",
          "Yes. I know it will take time."
        ]
      },
      {
        "item": "Work-related stress and long/hectic days affecting sleep and energy.",
        "status": "client_reported",
        "evidence": [
          "There is a lot of office pressure and politics going on.",
          "Had a very hectic day today."
        ]
      },
      {
        "item": "Inconsistent protein intake, particularly at breakfast.",
        "status": "client_reported",
        "evidence": [
          "Protein seems low in breakfast on some days.",
          "Food intake was low today. Protein was also missing."
        ]
      }
    ],
    "pending_actions": [
      {
        "item": "Stock vegetables properly (mentioned Day 1 as 'will do tomorrow') — no later confirmation found in transcript.",
        "status": "missing_data",
        "evidence": []
      },
      {
        "item": "Set a reminder around meal timings for ACV — appears resolved by Day 4.",
        "status": "client_reported",
        "evidence": [
          "Set a reminder around meal timings.",
          "Yes, will do.",
          "ACV done today."
        ]
      },
      {
        "item": "Increase regular protein sources (boiled chana, moong, chhole) as suggested by coach — mixed follow-through afterward.",
        "status": "client_reported",
        "evidence": [
          "You can also have boiled chana, moong or chhole.",
          "I had roasted chana and kala chana."
        ]
      },
      {
        "item": "Client to follow up with coach after the missed call on Day 7 — no confirmation of follow-up seen in transcript.",
        "status": "missing_data",
        "evidence": []
      }
    ]
  },
  "recommended_next_action": {
    "value": "Before continuing to push nutrition adherence, the coach should directly check in on the client's sleep and workplace stress following the Day 7 exhaustion episode, since ongoing sleep debt and stress are plausible drivers of the reported bloating, low energy, and reduced ability to plan meals.",
    "status": "ai_inference",
    "evidence": [
      "During a meeting today I was so tired that my head went down on the table and I actually slept for a few seconds.",
      "We also need to look at your sleep and stress more carefully.",
      "I am not getting enough time to plan meals."
    ],
    "confidence_note": "This is a prioritization judgment based on the pattern across the week, not a directive; phrased as a suggestion for the coach to weigh."
  }
};

export const ANALYSIS_SYSTEM_PROMPT = `You are a Client Intelligence Analyst for a fitness/wellness coaching platform. You will be given a raw, anonymised chat transcript between a client and their coach (and occasionally an "Accountability Coach" logging structured daily numbers). Extract structured client intelligence for the coach's weekly review — grounded strictly in the transcript, with zero fabrication.

HARD RULES:
1. Every claim must be traceable to the transcript. Include the exact supporting quote(s) as "evidence" for every field. If no quote supports a field, set status to "missing_data" and evidence to an empty array. Never guess.
2. Classify every field into exactly one category:
   - "confirmed_fact": explicit logged numbers/data with no ambiguity — e.g., a structured daily log entry from an "Accountability Coach" stating specific figures.
   - "client_reported": the client's own casual self-report or subjective statement in chat (e.g., a number mentioned in passing, a symptom, a feeling).
   - "ai_inference": a pattern, trend, or interpretation you are drawing across multiple messages, not stated outright (e.g., overall engagement level, likely barriers). Keep inferences conservative and clearly labeled.
   - "missing_data": transcript does not contain enough information.
3. Never upgrade client_reported or ai_inference to confirmed_fact. Distinguish a formal logged entry (confirmed_fact) from the client casually mentioning a similar number elsewhere (client_reported) even if the numbers look similar.
4. Do not diagnose medical or mental health conditions. If the client describes physical exhaustion, falling asleep involuntarily, persistent symptoms, or a low mood, report it factually and raise it as a "risk_flag" recommending the coach follow up directly — do not label it with a clinical term.
5. Recommended next actions must cite at least one piece of evidence and be phrased as a suggestion for the coach to consider, not a directive.
6. If information conflicts across days (e.g., improving then worsening), reflect that trajectory rather than averaging it into a flat statement.
7. Output ONLY valid JSON matching the given schema. No prose outside JSON, no markdown fences.`;

export const SECTION_LABELS = {
  nutrition_adherence: 'Nutrition Adherence',
  exercise_steps: 'Exercise / Steps',
  sleep: 'Sleep',
  water_intake: 'Water Intake',
  symptoms_stress: 'Symptoms & Stress',
  engagement_level: 'Engagement Level',
  key_barriers: 'Key Barriers',
  pending_actions: 'Pending Actions',
};

export const STATUS_CONFIG = {
  confirmed_fact: { label: 'CONFIRMED FACT', color: 'green', bg: 'bg-emerald-100', text: 'text-emerald-800', border: 'border-emerald-300', dot: 'bg-emerald-500' },
  client_reported: { label: 'CLIENT REPORTED', color: 'blue', bg: 'bg-blue-100', text: 'text-blue-800', border: 'border-blue-300', dot: 'bg-blue-500' },
  ai_inference: { label: 'AI INFERENCE', color: 'amber', bg: 'bg-amber-100', text: 'text-amber-800', border: 'border-amber-300', dot: 'bg-amber-500' },
  missing_data: { label: 'MISSING DATA', color: 'gray', bg: 'bg-gray-100', text: 'text-gray-600', border: 'border-gray-300', dot: 'bg-gray-400' },
};
