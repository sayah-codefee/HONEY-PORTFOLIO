
// =====================================
// HONEY PORTFOLIO - JAVASCRIPT & FIREBASE
// =====================================

import { initializeApp } from
"https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";

import {
    getFirestore,
    collection,
    addDoc,
    onSnapshot,
    query,
    orderBy,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

// 1. FIREBASE CONFIGURATION
const firebaseConfig = {
    apiKey: "AIzaSyDNOeKjhCW7SIMkedkOkHaDwWlt33WURE8",
    authDomain: "honey-portfolio-3fde8.firebaseapp.com",
    projectId: "honey-portfolio-3fde8",
    storageBucket: "honey-portfolio-3fde8.firebasestorage.app",
    messagingSenderId: "56777662063",
    appId: "1:56777662063:web:e8c7bcce7a71256eddb79a",
    measurementId: "G-Q7SJBTY0NY"
};


// 2. INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// 3. MOBILE NAVIGATION
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

menuToggle.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("show");
    menuToggle.setAttribute("aria-expanded", isOpen);
});

document.querySelectorAll(".nav-links a").forEach(link => {
    link.addEventListener("click", () => {
        navLinks.classList.remove("show");
        menuToggle.setAttribute("aria-expanded", "false");
    });
});

// 4. AUTOMATIC FOOTER YEAR
document.getElementById("year").textContent =
    new Date().getFullYear();

// 5. SUBMIT VISITOR FEEDBACK
const feedbackForm = document.getElementById("feedbackForm");

feedbackForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("visitorName")
        .value.trim();

    const rating = Number(
        document.getElementById("visitorRating").value
    );

    const message = document.getElementById("visitorComment")
        .value.trim();

    const submitButton = feedbackForm.querySelector(
        'button[type="submit"]'
    );

    if (!name || !message || rating < 1 || rating > 5) {
        alert("Please complete all fields.");
        return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Submitting...";

    try {
        await addDoc(collection(db, "feedback"), {
            name: name,
            rating: rating,
            message: message,
            createdAt: serverTimestamp()
        });

        alert("Thank you! Your feedback was submitted.");
        feedbackForm.reset();

    } catch (error) {
        console.error("Feedback error:", error);
        alert("Unable to submit feedback. Please try again.");
    } finally {
        submitButton.disabled = false;
        submitButton.textContent = "Submit Feedback";
    }
});

// 6. DISPLAY VISITOR COMMENTS
const commentsList = document.getElementById("commentsList");

const feedbackQuery = query(
    collection(db, "feedback"),
    orderBy("createdAt", "desc")
);

onSnapshot(feedbackQuery, (snapshot) => {

    commentsList.innerHTML = "";

    if (snapshot.empty) {
        commentsList.textContent =
            "No comments yet. Be the first to leave feedback!";
        return;
    }

    snapshot.forEach((documentSnapshot) => {

        const feedback = documentSnapshot.data();

        const card = document.createElement("div");
        card.className = "comment-card";

        const heading = document.createElement("h4");
        heading.textContent = feedback.name;

        const rating = document.createElement("div");
        rating.className = "comment-rating";
        rating.textContent =
            "★".repeat(feedback.rating) +
            "☆".repeat(5 - feedback.rating);

        const message = document.createElement("p");
        message.className = "comment-message";
        message.textContent = feedback.message;

        const date = document.createElement("p");
        date.className = "comment-date";

        if (feedback.createdAt) {
            date.textContent = feedback.createdAt
                .toDate()
                .toLocaleString();
        } else {
            date.textContent = "Just submitted";
        }

        card.append(heading, rating, message, date);
        commentsList.appendChild(card);
    });

}, (error) => {
    console.error("Unable to load comments:", error);
    commentsList.textContent =
        "Unable to load comments. Please try again later.";
});
