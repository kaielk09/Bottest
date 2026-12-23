#!/data/data/com.termux/files/usr/bin/bash
set -e
echo "=== Instalator PlayerCHEATSstats Bot Tester ==="
pkg update -y
pkg install nodejs-lts git -y
if [ -d "Bottest" ]; then cd Bottest; else git clone https://github.com/kaielk09/Bottest.git && cd Bottest; fi
npm install
echo
echo "Instalacja zakończona. Uruchom: npm start"
