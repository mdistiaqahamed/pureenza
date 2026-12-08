
import "dotenv/config";

import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

const serviceAccountJSON =
  process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

if (!serviceAccountJSON) {
  throw new Error(
    "FIREBASE_SERVICE_ACCOUNT_JSON environment variable missing!"
  );
}

let serviceAccount;

try {
  serviceAccount = JSON.parse(serviceAccountJSON);
} catch {
  throw new Error(
    "Invalid Firebase Service Account JSON!"
  );
}

if (
  !serviceAccount.project_id ||
  !serviceAccount.client_email ||
  !serviceAccount.private_key
) {
  throw new Error(
    "Firebase Service Account credentials are incomplete!"
  );
}

const firebaseApp =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: cert({
          ...serviceAccount,
          private_key: serviceAccount.private_key.replace(
            /\\n/g,
            "\n"
          ),
        }),
      });

export const auth = getAuth(firebaseApp);
