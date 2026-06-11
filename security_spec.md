# Security Specification: Soccero Publisher

This document outlines the security parameters, access controls, and validation requirements for the Firestore Collections of Soccero Publisher.

## 1. Data Invariants
- **Post Ownership**: A post can only be added or modified if its `userId` matches the authenticated `request.auth.uid`. Users cannot read or query posts belonging to other players or publishers.
- **Page Ownership**: A Facebook page configuration must belong to the user who connected/created it (`userId == request.auth.uid`). Users are strictly isolated from seeing or using other users' connected pages.
- **Data Immortality**: Critical tracking parameters like `id`, `userId`, and `createdAt` must remain immutable once a document is created.
- **Boundary Validation**: Post caption text sizes are capped at 50,000 characters to prevent buffer overflow or ledger poisoning. Image arrays must not exceed 24 items.
- **Sign-In Verification**: Standard operations require a active validated Firebase Auth user profile.

---

## 2. The "Dirty Dozen" Malicious Payloads
Here are 12 specific payloads representing penetration-testing vectors designed to bypass rules and their associated prevention:

1. **Payload 1: Identity Spoofing (Post Creation)**
   - *Attack*: Creating a post document where `userId` is set to "victim_user_123" while active user is "attacker_abc".
   - *Outcome Expected*: `PERMISSION_DENIED` (auth.uid check).

2. **Payload 2: Identity Spoofing (Page Creation)**
   - *Attack*: Attempting to connect a Facebook Page with `userId` = "someone_else".
   - *Outcome*: `PERMISSION_DENIED`.

3. **Payload 3: Read Theft (Blanket Post Scrape)**
   - *Attack*: Querying/list-reading `/posts` without a filtering clause (`where("userId", "==", currentUid)`).
   - *Outcome*: `PERMISSION_DENIED` (all list-reads are strictly bound by resource ownership check, rejecting blanket scrapes).

4. **Payload 4: Ghost Field Injection (Page Update)**
   - *Attack*: Modifying an active page info with an extra field `adminOverridden: true`.
   - *Outcome*: `PERMISSION_DENIED` (rules restrict key updates through `affectedKeys().hasOnly(...)`).

5. **Payload 5: Immortality Breach (Post Update)**
   - *Attack*: Attempting to update `userId` or `createdAt` on an existing post.
   - *Outcome*: `PERMISSION_DENIED`.

6. **Payload 6: Buffer Exhaustion (Caption Flood)**
   - *Attack*: Writing a post with a caption larger than 50,000 characters.
   - *Outcome*: `PERMISSION_DENIED` (string size guard).

7. **Payload 7: Unlimited Attachments (Image Overflow)**
   - *Attack*: Creating a post with more than 24 images.
   - *Outcome*: `PERMISSION_DENIED` (array size limit).

8. **Payload 8: Path Injection (Poisoned IDs)**
   - *Attack*: Saving a page with docId containing malicious regex characters, e.g., `../../../etc/passwd`.
   - *Outcome*: `PERMISSION_DENIED` (strict custom `isValidId` string matches).

9. **Payload 9: Unauthorized Page Querying (Cross-Tenant Read)**
   - *Attack*: Attempting to fetch a confidential Page Document by direct ID lookup when it belongs to another UID.
   - *Outcome*: `PERMISSION_DENIED`.

10. **Payload 10: State Bypass (Posting Corruption)**
    - *Attack*: Circumventing state guidelines by submitting an undefined status value like "deleted-by-admin".
    - *Outcome*: `PERMISSION_DENIED` (status enum validation helper).

11. **Payload 11: Null Client Auth Request**
    - *Attack*: Submitting posts/pages without being signed (unauthorized / guest session).
    - *Outcome*: `PERMISSION_DENIED`.

12. **Payload 12: Timestamp Spoofing**
    - *Attack*: Submitting custom arbitrary timestamp for `createdAt` instead of matching `request.time`.
    - *Outcome*: `PERMISSION_DENIED` (strict server timestamp validation).
