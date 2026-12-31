import { checkLibrary } from "./media-policy.mjs";

try {
  await checkLibrary();
} catch (error) {
  console.error("Media check failed. " + error.message);
  process.exitCode = 1;
}
