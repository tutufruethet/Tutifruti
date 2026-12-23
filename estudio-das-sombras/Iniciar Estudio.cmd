@echo off
title Estudio das Sombras
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo   Falta o Node.js neste computador.
  echo   Vou abrir a pagina oficial. Instale a versao LTS e abra este arquivo de novo.
  echo.
  start "" https://nodejs.org/
  pause
  exit /b 1
)
if exist "estudio.mjs" (node "estudio.mjs" abrir) else (node "estudio-das-sombras\estudio.mjs" abrir)
if errorlevel 1 pause
