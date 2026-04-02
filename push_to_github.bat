@echo off
echo ========================================
echo   Aira - GitHub Push Script
echo ========================================
echo.

SET GIT="C:\Program Files\Git\bin\git.exe"

echo [1/6] Git config set kar raha hoon...
%GIT% config --global user.name "kalomkar"
%GIT% config --global user.email "kalomkar@users.noreply.github.com"
echo Done!

echo.
echo [2/6] Files add kar raha hoon...
%GIT% add -A
echo Done!

echo.
echo [3/6] Commit kar raha hoon...
%GIT% commit -m "Prepare Aira for deployment"

echo.
echo [4/6] Branch rename kar raha hoon...
%GIT% branch -M main

echo.
echo [5/6] Remote add kar raha hoon...
%GIT% remote remove origin 2>nul
%GIT% remote add origin https://github.com/kalomkar/aira-ai.git
echo Done!

echo.
echo [6/6] GitHub par push kar raha hoon...
echo (Agar login maange to GitHub username aur Personal Access Token dena)
%GIT% push -u origin main

echo.
echo ========================================
if %ERRORLEVEL% EQU 0 (
    echo   SUCCESS! Project GitHub par push ho gaya!
    echo   Link: https://github.com/kalomkar/aira-ai
) else (
    echo   ERROR aaya! Upar dekho kya problem hai.
)
echo ========================================
echo.
pause
