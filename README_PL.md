# Crypto Scanner PRO V1.0

Responsywna aplikacja webowa do odczytu sald publicznych adresów BNB Smart Chain (BEP20). Działa w Safari na iPhonie oraz w przeglądarce na komputerze.

## Funkcje
- połączenie z BNB Smart Chain (Chain ID 56) przez JSON-RPC;
- dodawanie publicznych adresów EVM do listy;
- odczyt natywnego salda BNB oraz salda USDT BEP20;
- ręczne i automatyczne skanowanie co 30 sekund;
- powiadomienia przeglądarki o dodatnim saldzie (gdy przeglądarka i system na to pozwalają);
- lista wyników i liczniki.

## Uruchomienie na komputerze
Wymagany Python 3.10+.

```bash
python -m venv .venv
# Linux/macOS:
source .venv/bin/activate
# Windows PowerShell:
# .venv\\Scripts\\Activate.ps1
pip install -r requirements.txt
python app.py
```

Otwórz `http://127.0.0.1:5000`.

## Otworzenie na iPhonie
1. Uruchom aplikację na komputerze.
2. Upewnij się, że iPhone i komputer są w tej samej sieci Wi-Fi.
3. Odczytaj lokalny adres IP komputera (np. `192.168.1.20`).
4. W Safari na iPhonie otwórz `http://192.168.1.20:5000`.
5. Zezwól na powiadomienia, jeśli Safari/iOS wyświetli taką możliwość. Powiadomienia webowe na iOS mogą wymagać dodania strony do ekranu początkowego i uruchamiania jej jako aplikacji webowej.

## Bezpieczeństwo i ograniczenia
- Aplikacja jest tylko do odczytu. Nie łączy się z kontem giełdy ani portfelem i nie wykonuje transakcji.
- Nie wklejaj seed phrase, kluczy prywatnych ani haseł.
- Skaner sprawdza wyłącznie adresy dodane przez użytkownika. Nie wyszukuje automatycznie wszystkich istniejących portfeli w sieci i nie odtwarza kluczy.
- Saldo USDT jest odczytywane z kontraktu USDT na BSC przy założeniu 18 miejsc dziesiętnych.
- Publiczny RPC może mieć limity, przerwy lub ograniczenia. Dla stabilniejszej pracy ustaw własny endpoint w zmiennej `BSC_RPC_URL`.
- To lokalny prototyp. Przed wystawieniem do internetu należy dodać HTTPS, uwierzytelnianie, limity zapytań i ochronę przed nadużyciami.
