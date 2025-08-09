import { initializeApp } from "https://www.gstatic.com/firebasejs/12.1.0/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/12.1.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDJMvViE-Gr6AoJM75Wdj5VHBmN8OvWhUU",
  authDomain: "ponmi-sukky-sammie-caht.firebaseapp.com",
  projectId: "ponmi-sukky-sammie-caht",
  storageBucket: "ponmi-sukky-sammie-caht.firebasestorage.app",
  messagingSenderId: "530591645065",
  appId: "1:530591645065:web:a066f5257a9ff5a7617558",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const chatWindow = document.getElementById("chat-window");
const messageInput = document.getElementById("messageInput");
const sendBtn = document.getElementById("sendBtn");
const userSelect = document.getElementById("userSelect");
const chatApp = document.getElementById("chatApp");

let currentUser = null;

const userColors = {
  Ponmi: "green",
  Sukky: "purple",
  Sammie: "blue",
};

userSelect.querySelectorAll("button").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentUser = btn.getAttribute("data-user");
    userSelect.style.display = "none";
    chatApp.style.display = "block";
    startChat();
  });
});

function startChat() {
  sendBtn.addEventListener("click", sendMessage);
  messageInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") sendMessage();
  });

  const q = query(collection(db, "messages"), orderBy("timestamp"));
  onSnapshot(q, (snapshot) => {
    chatWindow.innerHTML = "";
    snapshot.forEach((doc) => {
      const data = doc.data();
      const msg = document.createElement("div");
      const color = userColors[data.user] || "black";
      msg.innerHTML = `<strong style="color:${color}">${data.user}:</strong> ${escapeHTML(
        data.text
      )}`;
      chatWindow.appendChild(msg);
    });
    chatWindow.scrollTop = chatWindow.scrollHeight;
  });

  loadQuiz();
}

async function sendMessage() {
  const text = messageInput.value.trim();
  if (!text || !currentUser) return;
  await addDoc(collection(db, "messages"), {
    user: currentUser,
    text,
    timestamp: serverTimestamp(),
  });
  messageInput.value = "";
}

function escapeHTML(text) {
  return text.replace(/[&<>"']/g, function (m) {
    return (
      {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[m] || m
    );
  });
}

// Quiz Logic

const quizQuestions = [
  {
    question: "Who likes Minecraft?",
    options: ["Ponmi", "Sukky", "Sammie (You)"],
    answer: "Sukky",
    type: "multiple",
  },
  {
    question: "Who likes Free Fire?",
    options: ["Ponmi", "Sukky", "Sammie (You)"],
    answer: "Sammie (You)",
    type: "multiple",
  },
  {
    question: "What’s the nickname for our chat group?",
    options: ["Ponmi", "Sukky", "Sammie (You)", "Squash"],
    answer: "Squash",
    type: "short",
  },
];

const quizQuestionEl = document.getElementById("quiz-question");
const quizOptionsEl = document.getElementById("quiz-options");
const quizAnswerEl = document.getElementById("quiz-answer");
const quizSubmitBtn = document.getElementById("quiz-submit");
const quizResultEl = document.getElementById("quiz-result");

let currentQuizIndex = 0;

function loadQuiz() {
  showQuestion(currentQuizIndex);
  quizSubmitBtn.addEventListener("click", submitAnswer);
}

function showQuestion(index) {
  quizResultEl.textContent = "";
  const q = quizQuestions[index];
  quizQuestionEl.textContent = q.question;
  quizAnswerEl.value = "";
  if (q.type === "multiple") {
    quizOptionsEl.style.display = "block";
    quizAnswerEl.style.display = "none";
    quizOptionsEl.innerHTML = "";
    q.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.textContent = opt;
      btn.className = "quiz-option";
      btn.addEventListener("click", () => {
        checkAnswer(opt);
      });
      quizOptionsEl.appendChild(btn);
    });
  } else {
    quizOptionsEl.style.display = "none";
    quizAnswerEl.style.display = "block";
  }
}

function checkAnswer(selected) {
  const q = quizQuestions[currentQuizIndex];
  if (selected.toLowerCase() === q.answer.toLowerCase()) {
    quizResultEl.textContent = "✅ Correct!";
  } else {
    quizResultEl.textContent = "❌ Nope, try again.";
  }
  nextQuestion();
}

function submitAnswer() {
  if (quizAnswerEl.style.display === "block") {
    const answer = quizAnswerEl.value.trim();
    if (!answer) return;
    checkAnswer(answer);
  }
}

function nextQuestion() {
  currentQuizIndex++;
  if (currentQuizIndex >= quizQuestions.length) {
    quizResultEl.textContent += " 🎉 You finished the quiz!";
    currentQuizIndex = 0;
    setTimeout(() => {
      showQuestion(currentQuizIndex);
      quizResultEl.textContent = "";
    }, 3000);
  } else {
    setTimeout(() => {
      showQuestion(currentQuizIndex);
    }, 1500);
  }
}