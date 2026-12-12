---
name: admin-owner-security
description: Server-side owner authentication and security design for Absolute System admin access
metadata:
  type: project
---

**Why:** To ensure that privileged admin operations and routes are strictly protected on the server side using a designated owner Supabase Auth user ID (`OWNER_USER_ID`), preventing ordinary players from gaining administrative access.
**How to apply:**
1. Configure `OWNER_USER_ID` in `.env.local` (and server environment secrets) with the owner's exact Supabase Auth user UUID.
2. Protect server-side admin routes and API endpoints using the `requireOwner()` helper (`src/lib/auth/admin.ts`).
3. Never trust client-side admin flags or hide UI buttons as the sole security mechanism.
4. Maintain additive, safe database migrations and preserve existing RLS policies.
