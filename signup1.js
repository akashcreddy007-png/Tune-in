// Import Firebase services
import { initializeApp, setLogLevel } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { 
  getAuth, 
  onAuthStateChanged, 
  createUserWithEmailAndPassword,
  signInAnonymously,
  signInWithCustomToken,
  setPersistence,
  browserSessionPersistence 
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { 
  getFirestore, 
  doc, 
  setDoc 
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

// --- (STEP 1) Firebase Configuration ---
// YOU MUST PASTE YOUR REAL FIREBASE KEYS HERE.
const firebaseConfig = {
    apiKey: "AIzaSyAMddzN2cBxb4OxtQLt3SsS-6mcwSnKG2k",
    authDomain: "tune-in-together.firebaseapp.com",
    projectId: "tune-in-together",
    storageBucket: "tune-in-together.firebasestorage.app",
    messagingSenderId: "388547494655",
    appId: "1:388547494655:web:916adcbcfb5a1c7756c2ca",
    measurementId: "G-XH934TZ9FX"
  };
// --- END OF CONFIGURATION ---

const appId = typeof __app_id !== 'undefined' 
  ? __app_id 
  : 'default-app-id';
const initialAuthToken = typeof __initial_auth_token !== 'undefined'
  ? __initial_auth_token
  : null;

let auth;
let db;
const errorMessage = document.getElementById('error-message');

// This variable will prevent the auth listener from firing
// while we are in the middle of signing up
let isSigningUp = false;

try {
  // Initialize Firebase
  setLogLevel('debug');
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app); // Initialize Firestore

  // Set persistence to 'session' (remembers user across pages)
  await setPersistence(auth, browserSessionPersistence); 

  // Sign in with token or anonymously
  if (initialAuthToken) {
    await signInWithCustomToken(auth, initialAuthToken);
  } else {
    // This requires "Anonymous" sign-in to be enabled in Firebase
    await signInAnonymously(auth);
  }
} catch (e) {
  console.error("--- FIREBASE INITIALIZATION FAILED ---");
  console.error("Firebase Error Code:", e.code);
  console.error("Firebase Error Message:", e.message);
  if (errorMessage) {
      errorMessage.textContent = "Could not connect. Check console for error code.";
  }
}

// --- Auth State Listener ---
// This listener now only handles users who are ALREADY logged in
// when the page first loads.
onAuthStateChanged(auth, (user) => {
  // --- (FIX) ADDED "isSigningUp" CHECK ---
  if (user && !user.isAnonymous && !isSigningUp) {
    // User is logged in, redirect them
    console.log("User already logged in. Redirecting to sample.html");
    window.location.href = './sample.html'; 
  }
});

// --- Signup Form Handler ---
const signupForm = document.getElementById('signup-form');
const nameInput = document.getElementById('signup-name');
const emailInput = document.getElementById('signup-email');
const passwordInput = document.getElementById('signup-password');
const confirmPasswordInput = document.getElementById('signup-confirm-password');

if (signupForm) {
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errorMessage) {
      errorMessage.textContent = ''; 
    }

    // Set the flag to prevent the auth listener from redirecting
    isSigningUp = true; 

    const fullName = nameInput.value;
    const email = emailInput.value;
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (!fullName || !email || !password || !confirmPassword) {
      errorMessage.textContent = 'Please fill out all fields.';
      isSigningUp = false; // Reset flag on error
      return;
    }
    if (password !== confirmPassword) {
      errorMessage.textContent = 'Passwords do not match.';
      isSigningUp = false; // Reset flag on error
      return;
    }
    if (password.length < 6) {
      errorMessage.textContent = 'Password must be at least 6 characters.';
      isSigningUp = false; // Reset flag on error
      return;
    }

    try {
      // 1. Create the user in Firebase Auth
      console.log("Attempting to create user...");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log("User created successfully in Auth:", user.uid);

      // 2. Save the user's full name to Firestore
      const userDocRef = doc(db, `artifacts/${appId}/users/${user.uid}/profile`, 'userData');
      console.log("Attempting to save data to Firestore at path:", userDocRef.path);
      await setDoc(userDocRef, {
        fullName: fullName,
        email: email,
        createdAt: new Date().toISOString()
      });

      console.log("SUCCESS: User data saved successfully to Firestore!");
      
      // --- (FIX) MOVED REDIRECT HERE ---
      // Now we redirect after the data is saved.
      console.log("Redirecting to login.html...");
      window.location.href = './login.html';

    } catch (error)
    {
      isSigningUp = false; // Reset flag on error
      console.error("SIGNUP ERROR:", error.code, error.message);
      if (errorMessage) {
        if (error.code === 'auth/email-already-in-use') {
          errorMessage.textContent = 'This email is already taken.';
        } else if (error.code === 'auth/weak-password') {
          errorMessage.textContent = 'Password is too weak.';
        } else if (error.code === 'auth/invalid-email') {
          errorMessage.textContent = 'Please enter a valid email address.';
        } else {
          errorMessage.textContent = 'An error occurred. Please try again.';
        }
      }
    }
  });
} else {
  console.error("Could not find the signup form. Did you add id='signup-form'?");
}