## Clerk Authentication Setup

This project uses [Clerk](https://clerk.com) for authentication. Follow these steps to set up Clerk in your local development environment:

1. **Create a Clerk Account**:
   - Sign up at [clerk.com](https://clerk.com) and create a new application in the Clerk Dashboard.

2. **Obtain Clerk API Keys**:
   - In the Clerk Dashboard, navigate to **API Keys**.
   - Copy the `Publishable Key` and `Secret Key` for your application.

3. **Configure Environment Variables**:
   - Create a `.env.local` file in the root of your project (if it doesn’t already exist).
   - Add the following environment variables, replacing the placeholders with your Clerk keys:
     ```env
     NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_publishable_key
     CLERK_SECRET_KEY=your_secret_key
     ```
   - Ensure `.env.local` is listed in `.gitignore` to prevent committing sensitive keys.

4. **Install Clerk SDK**:
   - If not already installed, run:
     ```bash
     npm install @clerk/nextjs
     ```
   - Verify that `@clerk/nextjs` is listed in your `package.json`.

5. **Set Up Middleware**:
   - The project includes a `middleware.ts` file (located at `/middleware.ts`) configured with Clerk for protected routes (`/`,`/countdown`, `/risks`, `/checklists`).
   - Ensure the middleware is correctly set up as shown in `/middleware.ts`. No additional changes are needed unless you add new protected routes.

6. **Test Authentication**:
   - Run the development server:
     ```bash
     npm run dev
     ```
   - Visit `http://localhost:3000` and test the sign-in and sign-up flows using the buttons in the header.
   - Ensure the `UserButton` (profile management) appears when signed in, and `SignInButton`/`SignUpButton` appear when signed out.

7. **Integrate with Supabase**:
   - Clerk’s user IDs (`auth.uid()`) are used in the Supabase schema (e.g., `created_by` and `completed_by` fields in `checklists` and `launches`).
   - Ensure your Supabase database is set up (see [Database Setup](#database-setup)).
   - Configure Supabase Row Level Security (RLS) policies in the Supabase Dashboard to match Clerk’s user IDs (e.g., `auth.uid() = created_by`).

**Note**: For production, configure Clerk’s **Webhook** or **JWT verification** in the Clerk Dashboard to sync user data with Supabase’s `auth.users` table. Refer to [Clerk’s Supabase integration guide](https://clerk.com/docs/integrations/supabase/overview) for details.

**Troubleshooting**:
- If authentication fails, verify your Clerk API keys in `.env.local`.
- Ensure the Clerk middleware in `/middleware.ts` is correctly configured for your routes.
- Check the Clerk Dashboard for any misconfigured settings or restricted environments (e.g., allowed origins).

For more details, see the [Clerk Next.js documentation](https://clerk.com/docs/quickstarts/nextjs).