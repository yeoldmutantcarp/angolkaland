// Firebase web app configuration. These are public client settings.
// Copy apiKey, authDomain, projectId and appId from Firebase Console > Project settings > Your apps.
// Never put a service-account private key or Admin SDK credential in this file.
export const FIREBASE_CONFIG = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  appId: ""
};

export const FIREBASE_CONFIGURED = [
  FIREBASE_CONFIG.apiKey,
  FIREBASE_CONFIG.authDomain,
  FIREBASE_CONFIG.projectId,
  FIREBASE_CONFIG.appId
].every(value => typeof value === "string" && value.trim().length > 0);
