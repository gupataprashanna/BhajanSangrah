// Settings for visitor accounts. ACCOUNTS.md explains where to find these values.
// They identify the project and are safe to publish; firestore.rules protects the data.
// While apiKey is empty, the site hides the Sign in button.
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: ""
};

// List only the methods you have switched on in Firebase: "google", "apple", "email", "phone".
export const providers = ["google", "email"];

// User IDs that see the approval list. The same IDs must be in firestore.rules, which enforces it.
export const moderators = [];
