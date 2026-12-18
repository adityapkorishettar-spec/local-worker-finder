@echo off
echo ========================================================
echo   Local Worker Finder - Database Seeder
echo ========================================================
echo.
cd backend
cmd /c "npm run seed"
cd ..
echo.
echo Database seeding complete!
pause
