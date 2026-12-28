# Security Specification — PSEB Primary Hub (V2)

## 1. Data Invariants
- `/site_config/visibility` is the ONLY publicly readable Firestore document and contains zero PII (no emails, names, phone numbers, or addresses).
- Only verified Google accounts matching the exact 2-email allowlist (`gurminderjassal@gmail.com` or `gps7b.ldh2@gmail.com`) with `email_verified == true` may create or update `/site_config/visibility`.
- No collection permits public or arbitrary authenticated `list` queries.
- All array fields (`hiddenVideoIds`, `hiddenSocialIds`, `hiddenToolIds`) are strictly bounded in size (`.size() <= 100`, `<= 10`, `<= 20` respectively) with first-element type checks when non-empty.
- `updatedBy` must always equal `request.auth.uid`.
- `updatedAt` must always equal `request.time` (server timestamp).
- No deletes are allowed on `/site_config/visibility`.
- All other paths are default-denied (`allow read, write: if false`).

## 2. The "Dirty Dozen" Attack Payloads (All Must Return `PERMISSION_DENIED`)
1. Unauthenticated `setDoc` on `/site_config/visibility`
2. Non-allowlisted Gmail (`intruder@gmail.com`) updating `videosMode`
3. Email spoofing (`gurminderjassal@gmail.com` with `email_verified: false`)
4. Shadow field injection (`{ ..., isSuperAdmin: true }`)
5. Invalid enum value (`videosMode: "PUBLIC"`)
6. `updatedBy` spoofing (`updatedBy: "someone-else-uid"`)
7. Client-forged timestamp (`updatedAt: "2020-01-01T00:00:00Z"`)
8. Oversized `hiddenVideoIds` array (101 items)
9. Non-string first element in `hiddenVideoIds` (`[12345]`)
10. Invalid document ID path poisoning (`/site_config/other-doc`)
11. Unauthenticated or authenticated `list` query on `/site_config`
12. `deleteDoc` attempt even by an authenticated user
