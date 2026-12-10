// Appwrite Cloud Free project configuration.
// Choose the Sydney region for a nearby service location.
// Copy the Project ID from Appwrite Console > Project > Settings.
export const APPWRITE_ENDPOINT = "https://syd.cloud.appwrite.io/v1";
export const APPWRITE_PROJECT_ID = "6b19eb50001058a99477";

export const APPWRITE_CONFIGURED =
  typeof APPWRITE_ENDPOINT === "string" &&
  APPWRITE_ENDPOINT.startsWith("https://") &&
  typeof APPWRITE_PROJECT_ID === "string" &&
  APPWRITE_PROJECT_ID.trim().length > 0;
