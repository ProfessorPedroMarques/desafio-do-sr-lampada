@echo off
chcp 65001 >nul
title Desafio do Sr. Lampada
cd /d "%~dp0"
if not defined PORT set PORT=3000

rem ------------------------------------------------------------------
rem  Liga o Desafio do Sr. Lampada neste computador e abre o jogo.
rem  Deixe esta janela aberta durante o evento. Para desligar, feche-a.
rem  (Arquivo sem acentos de proposito: o cmd do Windows nao entende.)
rem ------------------------------------------------------------------

where node >nul 2>nul
if errorlevel 1 goto semnode

rem Se o jogo ja estiver ligado, so abre o navegador.
powershell -NoProfile -Command "try { Invoke-WebRequest http://localhost:%PORT%/api/saude -UseBasicParsing -TimeoutSec 2 | Out-Null; exit 0 } catch { exit 1 }"
if not errorlevel 1 goto jaligado

if exist node_modules goto montar
echo Instalando o jogo pela primeira vez. Isso pode levar alguns minutos...
call npm install
if errorlevel 1 goto erro

:montar
echo Preparando o jogo...
call npm run build --silent
if errorlevel 1 goto erro

if exist ferramentaspiper goto ligar
echo Instalando a voz do Sr. Lampada...
call npm run voz:instalar

:ligar
echo.
echo O Desafio do Sr. Lampada vai abrir no navegador em instantes.
echo Deixe esta janela aberta durante o evento.
echo.
start "" /b powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 4; try { Start-Process msedge -ArgumentList '--start-fullscreen','http://localhost:%PORT%' -ErrorAction Stop } catch { Start-Process 'http://localhost:%PORT%' }"
call npm start
goto :eof

:jaligado
echo O jogo ja esta ligado. Abrindo o navegador...
powershell -NoProfile -WindowStyle Hidden -Command "Start-Sleep -Seconds 0; try { Start-Process msedge -ArgumentList '--start-fullscreen','http://localhost:%PORT%' -ErrorAction Stop } catch { Start-Process 'http://localhost:%PORT%' }"
goto :eof

:semnode
echo O Node.js nao esta instalado neste computador.
echo Baixe a versao LTS em https://nodejs.org, instale e abra este arquivo de novo.
pause
exit /b 1

:erro
echo.
echo Algo deu errado. Veja as mensagens acima e chame o professor responsavel.
pause
exit /b 1
