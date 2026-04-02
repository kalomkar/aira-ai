@echo off
echo Starting Aira AI Companion...

:: Start the backend server in a new window
echo Starting Backend Server...
start cmd /k "cd server && node server.js"

:: Start the frontend server in a new window
echo Starting Frontend Server...
start cmd /k "cd client && npm run dev"

echo Done! The frontend window should show the local URL (like http://localhost:5173).
echo You can close this window now.
pause
