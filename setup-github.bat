@echo off
echo ===============================================
echo    GitHub Setup for POR System Deployment
echo ===============================================
echo.

:: Check if git is installed
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Git is not installed!
    echo Please install Git from: https://git-scm.com/download/win
    echo Then restart your terminal and run this script again.
    pause
    exit /b 1
)

echo [OK] Git is installed!
echo.

:: Configure Git
echo Step 1: Configuring Git...
set /p gitName="Enter your name for Git commits: "
set /p gitEmail="Enter your email for Git commits: "

git config --global user.name "%gitName%"
git config --global user.email "%gitEmail%"
echo [OK] Git configured!
echo.

:: Initialize Git repository
echo Step 2: Initializing Git repository...
git init
echo [OK] Git repository initialized!
echo.

:: Add files
echo Step 3: Adding files...
git add .
echo [OK] Files added!
echo.

:: Create first commit
echo Step 4: Creating first commit...
git commit -m "Initial commit - POR System ready for deployment"
echo [OK] First commit created!
echo.

:: GitHub repository setup
echo Step 5: GitHub Repository Setup
echo ----------------------------------------
echo 1. Go to: https://github.com/new
echo 2. Create a new repository named: por-system
echo 3. Do NOT initialize with README
echo 4. Copy the repository URL
echo.
set /p repoUrl="Paste your GitHub repository URL here: "

:: Connect to GitHub
echo.
echo Step 6: Connecting to GitHub...
git branch -M main
git remote add origin %repoUrl%
echo [OK] Connected to GitHub!
echo.

:: Push to GitHub
echo Step 7: Pushing to GitHub...
git push -u origin main
echo [OK] Code pushed to GitHub!
echo.

echo ===============================================
echo    SUCCESS! Your code is on GitHub!
echo ===============================================
echo.
echo Next Steps:
echo 1. Go to: https://vercel.com/new
echo 2. Import your GitHub repository
echo 3. Add environment variables (see DEPLOYMENT_GUIDE.md)
echo 4. Click Deploy!
echo.
echo Need help? Check DEPLOYMENT_GUIDE.md for detailed instructions.
echo.
pause
