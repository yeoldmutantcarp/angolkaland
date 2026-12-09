# AngolKaland — Art Nouveau English Adventure 🇭🇺🇬🇧

A Hungarian-first, responsive English-learning application with a turn-of-the-century Art Nouveau look.

## Curriculum
- **105 practical courses** arranged in ten gradually advancing tracks, from A1 foundations through B2+ communication.
- **315 lessons**, **1,890 phrase cards**, **1,260 guided dialogue turns** and **1,260 practice prompts**.
- The topics include introductions, family, shopping, travel, transport, accommodation, appointments, pharmacy conversations, phone calls, friendships, storytelling, opinions, work, customer service, negotiation, media, technology and advanced conversational fluency.
- Each course has vocabulary, four-question quizzes and four-turn interactive conversation practice in each of its three lessons.
- Learners can hear English with device speech playback. Browsers that support speech recognition can fill the reply box from the microphone; typing is always available.
- Sentence builder has Undo, Clear, duplicate-word handling and punctuation-aware checking.
- Track completion requires all lessons in a track to pass both quiz and conversation practice, at least 80% accuracy, and practice on two separate days. Earlier courses remain open for revision.

## Checks
Run `npm install`, then `npm run verify`. The curriculum checker verifies course/lesson/phrase/dialogue structure; Node's test runner covers sentence undo, reset, answer matching and progression gates; Vite builds the production app.

## Real accounts and cross-device progress sync
AngolKaland uses Firebase Authentication (email and password) and Cloud Firestore for accounts and each learner's private progress document. The app remains in guest mode until Firebase is configured. Follow the complete no-cost setup guide in [FIREBASE_SETUP.md](./FIREBASE_SETUP.md).

1. Create a Firebase project on the no-cost Spark plan and register a Web app.
2. In Firebase Console > Authentication > Sign-in method, enable Email/Password.
3. Create a Cloud Firestore database in production mode.
4. Publish the rules in [firestore.rules](./firestore.rules). Each signed-in learner can read and write only their own `users/<uid>` document.
5. Copy `apiKey`, `authDomain`, `projectId`, and `appId` into `src/config.js`. These are public web config values; never put a service-account private key in browser code.
6. Add `yeoldmutantcarp.github.io` and `angolkaland.vercel.app` to Authentication > Settings > Authorized domains.

The web SDK is pinned to Firebase JavaScript SDK 13.4.0. The Firebase Spark plan includes no-cost Authentication usage within published quotas. See Firebase's current pricing and limits before a large public launch.

Without Firebase configuration, sign-in and cloud sync remain unavailable; learning progress is saved in the current browser.

## Deployment
- Public repository: https://github.com/yeoldmutantcarp/angolkaland
- GitHub Pages: https://yeoldmutantcarp.github.io/angolkaland/
- Vercel: https://angolkaland.vercel.app

CEFR labels are teaching signposts, not formal certifications. Completing an app cannot guarantee fluency; learners should also use English with real people.
