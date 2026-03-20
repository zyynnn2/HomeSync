// auth.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-app.js";
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-auth.js";
import { getFirestore, doc, setDoc } from "https://www.gstatic.com/firebasejs/12.11.0/firebase-firestore.js";

// Firebase config
const firebaseConfig = {
  apiKey: "AIzaSyCtnRT0ftl4vJgCSRef5RuX8E5BRrW49lc",
  authDomain: "homesync-aa342.firebaseapp.com",
  projectId: "homesync-aa342",
  storageBucket: "homesync-aa342.firebasestorage.app",
  messagingSenderId: "848700134515",
  appId: "1:848700134515:web:e8def68b9862a19ebf4606"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app); // 🔹 Firestore instance

// Signup function (customers only)
window.signup = async function () {
    const fullName = document.querySelector('input[placeholder="Enter your full name"]').value.trim();
    const email = document.querySelector('input[placeholder="Enter your email"]').value.trim();
    const phone = document.querySelector('input[placeholder="Enter your number"]').value.trim();
    const password = document.querySelector('input[placeholder="Enter your password"]').value.trim();

    if (!fullName || !email || !password) {
        alert("Please fill all required fields!");
        return;
    }

    try {
        // Only allow signup for customers
        if (email === "manager@admin.com") {
            alert("Cannot create manager account through signup!");
            return;
        }

        // 1️⃣ Create user in Firebase Auth
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        // 2️⃣ Add user info in Firestore
        await setDoc(doc(db, "users", user.uid), {
            fullname: fullName,
            email: email,
            phone: phone,
            memberSince: 2026,
            totalOrders: 0,
            totalSpent: 0
        });

        // 3️⃣ Optional: store local info
        localStorage.setItem("userFullName", fullName);
        localStorage.setItem("userPhone", phone);
        localStorage.setItem("userRole", "customer");

        alert("Signup successful!");
        window.location.href = "login.html";

    } catch (err) {
        alert("Signup error: " + err.message);
    }
};

// Login function
window.login = async function () {
    const email = document.querySelector('input[type="email"]').value.trim();
    const password = document.querySelector('input[type="password"]').value.trim();

    if (!email || !password) {
        alert("Please enter email and password!");
        return;
    }

    try {
        // Hardcoded manager login
        if (email === "manager@admin.com" && password === "manager123") {
            alert("Welcome Manager!");
            window.location.href = "admin-dashboard.html";
            return;
        }

        // Customer login through Firebase Auth
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;

        localStorage.setItem("userEmail", user.email);
        localStorage.setItem("userRole", "customer");

        alert("Login successful!");
        window.location.href = "dashboard.html";
    } catch (err) {
        alert("Login error: " + err.message);
    }
};