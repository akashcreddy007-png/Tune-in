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

// --- Firebase Configuration ---
const firebaseConfig = typeof __firebase_config !== 'undefined' 
  ? JSON.parse(__firebase_config) 
  : {};
const appId = typeof __app_id !== 'undefined' 
  ? __app_id 
  : 'default-app-id';
const initialAuthToken = typeof __initial_auth_token !== 'undefined'
  ? __initial_auth_token
  : null;

let auth;
let db;
const errorMessage = document.getElementById('error-message');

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
    await signInAnonymously(auth);
  }
} catch (e) {
  console.error("Firebase Init Error:", e);
  if (errorMessage) {
    errorMessage.textContent = "Could not connect to auth service.";
  }
}

// --- Auth State Listener ---
onAuthStateChanged(auth, (user) => {
  if (user && !user.isAnonymous) {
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

    const fullName = nameInput.value;
    const email = emailInput.value;
    const password = passwordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (password !== confirmPassword) {
      errorMessage.textContent = 'Passwords do not match.';
      return;
    }
    if (password.length < 6) {
      errorMessage.textContent = 'Password must be at least 6 characters.';
      return;
    }
    if (!fullName) {
        errorMessage.textContent = 'Please enter your full name.';
        return;
    }

    try {
      // 1. Create the user in Firebase Auth
      console.log("Attempting to create user...");
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      console.log("User created successfully in Auth:", user.uid);

      // 2. Save the user's full name to Firestore
      // --- THIS IS THE FIXED LINE ---
      const userDocRef = doc(db, `artifacts/${appId}/users/${user.uid}/profile`, 'userData');
      // --- END OF FIXED LINE ---
      
      console.log("Attempting to save data to Firestore at path:", userDocRef.path);
      await setDoc(userDocRef, {
        fullName: fullName,
        email: email,
        createdAt: new Date().toISOString()
      });

      // --- THIS IS THE NEW LINE ---
      console.log("SUCCESS: User data saved successfully to Firestore!");
      // --- END OF NEW LINE ---

      // Success! onAuthStateChanged will detect the new user and redirect.

    } catch (error)
    {
      // This part is very important!
      console.error("Signup Error:", error.code, error.message);
      if (errorMessage) {
        if (error.code === 'auth/email-already-in-use') {
          errorMessage.textContent = 'This email is already taken.';
        } else if (error.code === 'auth/weak-password') {
          errorMessage.textContent = 'Password is too weak.';
        } else {
          errorMessage.textContent = 'An error occurred. Please try again.';
        }
      }
    }
  });
} else {
  console.error("Could not find the signup form. Did you add id='signup-form'?");
}





// const firebaseConfig = {
//     apiKey: "AIzaSyAMddzN2cBxb4OxtQLt3SsS-6mcwSnKG2k",
//     authDomain: "tune-in-together.firebaseapp.com",
//     projectId: "tune-in-together",
//     storageBucket: "tune-in-together.firebasestorage.app",
//     messagingSenderId: "388547494655",
//     appId: "1:388547494655:web:916adcbcfb5a1c7756c2ca",
//     measurementId: "G-XH934TZ9FX"
//   };