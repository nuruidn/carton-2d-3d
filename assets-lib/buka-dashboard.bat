@echo off
cd /d "%~dp0"
if not exist node_modules (echo Menginstal dependensi... & call npm install)
start "" http://localhost:4173
node dashboard/server.js
