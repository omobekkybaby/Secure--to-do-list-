# Secure To-Do List Web Application

ATF Challenge individual project. A responsive task manager with account registration, login/logout, task CRUD, completion status, deadlines, priorities, filters, and dashboard statistics.

## Technology
- HTML5, CSS3, vanilla JavaScript
- Supabase Auth for account management
- Supabase Postgres with Row Level Security (RLS) for task storage
- GitHub Pages for static hosting

## Setup
1. Create a Supabase project.
2. In Supabase, open SQL Editor and run all statements in `supabase-schema.sql`.
3. In Project Settings > API, copy the Project URL and the public anon key.
4. Open `app.js` and replace `YOUR_SUPABASE_PROJECT_URL` and `YOUR_SUPABASE_ANON_PUBLIC_KEY`.
5. Do not use or publish the Supabase `service_role` key. The anon key is intended for browser use when RLS is enabled.
6. In Supabase Authentication settings, configure the site URL and allowed redirect URLs to include your GitHub Pages address.
7. Commit `index.html`, `style.css`, `app.js`, `supabase-schema.sql`, and `README.md` to the repository.
8. In GitHub repository Settings > Pages, deploy from the `main` branch and `/ (root)` folder.

## Security
- Passwords are handled by Supabase Auth; this project does not store password values.
- The tasks table has Row Level Security enabled.
- Policies restrict select, insert, update, and delete to rows whose `user_id` matches the authenticated user.
- Never expose a Supabase service-role key in client-side code.

## Test checklist
- Create an account and confirm email if confirmation is enabled.
- Log in and log out.
- Add a task; try submitting an empty task.
- Edit a task and change its deadline and priority.
- Mark a task complete and pending again.
- Delete a task.
- Test All, Pending, Completed, and Overdue filters.
- Create a second account and verify it cannot see the first account's tasks.
- Test on a mobile browser.

## Important
The app is not fully operational until Supabase is configured and GitHub Pages is deployed. Browser-side code alone cannot provide secure multi-user authentication or private cloud storage.
