@echo off
title SCOOTER CONTROL - Tunel Publico
cd /d "C:\Users\catao\OneDrive\Escritorio\proyecto_tres - copia"
echo ============================================
echo   INICIAR TUNEL PUBLICO
echo ============================================
echo.
echo  Necesitas internet y que Django ya este corriendo
echo  en http://127.0.0.1:8001
echo.
echo  Metodo 1: Cloudflare Tunnel (recomendado)
echo  Metodo 2: localhost.run (alternativa)
echo.
set /p M="Elige metodo (1 o 2): "

if "%M%"=="1" goto cloudflare
if "%M%"=="2" goto localrun
goto end

:cloudflare
echo.
echo  Iniciando Cloudflare Tunnel...
echo  Usando 127.0.0.1 en vez de localhost para evitar problema IPv6 de Windows
echo  La URL aparecera abajo en ~15 segundos...
echo.
"%LOCALAPPDATA%\cloudflared\cloudflared.exe" tunnel --url http://127.0.0.1:8001
goto end

:localrun
echo.
echo  Iniciando localhost.run...
echo  La URL aparecera abajo (formato https://XXXX.lhr.life)
"C:\Windows\System32\OpenSSH\ssh.exe" -o StrictHostKeyChecking=no -o ServerAliveInterval=30 -R 80:localhost:8001 nokey@localhost.run
goto end

:end
pause
