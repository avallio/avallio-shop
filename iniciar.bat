@echo off
setlocal enabledelayedexpansion
chcp 65001 >nul
title Avallio Shop - Inicializador Local

echo ============================================================
echo           AVALLIO SHOP - INICIALIZADOR LOCAL
echo ============================================================
echo.

:: 1. Definir diretorio base e identificar pasta do projeto
set "BASE_DIR=%~dp0"
cd /d "%BASE_DIR%"

set "STORE_DIR="
if exist "%BASE_DIR%apps\backend\medusa-config.ts" (
    set "STORE_DIR=%BASE_DIR%"
) else if exist "%BASE_DIR%my-medusa-store\apps\backend\medusa-config.ts" (
    set "STORE_DIR=%BASE_DIR%my-medusa-store"
) else if exist "%BASE_DIR%avallio-shop\apps\backend\medusa-config.ts" (
    set "STORE_DIR=%BASE_DIR%avallio-shop"
) else if exist "%BASE_DIR%..\apps\backend\medusa-config.ts" (
    set "STORE_DIR=%BASE_DIR%.."
) else if exist "%BASE_DIR%..\my-medusa-store\apps\backend\medusa-config.ts" (
    set "STORE_DIR=%BASE_DIR%..\my-medusa-store"
)

if not defined STORE_DIR (
    echo [ERRO] Pasta do projeto Avallio Shop nao encontrada!
    echo Verifique se os arquivos do projeto estao presentes.
    echo.
    pause
    exit /b 1
)

:: 2. Garantir que o Node.js esteja no PATH
set "PATH=%LOCALAPPDATA%\Programs\nodejs;C:\Users\GAMER\AppData\Local\Programs\nodejs;C:\Program Files\nodejs;%APPDATA%\npm;%PATH%"

:: 3. Verificar se o Node.js esta instalado
where node >nul 2>&1
if errorlevel 1 (
    echo [ERRO] Node.js nao foi encontrado no sistema!
    echo Por favor, instale o Node.js v22+ em https://nodejs.org/
    echo.
    pause
    exit /b 1
)

for /f "tokens=*" %%v in ('node -v') do set NODE_VERSION=%%v
echo [OK] Node.js detectado: !NODE_VERSION!

:: 4. Liberar portas 3100, 8000 e 9000 caso processos antigos estejam abertos
echo.
echo Verificando e liberando portas 3100, 8000 e 9000...
powershell -NoProfile -Command "3100, 8000, 9000 | ForEach-Object { Get-NetTCPConnection -LocalPort $_ -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess -Unique | Where-Object { $_ -gt 0 } | ForEach-Object { Stop-Process -Id $_ -Force -ErrorAction SilentlyContinue } }"
echo [OK] Portas 3100, 8000 e 9000 liberadas com sucesso.

:: 5. Verificar se PostgreSQL esta rodando na porta 5432
set "PG_RUNNING=0"
for /f "tokens=5" %%p in ('netstat -aon ^| findstr ":5432 " ^| findstr "LISTENING"') do (
    set "PG_RUNNING=1"
)

if "!PG_RUNNING!"=="1" (
    echo [OK] Banco de dados PostgreSQL detectado na porta 5432.
) else (
    echo [AVISO] Porta 5432 do PostgreSQL nao detectada. Verificando Docker...
    where docker >nul 2>&1
    if not errorlevel 1 (
        docker info >nul 2>&1
        if errorlevel 1 (
            if exist "C:\Users\GAMER\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe" (
                echo [INFO] Iniciando Docker Desktop...
                start "" "C:\Users\GAMER\AppData\Local\Programs\DockerDesktop\Docker Desktop.exe"
                echo Aguardando inicializacao do Docker...
                for /l %%i in (1,1,10) do (
                    docker info >nul 2>&1
                    if not errorlevel 1 goto DOCKER_PRONTO
                    ping 127.0.0.1 -n 3 >nul
                )
            ) else if exist "C:\Program Files\Docker\Docker\Docker Desktop.exe" (
                echo [INFO] Iniciando Docker Desktop...
                start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"
                echo Aguardando inicializacao do Docker...
                for /l %%i in (1,1,10) do (
                    docker info >nul 2>&1
                    if not errorlevel 1 goto DOCKER_PRONTO
                    ping 127.0.0.1 -n 3 >nul
                )
            )
        )
        :DOCKER_PRONTO
        docker info >nul 2>&1
        if not errorlevel 1 (
            docker inspect avallio-shop-postgres-1 >nul 2>&1
            if not errorlevel 1 (
                docker start avallio-shop-postgres-1 >nul 2>&1
                echo [OK] Container avallio-shop-postgres-1 iniciado.
            ) else (
                docker inspect medusa-postgres >nul 2>&1
                if not errorlevel 1 (
                    docker start medusa-postgres >nul 2>&1
                    echo [OK] Container PostgreSQL iniciado.
                ) else (
                    if exist "!STORE_DIR!\infra\docker-compose.yml" (
                        docker compose -f "!STORE_DIR!\infra\docker-compose.yml" up -d postgres
                        echo [OK] PostgreSQL iniciado via Docker Compose.
                    )
                )
            )
        ) else (
            echo [AVISO] Certifique-se de que o PostgreSQL ou Docker Desktop esteja aberto!
        )
    )
)

:: 6. Iniciar Checkout 2.0 caso exista
set "CHECKOUT_DIR=%BASE_DIR%modular-rea\avallio-checkout"
if exist "!CHECKOUT_DIR!\package.json" (
    echo [INFO] Iniciando servico Checkout 2.0 na porta 3100...
    start "Avallio Checkout 2.0" /d "!CHECKOUT_DIR!" /min cmd /c "npm run dev"
)

:: 7. Entrar na pasta do projeto e executar
cd /d "!STORE_DIR!"

echo.
echo ============================================================
echo  INICIANDO AVALLIO SHOP
echo.
echo  * Vitrine da Loja Storefront:   http://localhost:8000
echo  * Painel Admin Avallio:         http://localhost:9000/app
echo    - Modulo Checkout 2.0:        http://localhost:9000/app/checkout-2
echo  * Servico Checkout 2.0:         http://localhost:3100
echo  * API Backend:                  http://localhost:9000
echo ============================================================
echo.
echo Aguardando inicializacao dos servicos para abrir o navegador...
echo.
start /b powershell -NoProfile -Command "Start-Sleep -Seconds 3; for ($i=0; $i -lt 60; $i++) { $ok9 = $false; $ok8 = $false; try { if ((Invoke-WebRequest -Uri 'http://localhost:9000/health' -UseBasicParsing -TimeoutSec 1).StatusCode -eq 200) { $ok9 = $true } } catch {}; try { $c8 = (Invoke-WebRequest -Uri 'http://localhost:8000' -UseBasicParsing -TimeoutSec 1).StatusCode; if ($c8 -ge 200 -and $c8 -lt 400) { $ok8 = $true } } catch {}; if ($ok9 -and $ok8) { break }; Start-Sleep -Seconds 2 }; Start-Process 'http://localhost:8000'; Start-Process 'http://localhost:9000/app'"

echo Executando 'npm run dev'... Mantenha esta janela aberta.
echo.
call npm.cmd run dev
if errorlevel 1 call npm run dev
pause
exit /b 0
