// Writes public/firebase-config.json from environment variables at build time.
// Used on hosts other than Firebase Hosting (e.g. Netlify). Firebase Hosting needs none of this.
import { writeFileSync } from "node:fs";

const env = process.env;
const config = {
  apiKey: env.FIREBASE_API_KEY,
  authDomain: env.FIREBASE_AUTH_DOMAIN,
  databaseURL: env.FIREBASE_DATABASE_URL,
  projectId: env.FIREBASE_PROJECT_ID,
  appId: env.FIREBASE_APP_ID,
  storageBucket: env.FIREBASE_STORAGE_BUCKET,
  messagingSenderId: env.FIREBASE_MESSAGING_SENDER_ID,
};

const required = ["apiKey", "authDomain", "databaseURL", "projectId", "appId"];
const missing = required.filter((k) => !config[k]);
if (missing.length) {
  const names = { apiKey: "FIREBASE_API_KEY", authDomain: "FIREBASE_AUTH_DOMAIN", databaseURL: "FIREBASE_DATABASE_URL", projectId: "FIREBASE_PROJECT_ID", appId: "FIREBASE_APP_ID" };
  console.error("Missing environment variables: " + missing.map((k) => names[k]).join(", "));
  process.exit(1);
}
for (const k of Object.keys(config)) if (!config[k]) delete config[k];

writeFileSync(new URL("../public/firebase-config.json", import.meta.url), JSON.stringify(config, null, 2) + "\n");
console.log("Wrote public/firebase-config.json for project " + config.projectId);
