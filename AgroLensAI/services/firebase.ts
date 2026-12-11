import { initializeApp, getApps } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

let db: Firestore | null = null;
let auth: Auth | null = null;

try {
  const app = getApps().length ? getApps()[0]! : initializeApp(firebaseConfig);
  const namedDb = (firebaseConfig as { firestoreDatabaseId?: string }).firestoreDatabaseId;
  db = namedDb ? getFirestore(app, namedDb) : getFirestore(app);
  auth = getAuth(app);
} catch (err) {
  console.warn('Firebase failed to start. App will run with local cache only.', err);
}

export { db, auth };
