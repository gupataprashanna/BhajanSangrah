# Turning on visitor accounts

Visitors can read everything without an account. An account keeps their favourites, today's jap count and daily puja the same on every device and lets them add bhajans, which you approve first. Sign-in runs on Google Firebase, so this site never sees or stores passwords.

| Method | Cost | Extra requirement |
|---|---|---|
| Google (Gmail) | Free tier | None |
| Username or email, with a password | Free tier | None |
| Phone number | Paid per SMS | Firebase Blaze plan with a billing account |
| Apple ID | Apple's yearly membership fee | Apple Developer Program membership |

The sign-in window shows all four. A method that is missing from `providers` says "Coming soon" and sends people to the name or email form. Google starts by itself: the site asks Firebase whether Google is switched on and the site address is authorised, so nothing has to be published again after step 2. In the Android app (1.16 or newer) the Google button opens `app-login.html` in the phone's browser, where people choose an account, and then returns to the app. Phone and Apple are not available in the app.

Start with Google and username/email. Add the others later. An account made with only a username has no email, so its password cannot be reset until the visitor adds an email under **Account → Password**. After opening the link in that email, they sign in with the email in place of the name.

## 1. Create the project

1. Open https://console.firebase.google.com and create a project.
2. In the project overview, add a **Web app**. Firebase shows a `firebaseConfig` block.
3. Copy `apiKey`, `authDomain`, `projectId` and `appId` into `static/js/firebase-config.js`.

## 2. Switch on Google and email

1. Open **Authentication → Sign-in method** and enable **Google** and **Email/Password**.
2. Open **Authentication → Settings → Authorized domains** and add `YOUR-USERNAME.github.io`. To test on your own computer, also add `localhost`, then open the site as http://localhost:5000.

## 3. Create the favourites database

1. Open **Firestore Database** and create a database in production mode.
2. In its **Rules** tab, replace everything with the contents of `firestore.rules`, then publish. This step keeps each person's data private, so do not skip it. Do it again whenever `firestore.rules` changes.

## 4. Make yourself the approver

1. Publish the site (step 7) and sign in on it once.
2. In Firebase, open **Authentication → Users** and copy your **User UID**.
3. Put it in `moderators` in `static/js/firebase-config.js`, and in the `isModerator` list in `firestore.rules`. Publish the rules again in Firebase, then publish the site again.

New bhajans now appear under **Account → Waiting for your approval**, and reports of mistakes under **Mistakes reported**. Nothing a visitor sends is public until you press **Approve**.

Every visit reads each approved bhajan once, and the free tier allows 50,000 reads a day. If the list grows past a few hundred, move bhajans into the main library through the admin form.

## 5. Phone number (optional, paid)

1. Upgrade the project to the Blaze plan and set a budget alert.
2. Enable **Phone** under **Sign-in method**.
3. Under **Authentication → Settings → SMS region policy**, allow only the countries you need. New projects allow none.
4. Add `"phone"` to `providers` in `static/js/firebase-config.js`.

Phone sign-in does not work on `localhost`; test it on the published site.

## 6. Apple ID (optional, paid)

1. Join the Apple Developer Program. Create a Services ID and a Sign in with Apple key.
2. Set the return URL to `https://YOUR-PROJECT-ID.firebaseapp.com/__/auth/handler`.
3. Enable **Apple** in Firebase and enter the Services ID, Team ID, key ID and private key. Never put the private key in this folder.
4. Add `"apple"` to `providers`.

Full steps: https://firebase.google.com/docs/auth/web/apple

## 7. Publish

Run `build_static.py` again, then commit and push.
