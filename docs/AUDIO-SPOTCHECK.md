# Audio spot-check (MACHINE-GENERATED, UNVERIFIED)

Curriculum v0.2.0, `audio_script.csv` (250 lines). Every file in `app/audio/` was synthesized with Piper (es_MX voices) and has **not** been listened to by a person. The Whisper "screen" (faster-whisper small) is only a rough proxy: it often writes numbers as digits and hallucinates on one-word clips, so a low score does not prove the audio is bad, and a high score does not prove it is right.

Each shipped line is a normal file (`app/audio/<id>.mp3`) and a slow file (`app/audio/slow/<id>.mp3`). Listen to both. Scores and transcripts below are for the file that ships (the fallback render for fallback lines).

The screen still flags **21 lines**, more than fit in 15, so the first list holds the two phone-number lines you asked for plus 13 shipped flagged lines, and the other 8 flagged lines follow. Together the two lists cover every line still flagged.

## The 15 lines to check first

Lines 1 and 2 are the phone number (duplicate rows 5 and 6). The screen did **not** flag them: Whisper wrote the second one as digits, all ten correct, which is why its score is low. Listen for ten digits in order.

1. L04_dialogue_04 — "¿Cuál es tu número de teléfono?" — male voice
   - normal 1 "¿Cuál es tu número de teléfono?"; slow 1 "¿Cuál es tu número de teléfono?"
2. L04_dialogue_05 — "Cinco, cinco, tres, cero, ocho, nueve, uno, dos, tres, cuatro." — male voice
   - normal 0.25 "5, 5, 3, 0, 8, 9, 1, 2, 3, 4"; slow 0.25 "5, 5, 3, 0, 8, 9, 1, 2, 3, 4"
3. L03_phrase_03 — "Él es de... / Ella es de..." — **FALLBACK VOICE** (male line spoken by the female voice)
   - normal 0.29 **flagged** "LSD y LSD."; slow 0.29 **flagged** "lsd y lsd"
4. L02_phrase_07 — "Sí" — **FALLBACK VOICE** (male line spoken by the female voice)
   - normal 0.33 **flagged** "¡Ciel!"; slow 0.33 **flagged** "¡Ciel!"
5. L07_phrase_07 — "tu / tus" — **FALLBACK VOICE** (male line spoken by the female voice)
   - normal 0.33 **flagged** "¡Doltos!"; slow 0.5 **flagged** "¡Tortos!"
6. L04_phrase_17 — "dieciséis" — **FALLBACK VOICE** (male line spoken by the female voice)
   - normal 0.33 **flagged** "ICC"; slow 0.53 **flagged** "y así seis"
7. L01_phrase_01 — "Hola" — **FALLBACK VOICE** (male line spoken by the female voice)
   - normal 0 **flagged** "$"; slow 0.75 "¡Tola!"
8. L06_phrase_07 — "agua" — **FALLBACK VOICE** (male line spoken by the female voice)
   - normal 0.75 "¡Egua!"; slow 0.4 **flagged** "¡Débuah!"
9. L04_phrase_15 — "catorce" — **FALLBACK VOICE** (male line spoken by the female voice)
   - normal 0.92 "Atorce."; slow 0.46 **flagged** "¡A tosy!"
10. L03_phrase_11 — "Veracruz" — **FALLBACK VOICE** (male line spoken by the female voice)
   - normal 1 "Veracruz"; slow 0.42 **flagged** "de la cross."
11. L02_phrase_06 — "Eres..." — female voice
   - normal 0.22 **flagged** "It is."; slow 0.22 **flagged** "It is."
12. L04_phrase_16 — "quince" — female voice
   - normal 0.5 **flagged** "¡Crinse!"; slow 0.5 **flagged** "¡Clinse!"
13. L04_phrase_14 — "trece" — female voice
   - normal 0.4 **flagged** "¡Presa!"; slow 0 "13"
14. L04_phrase_04 — "tres" — female voice
   - normal 0 "3"; slow 0.22 **flagged** "¡Peliz!"
15. L04_phrase_02 — "uno" — female voice
   - normal 0.22 **flagged** "Donald"; slow 1 "¡Uno!"

## The other 8 flagged lines

The first three ship; L08_phrase_03 and L04_listen_02 have the right words with numbers written as digits. The other five are male dialogue/listening lines with **no recording**; their generated files are only in the local, untracked `build/audio-normal/`.

16. L08_phrase_03 — "Son las dos / tres / cuatro..." — **FALLBACK VOICE** (male line spoken by the female voice)
   - normal 0.56 **flagged** "Son las 2, 3, 4."; slow 0.56 **flagged** "Son las 2, 3, 4."
17. L04_phrase_12 — "once" — female voice
   - normal 0.57 **flagged** "Ose."; slow 0.67 "¡Bonse!"
18. L04_listen_02 — "Tengo treinta y cinco años." — female voice
   - normal 0.56 **flagged** "Tengo 35 años."; slow 0.56 **flagged** "Tengo 35 años."
19. L02_dialogue_05 — "Sí, soy nuevo." — not shipped (device speech)
   - normal 0.64 "Si, soy Gremel."; slow 0.52 **flagged** "¡Sí, son horrible!"
20. L04_dialogue_02 — "Tengo treinta y cuatro años. ¿Y tú?" — not shipped (device speech)
   - normal 0.6 "Tengo 34 años y to-"; slow 0.58 **flagged** "Tengo 34 años y esto..."
21. L04_dialogue_03 — "Tengo cuarenta y dos." — not shipped (device speech)
   - normal 0.43 **flagged** "Tengo 42"; slow 0.43 **flagged** "Tengo 42"
22. L05_dialogue_04 — "Ah, sí. Gracias." — not shipped (device speech)
   - normal 0.54 **flagged** "¡Ah, sí, pues sí!"; slow 1 "Ah, si, gracias."
23. L05_listen_01 — "Gracias. ... Con gusto." — not shipped (device speech)
   - normal 0.86 "Gracias.  Buen gusto."; slow 0.52 **flagged** "¡Pero así es!  ¡Pon Pulse Tom!"

## All 42 fallback-voice lines (male line, female voice)

The male voice (ald) failed the screen on these word/phrase items, so they were rendered with claude-high (`fallbackVoice: true` in `app/audio/manifest-meta.json`). The voice differs from the other male lines. **flagged** = still flagged after the re-render (also listed above).

- [FALLBACK] L01_phrase_01 — Hola — **flagged**
- [FALLBACK] L01_phrase_05 — ¿Cómo estás?
- [FALLBACK] L02_phrase_01 — Me llamo...
- [FALLBACK] L02_phrase_05 — Soy...
- [FALLBACK] L02_phrase_07 — Sí — **flagged**
- [FALLBACK] L02_phrase_09 — nuevo / nueva
- [FALLBACK] L03_phrase_03 — Él es de... / Ella es de... — **flagged**
- [FALLBACK] L03_phrase_11 — Veracruz — **flagged**
- [FALLBACK] L03_phrase_13 — Guanajuato
- [FALLBACK] L04_phrase_01 — cero
- [FALLBACK] L04_phrase_05 — cuatro
- [FALLBACK] L04_phrase_07 — seis
- [FALLBACK] L04_phrase_09 — ocho
- [FALLBACK] L04_phrase_11 — diez
- [FALLBACK] L04_phrase_13 — doce
- [FALLBACK] L04_phrase_15 — catorce — **flagged**
- [FALLBACK] L04_phrase_17 — dieciséis — **flagged**
- [FALLBACK] L04_phrase_21 — veinte
- [FALLBACK] L04_phrase_27 — Tiene... años
- [FALLBACK] L05_phrase_01 — Por favor
- [FALLBACK] L05_phrase_03 — De nada
- [FALLBACK] L05_phrase_05 — Perdón
- [FALLBACK] L05_phrase_17 — venir
- [FALLBACK] L06_phrase_01 — Quiero...
- [FALLBACK] L06_phrase_07 — agua — **flagged**
- [FALLBACK] L07_phrase_01 — mi familia
- [FALLBACK] L07_phrase_03 — mi hijo / mi hija
- [FALLBACK] L07_phrase_07 — tu / tus — **flagged**
- [FALLBACK] L08_phrase_03 — Son las dos / tres / cuatro... — **flagged**
- [FALLBACK] L08_phrase_05 — y cuarto
- [FALLBACK] L08_phrase_07 — ¿A qué hora es...?
- [FALLBACK] L08_phrase_11 — martes
- [FALLBACK] L08_phrase_13 — jueves
- [FALLBACK] L08_phrase_15 — sábado
- [FALLBACK] L08_phrase_19 — ¿Qué día es hoy?
- [FALLBACK] L09_phrase_01 — trabajo / trabajas / trabaja
- [FALLBACK] L09_phrase_05 — Trabajo en...
- [FALLBACK] L09_phrase_13 — mucho / poco
- [FALLBACK] L09_phrase_15 — grande
- [FALLBACK] L10_phrase_09 — aquí / allá
- [FALLBACK] L10_phrase_11 — el baño
- [FALLBACK] L10_phrase_13 — la farmacia

## Duplicate texts: decisions applied

A manifest maps a text to one file, so one row is kept for each of the 15 duplicated texts (`tools/audio/duplicates.json`). Rule: the dialogue row, else the phrase row. Every use of the text plays the kept file.

- Bien, gracias. ¿Y tú? — kept L01_dialogue_02, dropped L01_phrase_06
- ¿Cómo te llamas? — kept L02_phrase_02, dropped L02_listen_03
- ¿De dónde es usted? — kept L03_phrase_14, dropped L03_listen_03
- ¿De qué parte de México? — kept L03_dialogue_03, dropped L03_phrase_07
- Cinco, cinco, tres, cero, ocho, nueve, uno, dos, tres, cuatro. — kept L04_dialogue_05, dropped L04_listen_03
- ¿Cuál es tu número de teléfono? — kept L04_dialogue_04, dropped L04_phrase_28
- ¿Puedes repetir, por favor? — kept L05_phrase_08, dropped L05_listen_03
- ¿Algo más? — kept L06_dialogue_05, dropped L06_phrase_16
- ¿Con todo? — kept L06_dialogue_03, dropped L06_phrase_19
- ¿Cómo se llaman? — kept L07_dialogue_03, dropped L07_phrase_14
- ¿Cuántos años tienen? — kept L07_dialogue_05, dropped L07_phrase_15
- ¿Qué día es mañana? — kept L08_dialogue_03, dropped L08_phrase_20
- ¿Dónde vives? — kept L09_dialogue_04, dropped L09_phrase_06
- Con gusto. — kept L05_dialogue_05, dropped L10_dialogue_06
- ¿Está lejos? — kept L10_dialogue_03, dropped L10_phrase_15

## Coverage

Lesson items with a matching recording right now: new language 164 of 164, dialogue 52 of 56 (a recording in the speaker's own voice), listening 29 of 30, recall 29 of 60. The rest use device speech. **None of the app's 144 older built-in dialogue lines** match a recording: the recorded script covers the lessons, not those dialogues.
