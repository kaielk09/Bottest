# PlayerCHEATSstats Bot Tester

Bot testowy do kontrolowanego sprawdzania pluginu PlayerCHEATSstats na własnym serwerze Minecraft Java 1.21.11.

- Nick: Maciuszek53538
- Wersja: 1.21.11
- Platforma: Termux / Node.js
- Biblioteka: Mineflayer

## Co robi
1. Łączy się z podanym serwerem.
2. Wykonuje zwykły ruch: chodzenie, sprint, skoki i cofanie.
3. Wpisuje /pcs Maciuszek53538.
4. Próbuje odczytać tytuł i zawartość otwartego GUI.
5. Wysyła krótkie podsumowanie na czat i wypisuje szczegóły w Termuxie.

## Instalacja w Termux
```bash
pkg update -y
pkg install nodejs-lts git -y
git clone https://github.com/kaielk09/Bottest.git
cd Bottest
npm install
npm start
```

Można też uruchomić instalator:
```bash
curl -fsSL https://raw.githubusercontent.com/kaielk09/Bottest/main/install.sh | bash
```

## Uprawnienia
Nadaj botowi tylko potrzebne uprawnienie:
```
/lp user Maciuszek53538 permission set playercheatsstats.view true
```
Jeśli nie używasz LuckPerms, nadaj odpowiednią rangę lub OP ręcznie na własnym serwerze. OP nie jest wymagane, jeśli bot ma już playercheatsstats.view.

## Logowanie
- offline — serwery z online-mode=false lub odpowiednią konfiguracją proxy.
- microsoft — serwery online-mode; Mineflayer może poprosić o autoryzację Microsoft.

Nie wpisuj hasła do konta Microsoft w skrypcie ani w czacie.

## Ważne ograniczenia
- Testuj wyłącznie na serwerze, na którym masz zgodę administratora.
- Bot nie wykonuje cheatów ani nie próbuje omijać zabezpieczeń.
- Nie wykonuje testu fly: PlayerCHEATSstats pomija analizę ruchu w trybie creative/flying, więc taki test nie sprawdzałby detekcji.
- Odczyt GUI zależy od sposobu prezentacji danych przez plugin. Jeśli GUI używa niestandardowych komponentów, mogą być widoczne tylko w grze.
- Wynik nie potwierdza skuteczności detekcji; potrzebne są testy na żywo i kontrola fałszywych alarmów.
