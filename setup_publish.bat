@echo off
rem One-time setup: turns this folder into its own small git repo and pushes it to
rem https://github.com/bionictoothpick/valhalla-reviews (create that EMPTY public repo on GitHub first).
cd /d "%~dp0"
if exist .git (
  echo This folder is already set up. The overlay publishes after every !review end.
  pause
  exit /b
)
git init
git branch -M main
git remote add origin https://github.com/bionictoothpick/valhalla-reviews.git
git add -A
git commit -m "Hall of Valhalla page"
git push -u origin main
echo.
echo Done. Now on GitHub open valhalla-reviews - Settings - Pages,
echo set Source to "Deploy from a branch", Branch "main", folder "/ (root)", and Save.
echo Your page: https://bionictoothpick.github.io/valhalla-reviews/
pause
