# Analýza zabezpečení webové stránky
## Semestrální práce Ochrana dat | Varianta 1
## Tomáš Dokoupil, Samuel Kuta

## Obsah
- [1. Introduction](#1-introduction)
- [2. Installation](#2-installation)
  - [2.1 Prerequisites](#21-prerequisites)
  - [2.2 Quick Start](#22-quick-start)
- [3. Configuration Options](#3-configuration-options)
- [4. Frequently Asked Questions](#4-frequently-asked-questions)

---

## 1. Úvod
Tento projekt se soustředí na penetrační testování webové stránky.

## !!!!
Toto README slouží jako popis projektu, dokumentace a a ukázka zranitelností s návodem na útoky.
Pro okomentovaný výstup z automatických
skenerů navštivte soubory [SAST-report.md](./SAST-report.md) a [DAST-report.md](./DAST-report.md)

**Účel** tohoto testování je nalezení bezpečnostních hrozeb, jejich vysvětlení a následný návrh
na napravení.

**Způsob** testování je rozdělen do dvou sekcí, **Analýza** zdrojového kódu a **Vnější** testování
zranitelnosti. Pro oba způsoby testování budou použité skenovácí nástroje


## 2. Web který testujeme
[Testovaný web](http://od.school.samuelkuta.tech/src/pages/stage.html) je námi vytvořený, slouží 
jako demo webu pro fiktivní hudebni festival [Rockstorm](http://od.school.samuelkuta.tech/src/pages/stage.html)

Web je sestaven tak, aby prezentoval některé běžné zranitelnosti. Více v sekci 4.

Screenshot domovské stránky webu:
![screenshot_stránky](./resources/rockstorm-screenshot.png)

### 2.1 Architektura webu
Web se skládá z jednoduchého backendu - [Express.js](https://expressjs.com/) a [SQLite](https://www.sqlite.org/)
a ještě jednoduššího frontendu - js/html/css.

Veškeré backend soubory se nachází v adresáři **src/** a frontend se nacházi v adresáři **public/**

Web prezentuje jednoduchá data jako účinkující festivalu, rozvrh akcí a osobní harmonogramy uživatelů.

Frontend se dotazuje na jednoduché endpointy které nalezneme v `src/server.js'. Tyto endpointy se
dotazují pomocí SQL jednoduché SQLite databáze.

Web obsahuje ve zdrojovém kódu několik zranitelností, od kódu zranitelného na SQL Injection nebo XSS,
či HTML ve kterém se 'skrývá' přístup k admin uživateli.

## 3. Pentest
Penetrační testování se bude zaměřovat na následující dvě oblasti:
### 3.1. Statická analýza zdrojového kódu (SAST)
Analýza zdrojového kódu pomocí nástroje [SEMGREP](https://github.com/semgrep/semgrep). Jedná se o 
open source nástroj který hledá známé předdefinované **vzory** v kódu které mohou vést k bezpečnostní
hrozbě.

K tomuto testování je potřeba mít ke zdrojovému kódu přístup a nezkoumá širší runtime context testované
aplikace.

![semgrep-screenshot](./resources/semgrep.png)


### 3.2. Vnější testování zranitelnosti
Testování již běžící webové stránky z venku, tedy jestli je zranitelná vůči známým útokům v runtime
stavu. Testování bude provedeno nástrojem [Nuclei](https://github.com/projectdiscovery/nuclei).

Open-source nástroj který po spuštění pomocí definovaných předloh neboli templates zkoumá 
zranitelnosti a dostupné fingerprints na cílových URL/IP adresách, a je schopný provádět i 
takzvané *fuzz* neboli *DAST* testování pro odhalení kritických zranitelností jako SQLi, XSS a další.

![semgrep-screenshot](./resources/nuclei.png)

## 4. Zabudované zranitelnosti a jejich spouštění

- **SQL Injection**
Tento útok můžeme provést např. při přihlašování uživatele, nebo při vyhledávání účinkujících

Při přihlášení:
Stačí zadat `admin@rockstorm.cz' --` do přihlašovacího pole, a s jakýmkoliv heslem se přihlásíme
jako admin uživatel.

![ukazka_utoku](./resources/login-sql-injection.png)

Při vyhledávání:
Stačí zadat `zzz' UNION SELECT id, username || ' : ' || password, email || ' (' || role || ')', 'src/assets/bands/p01.jpg' FROM users --` do pole,
a místo kartiček s učinkujícími vidíme uživatele a jejich hesla

![ukazka_utoku](./resources/sql-injection-search.png)

- **Stored XSS**
Tento útok můžeme provést když při registraci vložíme script do uživatelského jména.
Registrujeme se s následujícím uživatelským jménem:
`RockFan <img src=x onerror="alert('Stored XSS! Session: ' + localStorage.getItem('currentUser'))">`

Jakmile se přihlásíme jako tento uživatel pomocí zadaného emailu, jsme přesměrování na nás harmonogram
kde se okamžitě spustí uložený skript.

![ukazka_utoku](./resources/stored-xss.png)

- **Reflected XSS**
Tento útok provedeme fabrikací URL parametru při vyhledávání programu.
Stačí navštívit následující URL, a spustí se náš skript:
`od.samuelkuta.tech/src/pages/program.html?band=<img src=x onerror="alert('Reflected XSS!')">`

- **IDOR - Insecure direct object reference**
Útok můžeme provést tak že do URL na harmonogram zadáme ID uživatele. Následně si můžeme prohlédnout
harmonogram uživatele jako odpověd backendu který si neověřuje přístupy a slepě důvěřuje parametrům 
v URL.
`od.samuelkuta.tech/api/schedule/1`
![ukazka_utoku](./resources/IDOR.png)

- **Command Injection**
Tento útok můžeme provést tak, že se přihlásíme jako admin, např. využitím předchozího příkladu.
Na stránce informace máme k dispozici pole kterým se má otestovat dostupnost zařízení pomocí příkazu
`ping` který se spustí na serveru. Můžeme zřetězit tento příkaz a začít na serveru spouštět jiné příkazy
`127.0.0.1; whoami; ls -la`

![ukazka_utoku](./resources/command-injection.png)

