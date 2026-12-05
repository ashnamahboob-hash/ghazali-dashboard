# Independent account rollout

The public app is deployed at https://ghazali-herbs.ghazalikhazana.workers.dev/app.html. Account sessions, profile, favorites, recent history, feedback, professional status, and short-lived AI service tokens use the existing Cloudflare D1 database. The app no longer loads Firebase Auth, Firestore, App Check, or Firebase AI Logic.

## Owner setup and recovery

The existing **Ghazali Admin Staging** Access application allows only the owner's verified email. Open https://ghazali-admin-staging.ghazalikhazana.workers.dev/owner-account to create or reset the independent password. The owner enters the password directly on that protected page; only a PBKDF2-SHA256 hash and a random salt are stored in D1. Reset revokes all owner sessions and service tokens. The Access policy must stay enabled.

The same Access-protected page supports the second owner email at `/owner-account?secondary=1`; it verifies the primary owner's Access identity before recording the second account's password hash. The second address is not added to the Access allow policy.

The Access-protected /users page lists accounts, feedback, and professional requests. The owner account cannot be disabled there. The professional gate only serves approved, verified, enabled accounts.

## Verification

- Local account isolation, preference sync, logout, backend authorization, publication, and PWA shell tests pass.
- Live D1 owner record is verified, and the account has approved professional access.
- Public Worker health reports schema 6 and R2 available; one existing WebP object matches its D1 byte count. No draft has been published, so the public entry media route currently has no published entry to expose.
- Live sign-in for the second owner email was observed on the Cloudflare app; D1 recorded an active session and a service token. The owner reported a real Gemini answer and a PlantNet image result (a tentative 56% match). The first owner's app sign-in was then reported successful and D1 recorded its active session after the second owner signed out.
- Live feedback submission was confirmed by a new D1 row. The Afghan plants endpoint returned all 260 records across six pages. The main library has zero approved public entries, so favorites and recent-history writes cannot yet be exercised there without publishing records; drafts remain untouched.
- The former GitHub Pages app bookmark redirects to the Cloudflare origin so same-origin session cookies and account requests work. The retired Firebase migration verifier and route were removed.

## Email delivery prerequisite

Generic signup, email verification, and automated password reset remain unavailable until a sender domain is onboarded with an email delivery service and recipient delivery is configured. Keep these actions disabled instead of routing users through Firebase. The owner can reset a password through Cloudflare Access without a sender domain.

## Deployment

Use the existing `ghazali-herbs`, `ghazali-admin-staging`, `ghazali-api`, and `ghazali-plantnet` Workers with the existing D1 and R2 bindings. Never record a password or API key in this repository. Do not publish drafts as part of account deployment.
