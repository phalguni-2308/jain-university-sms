# Secure first-administrator setup

## Outcome
- Add an `/admin/setup` page for the first invited administrator to sign in or create an account, then confirm access is active.
- Only the email already placed in the private, one-use invitation list can receive the first administrator role. The flow will not allow first-come public self-promotion or reveal invited addresses.
- Keep database row policies as the authority for access to student records, student documents, institution settings, and stored files.

## Implementation
1. Add a narrowly scoped database function that checks the authenticated account’s verified identity against the one-use invitation, consumes it, and assigns the administrator role. Keep the existing signup trigger for new accounts and support an already-existing account through the same authenticated check.
2. Build the public setup page with email/password sign-in and account creation plus Google sign-in, clear email-verification, loading, failure, and success states. After authentication, call the secure claim function and show only the current account’s access status.
3. Add the provided first-administrator email to the private invitation list. The existing list is empty and there are currently no administrator roles.
4. Add focused tests for invitation matching and role-claim behavior; verify the migration, preview build, and setup page without weakening existing row policies.

## Technical details
- Reuse `admin_email_allowlist`, `assign_admin_from_allowlist()`, `user_roles`, and the existing admin-only row policies.
- The claim function must require an authenticated caller, read the caller identity from the authentication system (not submitted form data), use a fixed search path, and be executable only by authenticated users and the service role.
