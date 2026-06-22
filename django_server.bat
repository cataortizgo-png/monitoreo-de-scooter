@echo off
cd /d "C:\Users\catao\OneDrive\Escritorio\proyecto_tres - copia"
echo Iniciando Django en http://localhost:8001
echo.
call "C:\Users\catao\.conda\envs\amb310\python.exe" manage.py runserver 0.0.0.0:8001
pause
