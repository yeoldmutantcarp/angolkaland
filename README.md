# AngolKaland 🇭🇺🇬🇧

A Hungarian-first English-learning app for adults who want calm, practical English lessons.

## Current project status

The current application source is provided as the **AngolKaland.zip** package in the project conversation. The full source package has not yet been committed into this GitHub repository, and no public production deployment is configured.

## Included in the source package

- Responsive React application for phones, tablets and computers.
- 32 activities using 14 game formats across 24 practical English skills.
- Eight gradual stages from preparatory English through B2-level material.
- XP, achievements, learner profile and saved learning state.
- Supabase email/password authentication integration and PostgreSQL Row Level Security migration.
- Installable PWA shell, offline-friendly lesson caching and optional speech playback.

## Backend setup required for real accounts

Before real accounts and cross-device progress can work, create a **dedicated Supabase project**, run the migration in `AngolKaland/supabase/migrations/`, and set these frontend environment variables in the hosting provider:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_PUBLISHABLE_KEY`

Never put a Supabase service-role key in browser code. The SQL migration applies ownership-based Row Level Security and keeps XP awarding server-side.

## Patient learning progression

XP alone does not advance a learner. Each level also requires demonstrated skill mastery: at least three attempts, practice on two different days, at least 12 answered questions and 80% accuracy. Earlier lessons remain available for revision, with no countdown timer pushing the learner forward.

CEFR labels are approximate learning signposts, not formal certification.
