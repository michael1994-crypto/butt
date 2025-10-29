import * as admin from 'firebase-admin';

// IMPORTANT: This file is used for server-side Firebase operations.
// It initializes the Firebase Admin SDK, which has elevated privileges.
// Do not import or use this file on the client-side.

// The service account is automatically provided by Firebase App Hosting.
// `initializeApp` will use the `GOOGLE_APPLICATION_CREDENTIALS` env var.
if (!admin.apps.length) {
  try {
    admin.initializeApp();
  } catch (error) {
    console.error('Firebase Admin initialization error', error);
  }
}

const adminAuth = admin.auth();
const adminFirestore = admin.firestore();

export { admin, adminAuth, adminFirestore as getAdminFirestore };
