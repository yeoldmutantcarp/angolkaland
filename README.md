# AngolKaland — Art Nouveau English Adventure 🇭🇺🇬🇧

A Hungarian-first, responsive English-learning application with a turn-of-the-century Art Nouveau look.

## Curriculum
- **105 practical courses** arranged in ten gradually advancing tracks, from A1 foundations through B2+ communication.
- **315 lessons**, **1,890 phrase cards**, **1,260 guided dialogue turns** and **1,260 practice prompts**.
- Topics include introductions, family, shopping, travel, transport, accommodation, appointments, pharmacy conversations, phone calls, friendships, storytelling, opinions, work, customer service, negotiation, media, technology and advanced conversational fluency.
- Each course has vocabulary, four-question quizzes and four-turn interactive conversation practice in each of its three lessons.
- Learners can hear English with device speech playback. Browsers that support speech recognition can fill the reply box from the microphone; typing is always available.
- Sentence builder includes Undo, Clear, duplicate-word handling and punctuation-aware checking.
- Track completion requires all lessons in a track to pass both quiz and conversation practice, at least 80% accuracy, and practice on two separate days.

## Accounts and progress sync — Appwrite Cloud Free
AngolKaland uses Appwrite Cloud for email/password accounts, secure authentication, password recovery, and cross-device progress sync. It uses the Appwrite Account Preferences API for each learner's progress, so no database or server API key is needed.

1. Create one Appwrite Cloud project on the **Free** plan. Choose the Sydney region.
2. Add a **Web platform** in Appwrite with these hostnames:
   - `yeoldmutantcarp.github.io`
   - `angolkaland.vercel.app`
   - `localhost` (for local development)
3. Copy the Appwrite Project ID from **Settings**.
4. Paste it into `APPWRITE_PROJECT_ID` in `src/config.js`. The endpoint is already set to the Sydney region.
5. Commit the change. GitHub Pages and Vercel will rebuild from the repository.

The SDK is loaded from jsDelivr and pinned to Appwrite Web SDK 29.0.0. Passwords are handled by Appwrite Auth (Argon2); they are not stored by this application. Learning progress is stored in the signed-in user's private account preferences (64 KB maximum). Password recovery uses Appwrite's email code flow.

**Free-plan limits:** Appwrite's Free plan has published usage caps and a two-project limit per account. Free projects can pause after seven days of inactivity, and features can be restricted when usage limits are reached. There is no paid feature requirement in this app; do not upgrade or enable paid add-ons to use it. See [Appwrite Free plan details](https://appwrite.io/docs/advanced/billing/free).

Without an Appwrite Project ID, the full curriculum remains usable in guest mode and progress is saved in the current browser.

## Checks
Run `npm install`, then `npm run verify`. The curriculum checker verifies course/lesson/phrase/dialogue structure; Node's test runner covers sentence undo, reset, answer matching and progression gates; Vite builds the production app.

## Deployment
- Public repository: https://github.com/yeoldmutantcarp/angolkaland
- GitHub Pages: https://yeoldmutantcarp.github.io/angolkaland/
- Vercel: https://angolkaland.vercel.app

CEFR labels are teaching signposts, not formal certifications. Completing an app cannot guarantee fluency; learners should also use English with real people.

## Vercel deployment

The `angolkaland` Vercel project is connected to this GitHub repository. Its production build uses Vite (`npm run build`) and publishes the `dist` directory.
