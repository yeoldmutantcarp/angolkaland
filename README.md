# AngolKaland 🇭🇺🇬🇧

A Hungarian-first English-learning app built with React, Vite and Supabase.

## Source code

The complete application source is in [AngolKaland-source.zip](./AngolKaland-source.zip). Extract it, then follow the setup in `AngolKaland/README.md`.

## Included

- Responsive React app for phone, tablet and desktop.
- 32 activities in 14 game formats, across 24 skills.
- Eight gradual stages from preparatory English through B2-level material.
- XP, achievements and saved learner progress.
- Supabase email/password authentication and PostgreSQL Row Level Security migration.
- Installable app shell and optional browser speech playback.

## Important: connect the backend before using real accounts

Create a **dedicated Supabase project**, run the SQL migration in `AngolKaland/supabase/migrations/`, and configure these frontend environment variables in your hosting provider:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Never use a Supabase service-role key in browser code. See the bundled README for full setup instructions.

## Learning progression

XP alone does not unlock harder content. Learners also need at least three attempts on a skill, practice across two separate days, 12 or more answered questions and at least 80% accuracy. Earlier lessons remain available for revision.

The CEFR labels are learning signposts, not formal certification.
