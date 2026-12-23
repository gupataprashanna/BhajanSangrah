// Settings for visitor accounts. ACCOUNTS.md explains where to find these values.
// They identify the project and are safe to publish; firestore.rules protects the data.
// While apiKey is empty, the site hides the Sign in button.
export const firebaseConfig = {
  apiKey: "AIzaSyAKyvtKNcNBmV-CdeXuAwM51ugZox0EcNo",
  authDomain: "bhajansangrah-8b494.firebaseapp.com",
  projectId: "bhajansangrah-8b494",
  appId: "1:892993607783:web:24bb362d92189c63601cc2"
};

// List only the methods you have switched on in Firebase: "google", "apple", "email", "phone".
export const providers = ["email"];

// User IDs that see the approval list. The same IDs must be in firestore.rules, which enforces it.
export const moderators = ["SYV3IgCssnZOtzRJ6pN3LWfuW3y2"];
