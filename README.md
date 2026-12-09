# AngolKaland — Art Nouveau English Adventure 🇭🇺🇬🇧

A Hungarian-first, responsive English-learning application with a turn-of-the-century Art Nouveau look.

## Curriculum
- **105 practical courses** arranged in ten gradually advancing tracks, from A1 foundations through B2+ communication.
- **315 lessons**, **1,890 phrase cards**, **1,260 guided dialogue turns** and **1,260 practice prompts**.
- The topics include introductions, family, shopping, travel, transport, accommodation, appointments, pharmacy conversations, phone calls, friendships, storytelling, opinions, work, customer service, negotiation, media, technology and advanced conversational fluency.
- Each course has vocabulary, four-question quizzes and four-turn interactive conversation practice in each of its three lessons.
- Learners can hear English with device speech playback. Browsers that support speech recognition can fill the reply box from the microphone; typing is always available.
- Sentence builder has Undo, Clear, duplicate-word handling and punctuation-aware checking.
- Track completion requires all 30 lessons in its courses to pass both quiz and conversation practice, at least 80% accuracy across 120 questions (or the track's actual question count), and practice on two separate days. Earlier courses remain open for revision.

## Checks
Run `npm install`, then `npm run verify`. The curriculum checker verifies course/lesson/phrase/dialogue structure and the substantive curriculum source line count; Node's test runner covers sentence undo, reset, answer matching and progression gates; Vite builds the production app.

## Real accounts and cross-device sync
The current deployment remains guest-mode until a dedicated Supabase project is configured. Create the project, run `supabase/schema.sql`, then put the project's URL and publishable key in `src/config.js`. Never place a service-role key in browser code. Configure the Supabase Auth Site URL and allowed redirect URL to the deployed domain.

Without those keys, points and progress are saved only in the current browser and device. The application does not claim this is a cloud account.

## Deployment
- Public repository: https://github.com/yeoldmutantcarp/angolkaland
- Current Vercel URL: https://angolkaland.vercel.app
- GitHub Pages is not yet enabled for this repository; the Actions workflow is present, but repository permissions prevent the workflow from creating the Pages site automatically.

CEFR labels are teaching signposts, not formal certifications. Completing an app cannot guarantee fluency; learners should also use English with real people.
