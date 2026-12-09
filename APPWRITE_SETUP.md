# Appwrite Cloud Free setup for AngolKaland

AngolKaland uses Appwrite Cloud Free for real email/password accounts, password recovery, and progress sync across devices. The application does not use Appwrite API keys, paid add-ons, or a separate database.

## 1. Create the free project
1. Open https://cloud.appwrite.io/console
2. Create an Appwrite account or sign in.
3. Create a project named **AngolKaland** on the **Free** plan.
4. Choose the **Sydney** region.

## 2. Add the website platforms
In the project, choose **Add platform → Web app**. Add each hostname separately:
- `yeoldmutantcarp.github.io`
- `angolkaland.vercel.app`
- `localhost` (only needed for local development)

These hostnames allow the two published websites to connect to the same Appwrite project.

## 3. Copy the Project ID into GitHub
1. Open **Settings** in the Appwrite project.
2. Copy the **Project ID**.
3. Open `src/config.js` in the AngolKaland GitHub repository.
4. Replace the empty value in `APPWRITE_PROJECT_ID` with the Project ID. Keep the quotation marks.
5. Commit the change to the `main` branch.

The Appwrite endpoint is already configured as `https://syd.cloud.appwrite.io/v1`.

## 4. Test it
After GitHub Pages and Vercel finish rebuilding:
1. Open either site.
2. Choose **Belépés → Regisztráció** (Sign in → Register).
3. Create a test account with an email address you control.
4. Sign in on the other website with the same account.
5. Complete a lesson on one site and reload the other site to check that progress syncs.

## Privacy and limits
- Appwrite Auth securely handles passwords; AngolKaland never stores password values in its own database.
- Cross-device progress uses the current user's private Appwrite account preferences. No project API key or service-role secret is exposed in the website.
- Account preferences have a 64 KB maximum size.
- Password recovery uses Appwrite's email code flow.
- Appwrite Cloud Free has usage caps and a two-project limit per account. Free projects can pause after seven days of inactivity. If a free-plan quota is reached, affected features may pause until the limit resets; a paid upgrade is not required by AngolKaland.

Do not add a payment method or select a paid plan for this setup.
