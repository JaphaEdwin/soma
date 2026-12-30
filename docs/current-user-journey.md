# Current Soma experience

Scope: the existing static homepage, BrainHive and Game Zone. This is a code and interface review, not findings from learner interviews. The persona and emotions below are assumptions for evaluating the interface.

Persona: a parent or teacher helping a primary learner start an activity on a shared device. Their task is to find a suitable activity, let the learner play, and return to the right player’s progress.

| Stage | Touchpoint | Action / question | Assumed emotion | Friction found | Change made |
|---|---|---|---|---|---|
| Discover | Homepage | What can we use here? | Curious | Available games mixed with unsupported product claims | Centre BrainHive and Game Zone; remove future-product pitches |
| Choose | Activity cards and parent information | Is this suitable for this class? | Uncertain | Class availability and draft content hard to find | Explain P3/P4, draft P5, and Thinking Lab access for P6/P7 |
| Start | Player picker | Which bee is mine? | Hesitant | Hazel and Lucas shown even without saved players | Show saved players only; new visitors create their own bee |
| Set up | New bee dialog and class picker | What do I enter? | Cautious | Unlabelled name field, silent empty submission, duplicate player ambiguity | Label nickname, focus input, support Enter, show errors, prevent colliding profile names |
| Play | Hive and activity cards | Where do I begin? | Curious | Dense competing controls and inconsistent styling | Group activities; align type, spacing, colour and focus states |
| Return | Saved player and My Progress | Will my work be here? | Reassured if clear | Device-only storage was easy to misunderstand | Explain browser storage and clearing-data behaviour |

The first completed challenge is the likely first value moment. Choosing a player and a class are the main setup decisions. Losing browser data or selecting an unavailable activity are the clearest return risks visible in the code.

The changes prioritise finding a working activity, understanding class availability, and preserving player identity. No payment, verification or trial behaviour is added.

For hands-on review, ask a parent or teacher to open an activity for P3, create a second player, and find the first player again. Observe whether they can complete those tasks without help. Ask where they expect progress to be stored and what they think P6 can play. These are review questions, not evidence of completed research.

The site retains plain HTML, CSS and JavaScript. Shared semantic CSS variables cover colour, fonts, surfaces and borders; no Tailwind dependency is introduced into this static repository.
