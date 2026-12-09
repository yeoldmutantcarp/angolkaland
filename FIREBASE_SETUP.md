# Firebase setup for AngolKaland

Firebase Authentication and Cloud Firestore can run on Firebase's no-cost Spark plan within its current quotas. AngolKaland uses email/password authentication only; it does not use SMS authentication.

## 1. Create the Firebase project
Open https://console.firebase.google.com/ and create a project named **AngolKaland**. Choose the no-cost Spark plan. Google Analytics is optional and can be turned off.

## 2. Register the website
In Project Overview, add a **Web** app. Give it the nickname **AngolKaland Website**. Copy the Firebase configuration object shown after registration.

## 3. Turn on email and password accounts
Open **Build → Authentication → Get started → Sign-in method**. Enable **Email/Password** and save.

## 4. Create the progress database
Open **Build → Firestore Database → Create database**. Choose **Production mode** and select a nearby region. In the **Rules** tab, replace the rules with the contents of `firestore.rules` in this repository and click **Publish**.

These rules make each learner's document private to that signed-in account. Do not replace them with public read/write rules.

## 5. Add the web configuration
Open **Project settings → General → Your apps → SDK setup and configuration → Config**. Copy these four values into `src/config.js`:
- `apiKey`
- `authDomain`
- `projectId`
- `appId`

The Firebase web config is intended for a browser client. Never paste a service-account JSON file, private key, or Admin SDK key into this project.

## 6. Allow the two site addresses
In **Authentication → Settings → Authorized domains**, add:
- `yeoldmutantcarp.github.io`
- `angolkaland.vercel.app`

After the configuration is committed to the repository and the two sites rebuild, create an account on either site. Sign-in uses the same Firebase account on both.

## 7. Password recovery
The login dialog includes **Forgot password?**. Firebase sends the password reset email to the address entered in the sign-in form.
