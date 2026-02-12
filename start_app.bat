@echo off

start cmd /k "cd /d hpcl-backend && node server.js"
start cmd /k "cd /d hpcl-site-progress && npx expo start"

echo Started two windows.
echo If nothing opened, please run manually.
pause
