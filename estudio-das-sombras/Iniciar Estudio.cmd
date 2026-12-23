@echo off
title Estudio das Sombras
cd /d "%~dp0"
set "APP=estudio.mjs"
if not exist "%APP%" set "APP=estudio-das-sombras\estudio.mjs"
if not exist "%APP%" (
  echo.
  echo   Nao achei os arquivos do estudio ao lado deste iniciador.
  echo   Se voce abriu de dentro do ZIP, extraia tudo para uma pasta e tente de novo.
  echo.
  pause
  exit /b 1
)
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
node "%APP%" abrir
if errorlevel 1 pause
