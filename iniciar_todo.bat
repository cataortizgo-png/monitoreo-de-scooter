@echo off
title SCOOTER CONTROL - Todo en uno
cd /d "C:\Users\catao\OneDrive\Escritorio\proyecto_tres - copia"

echo ============================================
echo   SCOOTER CONTROL MUNICIPAL
echo ============================================
echo.

:: 1. Verificar PostgreSQL
echo [1/4] Verificando PostgreSQL...
call "C:\Users\catao\.conda\envs\amb310\python.exe" -c "import psycopg2; c=psycopg2.connect(host='localhost',dbname='scooter_db',user='scooter_admin',password='scooter_pass_2026');c.close();print('  OK')" 2>nul
if %errorlevel% neq 0 (
    echo  ! ERROR: PostgreSQL no responde. Revisa que el servicio este corriendo.
    echo  Presiona Ctrl+C y revisa Servicios ^> PostgreSQL
    pause
    exit /b
)

:: 2. Iniciar Django
echo [2/4] Iniciando Django en http://localhost:8001...
start "Django" /min "C:\Users\catao\.conda\envs\amb310\python.exe" manage.py runserver 0.0.0.0:8001
timeout /t 5 /nobreak >nul

:: 3. Verificar Django
echo [3/4] Verificando servidor...
call "C:\Users\catao\.conda\envs\amb310\python.exe" -c "import urllib.request; r=urllib.request.urlopen('http://127.0.0.1:8001/api/zonas',timeout=5); print('  OK' if r.status==200 else '  ERROR '+str(r.status))" 2>nul
if %errorlevel% neq 0 (
    echo  ! ERROR: Django no arranco. Revisa la ventana Django.
    pause
    exit /b
)

:: 4. Iniciar tunel Cloudflare (usa 127.0.0.1 para evitar problema IPv6 en Windows)
echo [4/4] Iniciando tunel publico...
echo.
set "LOGFILE=%TEMP%\cf_tun.log"
if exist "%LOGFILE%" del "%LOGFILE%"
start "Tunnel" /min "%LOCALAPPDATA%\cloudflared\cloudflared.exe" tunnel --url http://127.0.0.1:8001 --logfile "%LOGFILE%"
timeout /t 15 /nobreak >nul

:: Buscar URL del tunel
set "TUNNEL_URL="
for /f "tokens=*" %%a in ('findstr "trycloudflare" "%LOGFILE%" 2^>nul ^| findstr "https://"') do (
    set "LINE=%%a"
    setlocal enabledelayedexpansion
    set "LINE=!LINE:*https://=https://!"
    for /f "tokens=1 delims= " %%b in ("!LINE!") do set "TUNNEL_URL=%%b"
    endlocal
)
if "!TUNNEL_URL!"=="" (
    for /f "tokens=*" %%a in ('findstr "https://" "%LOGFILE%" 2^>nul') do (
        set "TUNNEL_URL=%%a"
    )
)

echo.
echo ============================================
echo   SERVIDORES ACTIVOS
echo ============================================
echo.
echo  LOCAL:     http://localhost:8001
echo  DASHBOARD: http://localhost:8001/super-dashboard/
echo.
if not "!TUNNEL_URL!"=="" (
    echo  PUBLICO:   !TUNNEL_URL!
    echo  DASHBOARD: !TUNNEL_URL!/super-dashboard/
) else (
    echo  PUBLICO:   (espera 10 segundos mas o revisa la ventana Tunnel)
)
echo.
echo  PAGINAS:
echo    Dashboard:    http://localhost:8001
echo    Super Panel:  http://localhost:8001/super-dashboard/
echo    Detecciones:  http://localhost:8001/detecciones/
echo    Alertas:      http://localhost:8001/alertas/
echo    Zonas:        http://localhost:8001/zonas/
echo    SmartCity:    http://localhost:8001/smartcity/
echo    Camara:       http://localhost:8001/video-feed/
echo.
echo  LOGIN: admin@municipalidad.cl / admin2026
echo.
echo ============================================
echo  Para cerrar: cierra esta ventana
echo ============================================
echo.
pause >nul
