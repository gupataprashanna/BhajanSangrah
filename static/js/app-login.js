// Google sign-in for the Android app, in the phone's browser. The address ends with #secret/language from the app.
// After somebody chooses an account, Google's one-time pass goes back to our app only, never to another app or address.
import {firebaseConfig} from "./firebase-config.js";

const SDK = "https://www.gstatic.com/firebasejs/13.5.1/";
const WORDS = {
  en: {hello: "🙏 Pranam ji", what: "Press the button and choose your Gmail. You can also add another Gmail there.", go: "Continue with Google",
    wait: "Please wait…", done: "You are signed in. The app opens now.", back: "Open the app", lost: "Please open the BhajanSangrah app and press Google there.",
    closed: "Nothing was chosen. Please try again.", blocked: "The browser stopped the Google window. Allow pop-ups and try again.", net: "No internet connection. Please try again.", wrong: "Something went wrong. Please try again."},
  hi: {hello: "🙏 प्रणाम जी", what: "बटन दबाएँ और अपना Gmail चुनें। वहाँ दूसरा Gmail भी जोड़ सकते हैं।", go: "Google से जारी रखें",
    wait: "कृपया रुकें…", done: "लॉग इन हो गया। अब ऐप खुलेगा।", back: "ऐप खोलें", lost: "कृपया BhajanSangrah ऐप खोलें और वहाँ Google दबाएँ।",
    closed: "कुछ नहीं चुना गया। फिर कोशिश करें।", blocked: "ब्राउज़र ने Google की खिड़की रोक दी। पॉप-अप की अनुमति दें और फिर कोशिश करें।", net: "इंटरनेट नहीं है। फिर कोशिश करें।", wrong: "कुछ गड़बड़ हुई। फिर कोशिश करें।"},
  ne: {hello: "🙏 प्रणाम जी", what: "बटन थिचेर आफ्नो Gmail छान्नुहोस्। त्यहाँ अर्को Gmail पनि थप्न सकिन्छ।", go: "Google बाट जारी राख्नुहोस्",
    wait: "कृपया पर्खनुहोस्…", done: "लग इन भयो। अब एप खुल्छ।", back: "एप खोल्नुहोस्", lost: "कृपया BhajanSangrah एप खोलेर त्यहाँ Google थिच्नुहोस्।",
    closed: "केही छानिएन। फेरि प्रयास गर्नुहोस्।", blocked: "ब्राउजरले Google को झ्याल रोक्यो। पप-अप अनुमति दिएर फेरि प्रयास गर्नुहोस्।", net: "इन्टरनेट छैन। फेरि प्रयास गर्नुहोस्।", wrong: "केही गडबड भयो। फेरि प्रयास गर्नुहोस्।"}
};
const $ = id => document.getElementById(id);
const [, secret, language] = location.hash.match(/^#([\w-]{32})\/(en|hi|ne)$/) || [];
const say = WORDS[language] || WORDS.en;
document.documentElement.lang = language || "en";
$("hello").textContent = say.hello;
$("what").textContent = secret ? say.what : say.lost;
$("goText").textContent = say.go;
$("back").textContent = say.back;
$("go").hidden = !secret;

if (secret) start().catch(() => { $("message").textContent = say.net; });

async function start() {
  $("message").textContent = say.wait;
  $("go").disabled = true; // the Google window must open at the tap, so everything loads before
  const [{initializeApp}, A] = await Promise.all(["app", "auth"].map(name => import(`${SDK}firebase-${name}.js`)));
  // Nothing is kept in the browser: the account opens in the app.
  const auth = A.initializeAuth(initializeApp(firebaseConfig),
    {persistence: A.inMemoryPersistence, popupRedirectResolver: A.browserPopupRedirectResolver});
  auth.languageCode = language;
  $("go").disabled = false;
  $("message").textContent = "";
  $("go").addEventListener("click", async () => {
    const google = new A.GoogleAuthProvider();
    google.setCustomParameters({prompt: "select_account"}); // the list of accounts, with "Use another account"
    $("message").textContent = say.wait;
    try {
      const result = await A.signInWithPopup(auth, google);
      const pass = A.GoogleAuthProvider.credentialFromResult(result).idToken;
      const app = `intent://login#Intent;scheme=bhajansangrah;package=org.bhajansangrah.app;S.secret=${secret};S.pass=${encodeURIComponent(pass)};end`;
      $("what").hidden = true;
      $("go").hidden = true;
      $("message").textContent = say.done;
      $("back").href = app; // some browsers open an app only after a tap
      $("back").hidden = false;
      location.href = app;
    } catch (error) {
      console.error(error);
      $("message").textContent = {"auth/popup-closed-by-user": say.closed, "auth/cancelled-popup-request": say.closed,
        "auth/user-cancelled": say.closed, "auth/popup-blocked": say.blocked, "auth/network-request-failed": say.net}[error.code] || say.wrong;
    }
  });
}
