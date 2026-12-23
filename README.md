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
Secure To-Do List Web Application

ATF Challenge – Individual Project

A responsive and secure task management web application that allows users to register, log in, create and manage personal tasks, set deadlines and priorities, track task completion, and monitor their productivity through dashboard statistics.

Features

- User registration and email verification.
- Secure login and logout.
- Create, edit, and delete tasks.
- Mark tasks as completed or pending.
- Set task deadlines.
- Assign task priorities (Low, Medium, High).
- Filter tasks by status.
- View dashboard statistics.
- Separate task records for individual users.
- Responsive interface for mobile and desktop devices.

Technologies Used

- HTML5
- CSS3
- Vanilla JavaScript
- Supabase Authentication
- Supabase PostgreSQL Database
- Row Level Security (RLS)
- GitHub Pages

Database and Security

The application uses Supabase for authentication and cloud database storage.

Security measures include:

- Password management through Supabase Authentication.
- Row Level Security enabled on the tasks table.
- SELECT, INSERT, UPDATE, and DELETE policies.
- Policies restrict users to tasks associated with their authenticated user ID.
- The Supabase service-role key is never exposed in client-side code.

Project Setup

To run your own copy:

1. Create a Supabase project.
2. Open the SQL Editor and execute the contents of "supabase-schema.sql".
3. Obtain your Supabase Project URL and publishable key.
4. Configure the URL and key in "app.js".
5. Configure the Site URL and allowed Redirect URLs in Supabase Authentication.
6. Upload the project files to a GitHub repository.
7. Enable GitHub Pages from the main branch and root folder.

Security Note: Never expose your Supabase service-role key in browser-side code. Use the publishable key with appropriate RLS policies.

Testing

The following features have been tested:

- Account registration and email verification.
- User login.
- Task creation.
- Task editing and deletion.
- Task completion.
- Data persistence after refreshing the page.
- User account separation.
- Row Level Security configuration.
- Task priorities.
- Task deadlines.
- Dashboard statistics.
- Pending and Completed filters.

Additional testing can include overdue-task filtering, empty-task validation, logout, and mobile-browser compatibility.

Deployment

The application is hosted on GitHub Pages.

Live Application:
https://omobekkybaby.github.io/Secure--to-do-list-/

GitHub Repository:
https://github.com/omobekkybaby/Secure--to-do-list-

Conclusion

The Secure To-Do List Web Application demonstrates the development of a responsive task management system with user authentication, database integration, and access control. It uses Supabase Row Level Security to protect users' task records and prevent unauthorized access to other users' data.
