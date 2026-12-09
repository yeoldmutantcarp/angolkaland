# AngolKaland 🇭🇺🇬🇧

A responsive, Hungarian-first English-learning PWA. The public GitHub Pages version is a multi-file JavaScript application, not a single HTML demo.

## Included
- 32 activities across 14 game formats and 8 gradual learning stages (A1 to B2+ signposts).
- Hungarian instructions, English listening through device speech, word choice, spelling and sentence-order games.
- XP, local progress, skill-stage tracking and a patient progression gate: at least 3 sessions, 2 different days, 12 answers and 80% accuracy.
- Mobile/desktop layout and an installable PWA shell.
- Supabase email/password accounts and cloud progress integration, ready to connect.

## Public site
GitHub Pages URL: https://yeoldmutantcarp.github.io/angolkaland/

## Connect real accounts
1. Create a **dedicated Supabase project** for AngolKaland.
2. Run `supabase/schema.sql` in its SQL Editor.
3. Add your Project URL and publishable key to `src/config.js` (never use a service-role key in browser code).
4. In Supabase Auth settings set the Site URL and allowed redirect URL to the GitHub Pages address.
5. Commit the updated config. The app will show email registration/login and synchronise learner progress.

Without those keys, the public site stays in guest mode and saves progress only in that browser on that device. This avoids pretending local storage is a real account system.

CEFR levels are friendly learning signposts, not formal certification. Learners can always revisit earlier activities.