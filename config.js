// Configuración de tu proyecto de Firebase (ya incluye los datos de baseweb-e5564).
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyBvQxLQJ-LKyYcR4gc_wk3FqmSSdGIevQ4",
  authDomain: "baseweb-e5564.firebaseapp.com",
  projectId: "baseweb-e5564",
  storageBucket: "baseweb-e5564.firebasestorage.app",
  messagingSenderId: "52769958284",
  appId: "1:52769958284:web:3a78378c37e67c7968ea9"
};

// Cuenta principal (administrador). Se crea una sola vez en Firebase > Authentication > Users
// con el correo admin@baseweb.local y la contraseña que tú elijas. Entra a la página con el usuario "admin".
// Debe coincidir con el correo de firestore.rules.
window.APP_SUPERADMIN = ["admin@baseweb.local"];
