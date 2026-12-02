# Beginner path: days 1 to 5

What a brand-new user does on days 1 to 5 of the app **as built (v2.3.0)**. Every fact comes from the app source (`src/js/`), the lesson files (`curriculum/L01.json` to `L10.json`) or from running the app's own functions headlessly (the numbers marked "measured"). Anything the app or the curriculum does not say is marked **(unsure)** or **(inference)**.

## What the app itself says about a day

- The Today screen shows **"Today's 30-minute plan"** with three steps and fixed minute labels: **Warm-up review, 7 min**; **Lesson, 18 min**; **Say it out loud, 5 min** (the speaking task at the end of the lesson). These minutes are hard-coded labels in `08a-view-today.js`. Neither the lesson files nor the app measure how long a lesson actually takes. **(unsure whether 18 minutes is realistic; it is a label, not a measurement.)**
- The daily ring counts **minutes the app has been open today** (to a goal of 30), not minutes of study. At 30 it shows a "Rest" banner.
- One big button always points at the next lesson: "Start Lesson 1", later "Continue Lesson N". "Next lesson" means the first lesson not yet marked done.
- Lessons are **not locked**. Any lesson can be opened from the Lessons tab at any time; the plan simply suggests them in order. The curriculum files list prerequisites (L01 none, L02 needs L01, L03, L04 and L05 each need L01 and L02, L06 needs L01, L04 and L05, and so on), but the app does not enforce them.
- Nothing in the app or curriculum says "one lesson per day". The Today plan holds exactly one lesson, so the day-by-day lesson order below is an **(inference)**: L01 on day 1, L02 on day 2, and so on.
- Every lesson shows a banner: "AI-drafted, not yet checked by a native speaker."

## Every lesson has the same shape

In order (from `renderLesson`): **Think first** (3 questions, tap "Show answer"), **New language** (tap a phrase to hear it), **Dialogue** (each line in its own man's or woman's voice), **Listen** (3 clips with a question, "Show answer", then Got it / Not yet), **Recall** (6 items: say it in Spanish before opening it, then Got it / Not yet), **Speak** (a task to say out loud; "Record yourself if you can"; the app does not record in the lesson). Then the big **Mark lesson done** button. A jump bar at the top goes straight to any section.

The Got it / Not yet buttons in a lesson are a self-check only. They do not change card schedules.

Marking a lesson done: counts today for the streak, shows the completion screen, and puts that lesson's recall cards into Review (see "Cards" below).

## Day 1

1. First launch shows a skippable **3-card intro** (Learn by speaking; 30 minutes a day is enough; progress stays on this device). Either "Next/Start" or "Skip" ends up **opening Lesson 1**.
2. Today shows "Day 1 · Ready to start". The Warm-up review step already reads "Nothing is due today" and "Done": a new user has **0 cards due** (measured).
3. **Lesson 1, "Sounds and first hellos"** (level A0). Goal: greet people at different times of day, ask and answer "how are you", say the five Spanish vowels cleanly. Content: 3 think questions, 10 phrases, a 4-line dialogue (Carlos and Ana), 3 listening clips, 6 recall items, and the speaking task (greet for morning, afternoon and night; answer "¿Cómo estás?" three ways; play it back).
4. Tap **Mark lesson done**. The completion screen offers **"Learn 3 new cards"** (the lesson's cards: ¿Cómo estás? / Bien, gracias. ¿Y tú? / Hasta mañana).
5. **Observed behaviour (measured):** that button does not open just those 3. It opens a shuffled session of **up to 15** new cards drawn from *everything* new and unlocked: 35 week-1 cards from the older built-in deck (Hola, Adiós, Por favor, Gracias, ...) plus the 3 from Lesson 1. In the measured run the 15 were 2 from Lesson 1 and 13 from the older deck. The label says 3; the session is 15. **(This is how it works today, not a recommendation.)**
6. Each card: say the answer aloud, flip it, then press **Again / Hard / Good / Easy**.

## Cards: how review works (from `grade()` in `07-engine.js`; measured)

- New cards are capped at **15 per day** ("Daily limit of new cards reached" after that).
- A card's first grade sets its first gap: **Again** about 10 minutes (it also comes back about 3 cards later in the same session); **Hard** 1 day; **Good** 2 days; **Easy** 4 days.
- Grading **Good** a second time multiplies the gap by the card's ease (starts at 2.5): a card first graded Good (2 days) becomes 5 days; first graded Easy (4 days) becomes 10; first graded Hard (1 day) becomes 3.
- "Due" is judged by exact time, not by calendar day: a card graded Good at 8 pm on day 1 is due at 8 pm on day 3. Opening the app at 7 pm on day 3 will not show it yet. **(inference from `due<=Date.now()`.)**
- Which cards exist: lesson recall items enter Review **only after that lesson is marked done**. Of each lesson's 6 recall items, some already exist in the older deck and are not duplicated, so the number of new lesson cards is smaller: L01 3, L02 4, L03 5, L04 6, L05 5, L06 5, L07 6, L08 5, L09 6, L10 3 (48 in total, measured).
- The 35 week-1 cards of the older deck are available from the first day (the app starts at week 1; the week is changed in Settings **(unsure what else advances it; not traced for this document)**).

## Days 2 to 5, one lesson a day **(inference)**

Review numbers below assume the user grades every card **Good**, accepts the 15-a-day cap, and opens the app at about the same time each day. They are computed from the rules above, not observed in real use. **(unsure how any real user would grade.)**

| Day | Warm-up review (7 min label) | Lesson (18 min label) + speaking (5 min label) | New cards after the lesson |
|---|---|---|---|
| 1 | none due | **L01** Sounds and first hellos | 3 lesson cards in the pool; a session of up to 15 (cap 15) |
| 2 | about 0 due (cards graded Again or Hard on day 1 only) | **L02** Names and "I am": introduce yourself, ask a name, use *soy* and *eres*. 9 phrases, 5-line dialogue. | 4 lesson cards; up to 15 |
| 3 | the day-1 cohort (up to 15) | **L03** Where are you from?: where someone is from, which part of Mexico, *usted* once. 14 phrases, 5-line dialogue. | 5 lesson cards; up to 15 |
| 4 | the day-2 cohort (up to 15) | **L04** Numbers and age: numbers 0 to 20 and tens to 50, age with *tener*, a phone number. **28 phrases**, the most of any lesson in the first five **(unsure whether it fits in 18 minutes; the data has no timing)**. 5-line dialogue. | 6 lesson cards; whatever is left |
| 5 | the day-3 cohort (up to 15) | **L05** Surviving a conversation: ask someone to repeat, slow down, explain a word. 17 phrases, 5-line dialogue. | 5 lesson cards; whatever is left |

The pool of new cards runs out quickly at 15 a day: 35 older-deck cards plus the lesson cards unlocked so far (3, 4, 5, 6, 5 cards after lessons 1 to 5, 23 in all) is **58 cards** by the end of day 5, and the 15-a-day cap would use them up on day 5 (15, 15, 15, 8, 5). **(computed, not observed.)** After that, a day is review plus lesson, with no new cards until more lessons are marked done.

Each day's other facts:

- The streak counts a day when a lesson is marked done (Mark lesson done calls the streak update); other activity counts too **(unsure which; not traced)**.
- The Review tab also offers extras that are **not** in the Today plan: Repair weak spots, Shadowing booth, Conjugation, Listening dialogues, Stories, Lessons. Nothing in the app asks a beginner to use them in the first five days. **(unsure which the author intended for days 1 to 5.)**
- More tab: Arena (quick games), Codex (the 26-week plan), Cantina (slang, sayings), Audio check, Settings, Help (tour), Replay intro.

## Not covered here

- Lessons 6 to 10 (ordering food, family, time and days, work and where you live, where is it), and the 26-week Codex plan, which is organised by weeks, not days.
- How long a real beginner takes. There is no usage data in the repo.
- Whether the recordings sound right: `docs/AUDIO-SPOTCHECK.md` says no person has listened to them yet. The Audio check screen (More) exists to do that.
