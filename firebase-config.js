const firebaseConfig = {
    apiKey: "AIzaSyDZjGTHBqoxfiAgT8CVJX_YMK8Fr7Bi__U",
    authDomain: "dinorefugiojuego.firebaseapp.com",
    projectId: "dinorefugiojuego",
    storageBucket: "dinorefugiojuego.firebasestorage.app",
    messagingSenderId: "1058615945538",
    appId: "1:1058615945538:web:13fec099308db3798f80db"
};

let db = null;
try {
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
    db = firebase.firestore();
} catch (e) {
    console.warn("Firebase no disponible:", e);
}