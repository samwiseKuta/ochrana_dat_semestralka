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
Tato semestrální práce se soustředí na penetrační testování webové stránky.

**Účel** tohoto testování je nalezení bezpečnostních hrozeb, jejich vysvětlení a následný návrh
na napravení.

**Způsob** testování je rozdělen do dvou sekcí, **Analýza** zdrojového kódu a **Vnější** testování
zranitelnosti. Pro oba způsoby testování budou použité skenovácí nástroje


## 2. Webová stránka
[Testovaná stránka](http://od.school.samuelkuta.tech/src/pages/stage.html) je námi vytvořená, slouží 
jako demo hlavního webu pro fiktivní hudebni festival [Rockstorm](http://od.school.samuelkuta.tech/src/pages/stage.html)

![screenshot_stránky](./resources/rockstorm-screenshot.png)


## 3. Pentest
Penetrační testování se bude zaměřovat na následující dvě oblasti:
### 3.1. Statická analýza zdrojového kódu (SAST)
Analýza zdrojového kódu pomocí nástroje [SEMGREP](https://github.com/semgrep/semgrep). Jedná se o 
open source nástroj který hledá známé předdefinované **vzory** v kódu které mohou vést k bezpečnostní
hrozbě.

K tomuto testování je potřeba mít ke zdrojovému kódu přístup a nezkoumá širší runtime context testované
aplikace.


### 3.2. Vnější testování zranitelnosti
Testování již běžící webové stránky z venku, tedy jestli je zranitelná vůči známým útokům v runtime
stavu. Testování bude provedeno dvěma následujícími nástroji :
- [nuclei](https://github.com/projectdiscovery/nuclei).
Open-source nástroj který po spuštění pomocí definovaných předloh neboli templates zkoumá 
zranitelnosti na cílových URL/IP adresách.

- [PenTest Tools Website Scanner](https://pentest-tools.com/website-vulnerability-scanning/website-scanner/scans/OCJeL1bLl0mdXpmC?view_report=true)
Webový nástroj umožňující scan webových stránek pro nalezení zranitelností.

