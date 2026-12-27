// Visitor accounts: sign in with Google, Apple, email or phone, keep favourites in sync,
// and let visitors add bhajans, which a moderator approves.
import {firebaseConfig, moderators, providers} from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
// Firebase knows accounts by email, so a username is stored as an address that can never receive mail.
const USERNAME_DOMAIN = "@username.bhajansangrah.invalid";
const UID_KEY = "bhajansangrah_account"; // account the favourites on this device belong to
const UNSAVED_KEY = "bhajansangrah_unsaved"; // set while a change has not reached the account
const WORSHIP_KEY = "bhajansangrah_worship"; // {uid, unsaved}: whose jap and puja are here, and which part is not in the account yet
const $ = id => document.getElementById(id);
const local = {
  get(key) { try { return localStorage.getItem(key); } catch { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); } catch { /* storage blocked */ } },
  remove(key) { try { localStorage.removeItem(key); } catch { /* storage blocked */ } }
};
const MESSAGES = {
  "auth/invalid-credential": "The name or password is not correct. If you are new, press “I am new here” below.",
  "auth/user-not-found": "The name or password is not correct. If you are new, press “I am new here” below.",
  "app/bad-password": "The password you use now is not correct.",
  "auth/wrong-password": "The name or password is not correct.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/email-already-in-use": "Someone already uses this name. Add a number or surname, for example Ram Sharma 25. If it is your account, press “I already have an account”.",
  "app/bad-name": "Please write a name with 2 to 40 letters.",
  "auth/missing-password": "Please write a password.",
  "app/no-reset": "Type the email of your account above, then press this button again. An account with only a name can be reset only if you added an email in My account.",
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
  start().catch(error => {
    console.error("Accounts could not be loaded", error);
    document.dispatchEvent(new Event("accountfailed"));
  });
}

async function start() {
  await window.bhajansReady; // on slow phones the bhajans come first, then the sign-in code
  const [{initializeApp}, A, F] = await Promise.all(
    ["app", "auth", "firestore-lite"].map(name => import(`${SDK}firebase-${name}.js`)));
  const app = initializeApp(firebaseConfig);
  const auth = A.getAuth(app);
  const store = F.getFirestore(app);
  auth.useDeviceLanguage();

  const say = text => { $("accountMessage").textContent = t(text); };
  const run = async (button, action, tell = say) => {
    button.disabled = true;
    tell("Please wait…");
    const waiting = t("Please wait…");
    try {
      await action();
    } catch (error) {
      if (!MESSAGES[error.code]) console.error(error);
      tell(MESSAGES[error.code] || "Something went wrong. Please try again.");
    } finally {
      for (const line of document.querySelectorAll(".form-message")) {
        if (line.textContent === waiting) line.textContent = "";
      }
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
    forgetWorship();
  }
  document.addEventListener("favoriteschanged", () => {
    if (auth.currentUser) save(auth.currentUser.uid);
  });

  // ---------- Jap and daily puja ----------
  // Kept apart from the favourites, so a fault here can never stop those from being saved.
  const worship = window.bhajanWorship;
  const worshipRecord = uid => F.doc(store, "worship", uid);
  const worshipState = () => { try { return JSON.parse(local.get(WORSHIP_KEY)) || {}; } catch { return {}; } };
  const setWorshipState = (uid, unsaved) => local.set(WORSHIP_KEY, JSON.stringify({uid, unsaved}));
  const worshipFault = error => console.warn("Jap and puja are not saved to the account yet", error.code || error); // tried again on the next visit
  let worshipTimer;
  let savingWorship = Promise.resolve();
  function saveWorship() {
    clearTimeout(worshipTimer);
    savingWorship = savingWorship.then(async () => {
      const {uid, unsaved = []} = worshipState();
      if (!uid || uid !== auth.currentUser?.uid || !unsaved.length) return;
      const now = worship.get();
      const sent = Object.fromEntries(unsaved.map(part => [part, now[part]]));
      await F.setDoc(worshipRecord(uid), sent, {merge: true});
      const later = worship.get(); // a tap may have come while this was being sent
      const state = worshipState();
      if (state.uid === uid) {
        setWorshipState(uid, state.unsaved.filter(part => JSON.stringify(later[part]) !== JSON.stringify(sent[part])));
      }
    }).catch(worshipFault);
    return savingWorship;
  }
  async function syncWorship(uid) {
    if (!worship) return;
    const saved = await F.getDoc(worshipRecord(uid));
    if (auth.currentUser?.uid !== uid) return;
    const {jap, puja = []} = saved.exists() ? saved.data() : {};
    const here = worship.get();
    const state = worshipState();
    const known = state.uid === uid;
    const guest = !state.uid; // chosen before signing in, so it may join the account
    const unsaved = new Set(known ? state.unsaved : []);
    const theirs = jap?.date === here.jap.date ? jap.count : 0; // the counter starts again each day
    const count = guest ? Math.max(theirs, here.jap.count) : unsaved.has("jap") ? here.jap.count : theirs;
    const list = guest ? [...new Set([...puja, ...here.puja])] : unsaved.has("puja") ? here.puja : puja;
    if (count !== theirs) unsaved.add("jap");
    if (JSON.stringify(list) !== JSON.stringify(puja)) unsaved.add("puja");
    worship.set({jap: {date: here.jap.date, count}, puja: list});
    setWorshipState(uid, [...unsaved]);
    await saveWorship();
  }
  // What is safe in the account leaves the device; anything else stays here.
  function forgetWorship() {
    const {uid, unsaved = []} = worshipState();
    clearTimeout(worshipTimer);
    if (uid && !unsaved.length) worship.set({jap: {date: "", count: 0}, puja: []});
    local.remove(WORSHIP_KEY);
  }
  document.addEventListener("worshipchanged", ({detail}) => {
    const {uid, unsaved = []} = worshipState();
    if (!uid) return;
    setWorshipState(uid, [...new Set([...unsaved, detail])]);
    clearTimeout(worshipTimer);
    worshipTimer = setTimeout(saveWorship, 4000); // not one message for every tap of a mala
  });
  document.addEventListener("visibilitychange", () => { if (document.hidden) saveWorship(); });

  // ---------- Bhajans added by visitors ----------
  const submissions = F.collection(store, "submissions");
  const FIELDS = ["title", "title_en", "deity", "author", "category", "language", "collection", "lyrics"];
  const STATUS = {pending: "Waiting for approval", approved: "Published", rejected: "Not accepted"};
  const find = async (field, value) =>
    (await F.getDocs(F.query(submissions, F.where(field, "==", value)))).docs;

  // Everybody sees the approved ones; a person who is signed in also sees their own at once.
  async function loadCommunity() {
    const uid = auth.currentUser?.uid;
    const [open, own] = await Promise.all([find("status", "approved"), uid ? find("uid", uid) : []]);
    if (auth.currentUser?.uid !== uid) return; // somebody signed in or out meanwhile, which loads them again
    const docs = new Map([...open, ...own].map(entry => [entry.id, entry.data()]));
    window.bhajanCommunity.show([...docs].map(([id, data]) => ({...data, slug: `community-${id}`, community: true,
      mine: data.uid === uid, waiting: data.status !== "approved"})));
  }
  const showCommunity = () => loadCommunity().catch(error => console.error("Visitors' bhajans could not be loaded", error));
  function entryBox(entry, status, buttons) {
    const data = entry.data();
    const box = document.createElement("details");
    const title = document.createElement("summary");
    title.textContent = status ? `${data.title} (${t(status)})` : data.title;
    const info = document.createElement("p");
    info.className = "muted";
    info.textContent = [data.title_en, data.deity, data.category, data.language, data.collection, data.author].filter(Boolean).join(" · ");
    const lyrics = document.createElement("div");
    lyrics.className = "lyrics";
    lyrics.textContent = data.lyrics || data.text;
    const actions = document.createElement("div");
    actions.className = "card-actions";
    for (const [text, action] of buttons) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "small-btn";
      button.textContent = t(text);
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
    if (!boxes.length) list.textContent = t(emptyText);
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
    await loadReports();
    const decide = (entry, status) => () => F.updateDoc(entry.ref, {status});
    fill($("reviewList"), (await find("status", "pending")).map(entry => entryBox(entry, "", [
      ["Approve", decide(entry, "approved")], ["Do not accept", decide(entry, "rejected")]])), "Nothing to check.");
  }
  // ---------- Reports of mistakes ----------
  const reports = F.collection(store, "reports");
  async function loadReports() {
    const all = (await F.getDocs(reports)).docs;
    fill($("reportList"), all.map(entry => entryBox(entry, "", [["Done", () => F.deleteDoc(entry.ref)]])),
      "Nothing to check.");
  }
  let reportFor = null;
  $("reportOpen").addEventListener("click", () => {
    reportFor = window.bhajanReader.current();
    if (!auth.currentUser) {
      say("Please sign in first. Then you can report the mistake.");
      $("accountDialog").showModal();
      return;
    }
    $("reportTitle").textContent = reportFor.title;
    $("reportMessage").textContent = "";
    $("reportDialog").showModal();
  });
  $("reportForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    const sayHere = text => { $("reportMessage").textContent = t(text); };
    run($("reportSend"), async () => {
      const text = form.elements.text.value.trim();
      if (!text) return;
      await F.addDoc(reports, {title: reportFor.title, slug: reportFor.slug, text,
        uid: auth.currentUser.uid, createdAt: F.serverTimestamp()});
      form.reset();
      sayHere("Thank you! We will check it.");
    }, sayHere);
  });

  let submitAfterSignIn = false;
  function openSubmit() {
    submitAfterSignIn = !auth.currentUser;
    if (submitAfterSignIn) {
      setMode(true);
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
    const sayHere = text => { $("submitMessage").textContent = t(text); };
    run($("submitSend"), async () => {
      const item = Object.fromEntries(FIELDS.map(name => [name, form.elements[name].value.trim()]));
      if (!item.title || !item.lyrics) return sayHere("Please write the title and the lyrics.");
      item.deity = item.deity || "Other";
      await F.addDoc(submissions, {...item, uid: auth.currentUser.uid, status: "pending",
        createdAt: F.serverTimestamp()});
      form.reset();
      sayHere("Thank you! Your bhajan is saved. You can read it now in “My own bhajans”. Other people see it after it is checked.");
      showCommunity();
    }, sayHere);
  });

  // ---------- Screens ----------
  // All four ways to sign in are shown; the ones that do not work yet say "Coming soon".
  // Google and Apple refuse sign-in windows inside apps like ours; phone needs a browser check.
  const inApp = window.BhajanApp;
  const ready = new Set(providers.filter(way => !inApp || way === "email" || (way === "google" && inApp.googleSignIn)));
  const sayWay = text => { $("wayMessage").textContent = t(text); };
  function showWay(way) {
    $("emailPart").hidden = way !== "email";
    $("phonePart").hidden = way !== "phone";
    $("emailWay").setAttribute("aria-pressed", way === "email");
    $("phoneWay").setAttribute("aria-pressed", way === "phone");
    sayWay("");
  }
  function onWay(id, action) {
    const button = $(id);
    button.querySelector("small").hidden = ready.has(button.dataset.provider);
    button.addEventListener("click", () => {
      if (ready.has(button.dataset.provider)) return action(button);
      showWay("email");
      sayWay("This is coming soon. For now, please use your name or email below.");
    });
  }
  // The Android app shows its screens only to people who are signed in.
  const tellApp = name => document.dispatchEvent(new CustomEvent("accountchanged", {detail: {name}}));
  let newName = ""; // the name typed for a new account, shown until the account has it
  const showName = user => {
    $("accountName").textContent = user.displayName || newName || user.email?.replace(USERNAME_DOMAIN, "")
      || user.phoneNumber || "";
    tellApp($("accountName").textContent);
  };
  A.onAuthStateChanged(auth, user => {
    $("signUpTop").hidden = Boolean(user);
    $("reportOpen").hidden = false;
    $("accountOpen").hidden = false;
    $("submitOpen").hidden = false;
    $("signOutTop").hidden = !user;
    $("accountOpen").textContent = t(user ? "Account" : "Sign in");
    $("signedOut").hidden = Boolean(user);
    $("signedIn").hidden = !user;
    showCommunity();
    if (!user) {
      $("submitDialog").close();
      tellApp(null);
      return;
    }
    showName(user);
    $("passwordSection").hidden = !user.providerData.some(entry => entry.providerId === "password");
    $("addEmailBox").hidden = !user.email?.endsWith(USERNAME_DOMAIN);
    sayPassword("");
    sync(user.uid).catch(error => console.error("Favourites could not be loaded", error));
    syncWorship(user.uid).catch(worshipFault);
    if (submitAfterSignIn) openSubmit();
    if ($("accountDialog").open) loadLists().catch(error => console.error("Lists could not be loaded", error));
  });
  $("signUpTop").addEventListener("click", () => {
    say("");
    setMode(true);
    $("accountDialog").showModal();
  });
  $("accountOpen").addEventListener("click", () => {
    say("");
    setMode(false);
    $("accountDialog").showModal();
    if (auth.currentUser) {
      loadLists().catch(error => {
        console.error(error);
        say("Your bhajans could not be loaded. Please try again.");
      });
    }
  });

  // ---------- The four ways to sign in ----------
  onWay("emailWay", () => showWay("email"));
  onWay("phoneWay", () => showWay("phone"));
  onWay("googleSignIn", button => run(button, async () => {
    if (inApp) { // Google refuses sign-in windows inside apps, so the phone's browser opens and then comes back here
      inApp.googleSignIn(document.documentElement.lang);
      return sayWay("Choose your Gmail in the browser. Then you come back here by yourself.");
    }
    const google = new A.GoogleAuthProvider();
    google.setCustomParameters({prompt: "select_account"}); // always offer the list, with "Use another account"
    await A.signInWithPopup(auth, google);
  }, sayWay));
  function showGoogle() {
    const on = ready.has("google");
    $("googleSignIn").classList.toggle("google-on", on);
    $("googleSignIn").parentElement.classList.toggle("with-google", on);
    $("googleSignIn").querySelector("small").hidden = on;
    if (on) $("googleSignIn").querySelector("span").firstChild.textContent = t("Continue with Google");
  }
  showGoogle();
  // Google starts working by itself as soon as it is switched on in Firebase: no new version is needed.
  async function lookForGoogle() {
    if (ready.has("google") || (inApp && !inApp.googleSignIn)) return;
    const ask = (path, options) => fetch(`https://identitytoolkit.googleapis.com/v1/${path}?key=${firebaseConfig.apiKey}`, options);
    const site = inApp ? inApp.site() : location.href;
    try {
      const [project, google] = await Promise.all([ask("projects"), ask("accounts:createAuthUri", {method: "POST",
        headers: {"Content-Type": "application/json"}, body: JSON.stringify({providerId: "google.com", continueUri: site})})]);
      if (!google.ok || !(await project.json()).authorizedDomains?.includes(new URL(site).hostname)) return;
      ready.add("google");
      showGoogle();
    } catch { /* no internet */ }
  }
  lookForGoogle();
  // Back in the app from the browser, with a one-time pass from Google.
  async function googleBack() {
    const pass = inApp?.googlePass?.();
    if (!pass) return;
    await run($("googleSignIn"), () => A.signInWithCredential(auth, A.GoogleAuthProvider.credential(pass)), sayWay);
  }
  document.addEventListener("googleback", googleBack);
  googleBack();
  onWay("appleSignIn", button => run(button, () => {
    const apple = new A.OAuthProvider("apple.com");
    apple.addScope("email");
    apple.addScope("name");
    return A.signInWithPopup(auth, apple);
  }, sayWay));

  // ---------- Name or email, with a password ----------
  const emailForm = $("emailForm");
  const typedName = () => emailForm.elements.email.value.normalize("NFKC").trim().replace(/\s+/g, " ");
  const isEmail = () => typedName().includes("@");
  const sayEmail = text => { $("emailMessage").textContent = t(text); };
  let creating = false;
  function setMode(create) {
    creating = create;
    showWay("email");
    $("authHeading").textContent = t(create ? "Create your account" : "Sign in");
    $("emailSubmit").textContent = t(create ? "Create account" : "Sign in");
    $("authSwitch").textContent = t(create ? "I already have an account" : "I am new here: create account");
    $("signUpHelp").hidden = !create;
    $("resetPassword").hidden = create;
    emailForm.elements.password.autocomplete = create ? "new-password" : "current-password";
    sayEmail("");
  }
  // Any name works, such as "Ram Kumar" or "राम". Firebase needs an email address, so names become one.
  async function address() {
    const name = typedName();
    if (isEmail()) return name;
    if ([...name].length < 2 || [...name].length > 40) throw {code: "app/bad-name"};
    const plain = name.toLowerCase().replace(/ /g, "_");
    if (/^[a-z0-9](?:[._-]?[a-z0-9]){2,29}$/.test(plain)) return plain + USERNAME_DOMAIN;
    const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(name.toLowerCase())));
    return "u-" + [...hash.slice(0, 20)].map(byte => byte.toString(16).padStart(2, "0")).join("") + USERNAME_DOMAIN;
  }
  async function createAccount(password) {
    const name = typedName();
    const canReset = isEmail();
    newName = canReset ? "" : name;
    const {user} = await A.createUserWithEmailAndPassword(auth, await address(), password);
    emailForm.reset();
    if (canReset) {
      await A.sendEmailVerification(user);
      return say("Account created. Please open the link we sent to your email.");
    }
    say("Account created. Please write down your name and password. To be able to reset it, add your email in My account.");
    await A.updateProfile(user, {displayName: name});
    newName = "";
    showName(user);
  }
  emailForm.addEventListener("submit", event => {
    event.preventDefault();
    run($("emailSubmit"), async () => {
      const password = emailForm.elements.password.value;
      if (!typedName()) throw {code: "app/bad-name"};
      if (!password) throw {code: "auth/missing-password"};
      if (creating) return createAccount(password);
      await A.signInWithEmailAndPassword(auth, await address(), password);
      emailForm.reset();
    }, sayEmail);
  });
  $("authSwitch").addEventListener("click", () => setMode(!creating));
  $("showPassword").addEventListener("change", event => {
    emailForm.elements.password.type = event.currentTarget.checked ? "text" : "password";
  });
  emailForm.addEventListener("reset", () => { emailForm.elements.password.type = "password"; });
  $("resetPassword").addEventListener("click", event => run(event.currentTarget, async () => {
    if (!isEmail()) throw {code: "app/no-reset"};
    await A.sendPasswordResetEmail(auth, await address());
    sayEmail("If this email has an account, a reset link is on its way.");
  }, sayEmail));

  // ---------- Changing the password, and adding an email so that it can be reset ----------
  const sayPassword = text => { $("passwordMessage").textContent = t(text); };
  async function confirmPassword(password) {
    const user = auth.currentUser;
    try {
      await A.reauthenticateWithCredential(user, A.EmailAuthProvider.credential(user.email, password));
    } catch (error) {
      if (["auth/invalid-credential", "auth/wrong-password"].includes(error.code)) throw {code: "app/bad-password"};
      throw error;
    }
    return user;
  }
  $("changePasswordForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    run($("changePasswordSend"), async () => {
      const user = await confirmPassword(form.elements.current.value);
      await A.updatePassword(user, form.elements.next.value);
      form.reset();
      sayPassword("Your password has been changed.");
    }, sayPassword);
  });
  $("addEmailForm").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    run($("addEmailSend"), async () => {
      const user = await confirmPassword(form.elements.current.value);
      await A.verifyBeforeUpdateEmail(user, form.elements.email.value.trim());
      form.reset();
      sayPassword("Please open the link we sent to your email. Look in the Spam folder too.");
    }, sayPassword);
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
    await Promise.all([saving, saveWorship()]);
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
    await Promise.all([saving, saveWorship()]);
    const mine = (await F.getDocs(F.query(reports, F.where("uid", "==", user.uid)))).docs;
    await Promise.all([...await find("uid", user.uid), ...mine].map(entry => F.deleteDoc(entry.ref)));
    await F.deleteDoc(record(user.uid));
    await F.deleteDoc(worshipRecord(user.uid)).catch(error => {
      if (error.code !== "permission-denied") throw error; // the rule for it is not published yet, so nothing is there
    });
    await A.deleteUser(user);
    forgetDevice();
    await loadCommunity();
    say("Your account has been deleted.");
  }));
}
