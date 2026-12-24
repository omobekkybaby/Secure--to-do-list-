Secure To-Do List Web Application

ATF Challenge – Individual Project

A responsive task management web application that allows users to create accounts, manage personal tasks, set deadlines and priorities, track task completion, and monitor productivity through dashboard statistics.

Live Application

https://omobekkybaby.github.io/Secure--to-do-list-/

GitHub Repository

https://github.com/omobekkybaby/Secure--to-do-list-

Features

- User registration and email verification.
- Secure login and logout.
- Create, edit, and delete tasks.
- Mark tasks as completed or pending.
- Set task deadlines.
- Assign Low, Medium, or High priorities.
- Search tasks by title.
- Filter tasks by All, Pending, Completed, and Overdue.
- Clear completed tasks.
- View dashboard statistics.
- Maintain separate task records for each user.
- Responsive interface for mobile and desktop devices.

Technologies Used

- HTML5 – Application structure.
- CSS3 – Styling and responsive layout.
- JavaScript – Application functionality.
- Supabase Authentication – User registration and login.
- Supabase PostgreSQL – Cloud database.
- Supabase Row Level Security (RLS) – Database access control.
- GitHub Pages – Application hosting.

Database and Security

The application uses Supabase for authentication and cloud database storage.

Security measures include:

- User authentication through Supabase.
- Row Level Security enabled on the tasks table.
- SELECT, INSERT, UPDATE, and DELETE policies.
- Users can access only task records associated with their authenticated user ID.
- The Supabase service-role key is never exposed in browser-side code.

Project Setup

To run your own copy:

1. Create a Supabase project.
2. Open the Supabase SQL Editor.
3. Execute the SQL statements in "supabase-schema.sql".
4. Obtain your Supabase Project URL and publishable key.
5. Configure the URL and publishable key in "app.js".
6. Configure the Site URL and allowed Redirect URLs in Supabase Authentication settings.
7. Upload the project files to a GitHub repository.
8. Enable GitHub Pages from the "main" branch and root folder.

Security Note: Never expose your Supabase service-role key in browser-side code. Use the publishable key with correctly configured Row Level Security policies.

Testing and Verification

The following application functions have been tested:

- Account registration and email verification.
- User login and logout.
- Task creation, editing, and deletion.
- Task completion and pending status.
- Task persistence after refreshing the page.
- Task search.
- All, Pending, Completed, and Overdue filters.
- Clearing completed tasks.
- Task priorities and deadlines.
- Dashboard statistics.
- Separation of tasks between different user accounts.
- Supabase Row Level Security configuration.

Deployment

The application is deployed using GitHub Pages and uses Supabase as its backend service.

Live Application:
https://omobekkybaby.github.io/Secure--to-do-list-/

Conclusion

The Secure To-Do List Web Application demonstrates the development of a responsive task management system with user authentication, database integration, task management functionality, and access control.

By integrating Supabase Row Level Security, the application ensures that users can manage their own task records without accessing the private tasks of other users.