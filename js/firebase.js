import { initializeApp } from "https://www.gstatic.com/firebasejs/12.0.0/firebase-app.js";

import {
    getFirestore
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "SUA_API_KEY",
    authDomain: "redacoes-61d15.firebaseapp.com",
    projectId: "redacoes-61d15",
    storageBucket: "redacoes-61d15.firebasestorage.app",
    messagingSenderId: "176134071266",
    appId: "1:176134071266:web:d1a96b1d2e09c6d5cd0fbb"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export { db };