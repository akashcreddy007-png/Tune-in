// Import Firebase services
import { initializeApp, setLogLevel } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { 
  getAuth, 
  onAuthStateChanged, 
  signInWithEmailAndPassword,
  signInAnonymously,
  signInWithCustomToken,
  setPersistence,
  browserSessionPersistence 
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
// Note: We don't need Firestore for the login page

// --- (STEP 1) Firebase Configuration ---
// YOU MUST PASTE YOUR REAL FIREBASE KEYS HERE
// (The same ones you pasted into signup.js)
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

const initialAuthToken = typeof __initial_auth_token !== 'undefined'
  ? __initial_auth_token
  : null;

let auth;
const errorMessage = document.getElementById('error-message');

// This variable will prevent the auth listener from firing
// while we are in the middle of logging in
let isLoggingIn = false;

try {
  // Initialize Firebase
  setLogLevel('debug');
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);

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
  console.error("--- FIREBASE INITIALIZATION FAILED (login.js) ---");
  console.error("Firebase Error Code:", e.code);
  console.error("Firebase Error Message:", e.message);
  if (errorMessage) {
      errorMessage.textContent = "Could not connect. Check console for error code.";
  }
}

// --- Auth State Listener ---
// This listener only handles users who are ALREADY logged in
onAuthStateChanged(auth, (user) => {
  if (user && !user.isAnonymous && !isLoggingIn) {
    // User is logged in, redirect them
    console.log("User already logged in. Redirecting to sample.html");
    window.location.href = './sample.html'; 
  }
});

// --- Login Form Handler ---
const loginForm = document.getElementById('login-form');
const emailInput = document.getElementById('login-email');
const passwordInput = document.getElementById('login-password');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (errorMessage) {
      errorMessage.textContent = ''; 
    }

    // Set the flag to prevent the auth listener from redirecting
    isLoggingIn = true; 

    const email = emailInput.value;
    const password = passwordInput.value;

    if (!email || !password) {
      errorMessage.textContent = 'Please fill out all fields.';
      isLoggingIn = false; // Reset flag on error
      return;
    }

    try {
      // 1. Sign in the user with Firebase Auth
      console.log("Attempting to sign in...");
      await signInWithEmailAndPassword(auth, email, password);
      
      console.log("Login successful! Redirecting...");
      
      // 2. Redirect after successful login
      window.location.href = './sample.html';

    } catch (error)
    {
      isLoggingIn = false; // Reset flag on error
      console.error("LOGIN ERROR:", error.code, error.message);
      if (errorMessage) {
        // Use a generic error message for security
        // auth/invalid-credential covers user-not-found and wrong-password
        if (error.code === 'auth/invalid-credential') {
          errorMessage.textContent = 'Invalid email or password.';
        } else if (error.code === 'auth/invalid-email') {
          errorMessage.textContent = 'Please enter a valid email address.';
        } else {
          errorMessage.textContent = 'An error occurred. Please try again.';
        }
      }
    }
  });
} else {
  console.error("Could not find the login form. Did you add id='login-form'?");
}