// Collegamento a Firebase: database condiviso (Firestore) + accesso manager (Auth).
// Espone window.FB con la stessa forma usata dall'app: db.doc(path).set() / .onSnapshot()
const V = '11.10.0';
const cfg = window.FIREBASE_CONFIG || {};
if (cfg.apiKey && cfg.projectId) {
  try {
    const [{ initializeApp }, fs, au] = await Promise.all([
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`),
      import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`)
    ]);
    const app = initializeApp(cfg);
    const store = fs.getFirestore(app);
    const auth = au.getAuth(app);
    await au.setPersistence(auth, au.browserLocalPersistence).catch(() => {});
    const db = {
      doc(path) {
        const ref = fs.doc(store, path);
        return {
          set: (data) => fs.setDoc(ref, data),
          get: async () => { const s = await fs.getDoc(ref); return s.exists() ? s.data() : null; },
          onSnapshot: (cb, err) => fs.onSnapshot(ref, (s) => cb(s.exists() ? s.data() : null), err)
        };
      }
    };
    window.FB = {
      db,
      login: (email, pw) => au.signInWithEmailAndPassword(auth, email, pw),
      logout: () => au.signOut(auth),
      onAuth: (cb) => au.onAuthStateChanged(auth, cb)
    };
    window.dispatchEvent(new Event('fb-ready'));
  } catch (e) {
    console.error('Firebase non disponibile', e);
  }
}
