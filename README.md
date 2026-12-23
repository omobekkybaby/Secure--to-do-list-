Secure To-Do List Web Application

ATF Challenge – Individual Project
A responsive task-management web application that allows registered users to manage personal tasks. Users can create, edit, delete, and complete tasks; assign priorities; set deadlines; filter tasks; and monitor task statistics.

Live application
https://omobekkybaby.github.io/Secure--to-do-list-/
Source code
https://github.com/omobekkybaby/Secure--to-do-list-

Features
User registration and email confirmation
User login and logout
Create, edit, and delete tasks
Mark tasks as completed or pending
Set task deadlines
Assign Low, Medium, or High priority
Filter tasks by All, Pending, Completed, and Overdue
Dashboard statistics for total, pending, completed, and overdue tasks
User-specific task records
Responsive interface for mobile and desktop browsers

Technologies
HTML5
CSS3
Vanilla JavaScript
Supabase Authentication
Supabase PostgreSQL
PostgreSQL Row Level Security (RLS)
GitHub Pages

Main project files
index.html – application structure and interface
style.css – layout and responsive styling
app.js – authentication and task-management logic
supabase-schema.sql – database table, index, and RLS policies
README.md – project documentation

Database and security
The public.tasks table stores task records and associates each task with an authenticated user through user_id. Row Level Security is enabled. The four policies use the authenticated user's ID to restrict access:
SELECT: auth.uid() = user_id
INSERT: auth.uid() = user_id
UPDATE: auth.uid() = user_id in both USING and WITH CHECK
DELETE: auth.uid() = user_id

The browser application uses the Supabase publishable key. A Supabase service-role key must never be placed in client-side code or committed to the repository.
Setup overview
Create a Supabase project.
Run the SQL statements in supabase-schema.sql in the Supabase SQL Editor.
Configure the Supabase project URL and publishable key in app.js.
In Supabase Authentication URL Configuration, set the Site URL and allowed Redirect URL to the deployed application URL.
Publish the static files using GitHub Pages.

Testing summary
The developer reported successful testing of registration and email confirmation, login, task creation, editing, deletion, completion, persistence after refresh, two-account task separation, RLS policy configuration, priorities, deadlines, dashboard statistics, and Pending/Completed filters.
Overdue filtering, empty-task validation, logout, and mobile-browser compatibility should be independently checked if required by the assessment rubric.

Deployment
The application is hosted on GitHub Pages at the live application link above.
Project conclusion
This project demonstrates a browser-based task manager integrated with a hosted authentication service and PostgreSQL database. Its RLS policies enforce per-user access to task records at the database layer.
