// Visitor accounts: sign in with Google, Apple, email or phone, keep favourites in sync,
// and let visitors add bhajans, which a moderator approves.
import {firebaseConfig, moderators, providers} from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
// Firebase knows accounts by email, so a username is stored as an address that can never receive mail.
const USERNAME_DOMAIN = "@username.bhajansangrah.invalid";
const UID_KEY = "bhajansangrah_account"; // account the favourites on this device belong to
const UNSAVED_KEY = "bhajansangrah_unsaved"; // set while a change has not reached the account
const $ = id => document.getElementById(id);
const local = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* storage blocked */ } }
};
const MESSAGES = {
  "auth/invalid-credential": "The name or password is not correct. New here? Press Create account.",
  "auth/user-not-found": "No account uses this name yet. Press Create account.",
  "auth/wrong-password": "The name or password is not correct.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/email-already-in-use": "This name is already taken. If it is yours, press Sign in. If not, choose another.",
  "app/bad-username": "A username needs 3 to 30 English letters or numbers. It may also contain . _ and -",
  "app/no-reset": "A username account has no email, so its password cannot be reset. If you signed up with an email, type that instead.",
  "auth/weak-password": "Please use a longer password, at least 6 characters.",
  "auth/password-does-not-meet-requirements": "Please choose a stronger password.",
  "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups and try again.",
  "auth/popup-closed-by-user": "Sign-in was cancelled.",
  "auth/cancelled-popup-request": "Sign-in was cancelled.",
  "auth/account-exists-with-different-credential": "You already use this email with another sign-in method. Please use that one.",
  "auth/invalid-phone-number": "Please enter the full number with country code, for example +977 9812345678.",
  "auth/invalid-verification-code": "That code is not correct.",
  "auth/code-expired": "That code has expired. Please ask for a new one.",
  "auth/too-many-requests": "Too many attempts. Please wait a while and try again.",
  "auth/network-request-failed": "No internet connection. Please try again.",
  "auth/user-disabled": "This account has been disabled.",
  "auth/requires-recent-login": "For safety, please log out, sign in again, and then delete the account."
};

if (firebaseConfig.apiKey) {
  start().catch(error => console.error("Accounts could not be loaded", error));
}

async function start() {
  const [{initializeApp}, A, F] = await Promise.all(
    ["app", "auth", "firestore-lite"].map(name => import(`${SDK}firebase-${name}.js`)));
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  const store = F.getFirestore(app);
  auth.useDeviceLanguage();

  const say = text => { $("accountMessage").textContent = text; };
  const run = async (button, action, tell = say) => {
    button.disabled = true;
    tell("");
    try {
      await action();
    } catch (error) {
      if (!MESSAGES[error.code]) console.error(error);
      tell(MESSAGES[error.code] || "Something went wrong. Please try again.");
    } finally {
      button.disabled = false;
    }
  };

  // ---------- Favourites ----------
  const record = uid => F.doc(store, "users", uid);
  let saving = Promise.resolve();
  function save(uid) {
    local.set(UNSAVED_KEY, "1");
    const favorites = window.bhajanFavorites.list();
    saving = saving.then(async () => {
      try {
        await F.setDoc(record(uid), {favorites});
        local.remove(UNSAVED_KEY);
      } catch (error) {
        console.error("Favourites could not be saved", error); // retried on the next visit
      }
    });
    return saving;
  }
  async function sync(uid) {
    const owner = local.get(UID_KEY);
    if (owner === uid && local.get(UNSAVED_KEY)) return save(uid);
    const saved = await F.getDoc(record(uid));
    if (auth.currentUser?.uid !== uid) return;
    const cloud = saved.exists() ? saved.data().favorites : [];
    if (owner) {
      window.bhajanFavorites.replace(cloud);
    } else { // first sign-in on this device: keep what was chosen before signing in
      window.bhajanFavorites.replace([...new Set([...cloud, ...window.bhajanFavorites.list()])]);
    }
    local.set(UID_KEY, uid);
    if (!owner) await save(uid);
  }
  function forgetDevice() {
    local.remove(UID_KEY);
    local.remove(UNSAVED_KEY);
    window.bhajanFavorites.replace([]);
  }
  document.addEventListener("favoriteschanged", () => {
    if (auth.currentUser) save(auth.currentUser.uid);
  });

  // ---------- Bhajans added by visitors ----------
  const submissions = F.collection(store, "submissions");
  const FIELDS = ["title", "title_en", "deity", "author", "category", "language", "lyrics"];
  const STATUS = {pending: "Waiting for approval", approved: "Published", rejected: "Not accepted"};
  const find = async (field, value) =>
    (await F.getDocs(F.query(submissions, F.where(field, "==", value)))).docs;

  async function loadCommunity() {
    const docs = await find("status", "approved");
    window.bhajanCommunity.show(docs.map(entry => ({...entry.data(), slug: `community-${entry.id}`})));
  }
  function entryBox(entry, status, buttons) {
    const data = entry.data();
    const box = document.createElement("details");
    const title = document.createElement("summary");
    title.textContent = status ? `${data.title} (${status})` : data.title;
    const info = document.createElement("p");
    info.className = "muted";
    info.textContent = [data.title_en, data.deity, data.category, data.language, data.author].filter(Boolean).join(" · ");
    const lyrics = document.createElement("div");
    lyrics.className = "lyrics";
    lyrics.textContent = data.lyrics;
    const actions = document.createElement("div");
    actions.className = "card-actions";
    for (const [text, action] of buttons) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "small-btn";
      button.textContent = text;
      button.addEventListener("click", () => run(button, async () => {
        if (await action() === false) return;
        await Promise.all([loadLists(), loadCommunity()]);
      }));
      actions.append(button);
    }
    box.append(title, info, lyrics, actions);
    return box;
  }
  function fill(list, boxes, emptyText) {
    list.replaceChildren(...boxes);
    if (!boxes.length) list.textContent = emptyText;
  }
  async function loadLists() {
    const uid = auth.currentUser.uid;
    const remove = entry => ["Delete", () =>
      confirm("Delete this bhajan permanently?") && F.deleteDoc(entry.ref)];
    const mine = await find("uid", uid);
    fill($("myList"), mine.map(entry => entryBox(entry, STATUS[entry.data().status], [remove(entry)])),
      "Nothing yet.");
    const isModerator = moderators.includes(uid);
    $("reviewSection").hidden = !isModerator;
    if (!isModerator) return;
    const decide = (entry, status) => () => F.updateDoc(entry.ref, {status});
    fill($("reviewList"), (await find("status", "pending")).map(entry => entryBox(entry, "", [
      ["Approve", decide(entry, "approved")], ["Do not accept", decide(entry, "rejected")]])), "Nothing to check.");
  }
  let submitAfterSignIn = false;
  function openSubmit() {
    submitAfterSignIn = !auth.currentUser;
    if (submitAfterSignIn) {
      say("Please sign in first. Then you can add your bhajan.");
      $("accountDialog").showModal();
      return;
    }
    $("accountDialog").close();
    $("submitMessage").textContent = "";
    $("submitDialog").showModal();
  }
  $("submitOpen").addEventListener("click", openSubmit);
  $("submitFromAccount").addEventListener("click", openSubmit);
  $("accountDialog").addEventListener("close", () => { submitAfterSignIn = false; });
  $("submitForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const sayHere = text => { $("submitMessage").textContent = text; };
    run($("submitSend"), async () => {
      const item = Object.fromEntries(FIELDS.map(name => [name, form.elements[name].value.trim()]));
      if (!item.title || !item.lyrics) return sayHere("Please write the title and the lyrics.");
      item.deity = item.deity || "Other";
      await F.addDoc(submissions, {...item, uid: auth.currentUser.uid, status: "pending",
        createdAt: F.serverTimestamp()});
      form.reset();
      sayHere("Thank you! Your bhajan was sent and will appear after it is checked.");
    }, sayHere);
  });
  loadCommunity().catch(error => console.error("Visitors' bhajans could not be loaded", error));

  // ---------- Screens ----------
  document.querySelectorAll("[data-provider]").forEach(part => {
    // Google and Apple refuse sign-in windows inside apps like ours; phone needs a browser check.
    const worksHere = !window.BhajanApp || part.dataset.provider === "email";
    part.hidden = !worksHere || !providers.includes(part.dataset.provider);
  });
  A.onAuthStateChanged(auth, user => {
    $("accountOpen").hidden = false;
    $("submitOpen").hidden = false;
    $("signOutTop").hidden = !user;
    $("accountOpen").textContent = user ? "Account" : "Sign in";
    $("signedOut").hidden = Boolean(user);
    $("signedIn").hidden = !user;
    if (!user) {
      $("submitDialog").close();
      return;
    }
    $("accountName").textContent = user.displayName || user.email?.replace(USERNAME_DOMAIN, "")
      || user.phoneNumber || "Signed in";
    sync(user.uid).catch(error => console.error("Favourites could not be loaded", error));
    if (submitAfterSignIn) openSubmit();
  });
  $("accountOpen").addEventListener("click", () => {
    say("");
    $("accountDialog").showModal();
    if (auth.currentUser) {
      loadLists().catch(error => {
        console.error(error);
        say("Your bhajans could not be loaded. Please try again.");
      });
    }
  });

  // ---------- Google and Apple ----------
  $("googleSignIn").addEventListener("click", event => run(event.currentTarget,
    () => A.signInWithPopup(auth, new A.GoogleAuthProvider())));
  $("appleSignIn").addEventListener("click", event => run(event.currentTarget, () => {
    const apple = new A.OAuthProvider("apple.com");
    apple.addScope("email");
    apple.addScope("name");
    return A.signInWithPopup(auth, apple);
  }));

  // ---------- Email ----------
  const emailForm = $("emailForm");
  const isEmail = () => emailForm.elements.email.value.includes("@");
  const email = () => {
    const name = emailForm.elements.email.value.trim();
    if (isEmail()) return name;
    if (!/^[a-z0-9](?:[._-]?[a-z0-9]){2,29}$/i.test(name)) throw {code: "app/bad-username"};
    return name.toLowerCase() + USERNAME_DOMAIN;
  };
  const password = () => emailForm.elements.password.value;
  emailForm.addEventListener("submit", event => {
    event.preventDefault();
    run($("emailSignIn"), async () => {
      await A.signInWithEmailAndPassword(auth, email(), password());
      emailForm.reset();
    });
  });
  $("emailSignUp").addEventListener("click", event => {
    if (!emailForm.reportValidity()) return;
    run(event.currentTarget, async () => {
      const canReset = isEmail();
      const {user} = await A.createUserWithEmailAndPassword(auth, email(), password());
      emailForm.reset();
      if (!canReset) return say("Account created. Please write down your password: it cannot be reset.");
      await A.sendEmailVerification(user);
      say("Account created. Please open the link we sent to your email.");
    });
  });
  $("resetPassword").addEventListener("click", event => {
    if (!emailForm.elements.email.reportValidity()) return;
    run(event.currentTarget, async () => {
      if (!isEmail()) throw {code: "app/no-reset"};
      await A.sendPasswordResetEmail(auth, email());
      say("If this email has an account, a reset link is on its way.");
    });
  });

  // ---------- Phone ----------
  let confirmation = null;
  let verifier = null;
  $("phoneForm").addEventListener("submit", event => {
    event.preventDefault();
    const number = event.currentTarget.elements.phone.value.replace(/[\s()-]/g, "");
    run($("sendCode"), async () => {
      if (!/^\+\d{8,15}$/.test(number)) throw {code: "auth/invalid-phone-number"};
      verifier?.clear();
      $("recaptcha").replaceChildren(document.createElement("div"));
      verifier = new A.RecaptchaVerifier(auth, $("recaptcha").firstChild, {size: "invisible"});
      confirmation = await A.signInWithPhoneNumber(auth, number, verifier);
      $("codeForm").hidden = false;
      $("codeForm").elements.code.focus();
      say("We sent a code to your phone.");
    });
  });
  $("codeForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    run($("checkCode"), async () => {
      await confirmation.confirm(form.elements.code.value.trim());
      form.reset();
      form.hidden = true;
      $("phoneForm").reset();
    });
  });

  // ---------- Leaving ----------
  const signOut = event => run(event.currentTarget, async () => {
    await saving;
    if (local.get(UNSAVED_KEY)
        && !confirm("Your latest favourites are not saved to your account yet. Log out anyway?")) return;
    await A.signOut(auth);
    forgetDevice();
    say("You are logged out.");
  });
  $("signOut").addEventListener("click", signOut);
  $("signOutTop").addEventListener("click", signOut);
  $("deleteAccount").addEventListener("click", event => run(event.currentTarget, async () => {
    const user = auth.currentUser;
    // Firebase refuses to delete after 5 minutes, so check before removing any data.
    if (Date.now() - Date.parse(user.metadata.lastSignInTime) > 4 * 60 * 1000) {
      throw {code: "auth/requires-recent-login"};
    }
    if (!confirm("Delete your account, its favourites and the bhajans you added permanently?")) return;
    await saving;
    await Promise.all((await find("uid", user.uid)).map(entry => F.deleteDoc(entry.ref)));
    await F.deleteDoc(record(user.uid));
    await A.deleteUser(user);
    forgetDevice();
    await loadCommunity();
    say("Your account has been deleted.");
  }));
}
