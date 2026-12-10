---
title: "Analýza zabezpečení webové aplikace"
author: "Tomáš Dokoupil, Kuta Samuel"
date: "Prosinec 2026"
---
# Semestrální práce Ochrana dat | Varianta 1

## 1. Úvod
Tento projekt se soustředí na penetrační testování webu.

## !!!!
Toto README slouží jako popis projektu, dokumentace a a ukázka zranitelností s návodem na útoky.
Pro okomentovaný výstup z automatických
skenerů navštivte soubory [SAST-report.md](./SAST-report.md) a [DAST-report.md](./DAST-report.md)

Pokud čtete sjednocené PDF obsahujíčí README, DAST a SAST report, doporučujeme dokumenty projít
jednotlivě pro srozumitelnější čtení.

---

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

# Statická analýza zdrojového kódu pomocí nástroje [SEMGREP](https://github.com/semgrep/semgrep)

Tento dokument obsahuje popsanou zprávu nástroje **SEMGREP** použitého na statickou analýzu zdrojového kódu
[webu](od.school.samuelkuta.tech) ROCKSTORM.

Zpráva popisuje nalezené zranitelnosti ve zdrojovém kódu. Zranitelnosti jsou okomentovány a je 
navrženo řešení.

Zranitelností bylo celkem nalezeno 24. Zranitelnosti jsou očíslovány, a je vždy vytažen relevantní
úryvek ze SEMGREP zprávy. 


!!! Celá neupravená zpráva se nachází v `reports/semgrep/report.txt`

---


## │ 24 Code Findings │

## Backend zranitelnosti

Následující zranitelnosti se týkájí backend kódu aplikace. Relevantní soubor je `src/server.js`


### 1) Cross site request forgery - CSRF
```
    src/server.js
     ❱ javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage
          ❰❰ Blocking ❱❱
          A CSRF middleware was not detected in your express application. Ensure you are either using one such
          as `csurf` or `csrf` (see rule references) and/or you are properly doing CSRF validation in your    
          routes with a token or cookies.                                                                     
          Details: https://sg.run/BxzR                                                                        
                                                                                                              
            6┆ const app = express();

```

### Popis
Riziko této zranitelnosti je v tom, že backend neověřuje z jaké domény přichází request a slepě 
důvěřuje headers v přichozím requestu. Pokud server požaduje pro změnu dat např. session_id header
v requestu (který prohlížeč obdrží po přihlášení uživatele na stránce), pak by jiná aplikace z jiné
domény mohla zažádat o tuto změnu dat, a server by operaci provedl, protože kontrolu provádí pouze
podle přítomného session_id headeru, a nekontroluje odkud tento request přišel.

### Řešení
Přidat CSRF ověřování pomocí csrf tokenů. Každý request na změnu dat si nejdříve musí vyždádat od 
serveru token, který společne s session_id headerem umožní provést operaci.

Přidáme endpoint na získání tokenu, a ke každému endpointu který mění data
přidáme kontrolu tohoto tokenu.
`backend`
Příkladná implementace:
```
    const { generateToken, doubleCsrfProtection } = doubleCsrf({
      getSecret: () => 'replace-with-a-strong-random-secret', // Use process.env.CSRF_SECRET in production
      cookieName: '__Host-psifi.x-csrf-token', // Use 'x-csrf-token' if testing locally over HTTP without HTTPS
      cookieOptions: {
        sameSite: 'strict',
        secure: process.env.NODE_ENV === 'production',
        httpOnly: true,
      },
      getTokenFromRequest: (req) => req.headers['x-csrf-token'],
    });

    // 1. Endpoint for your frontend to fetch a CSRF token on page load
    app.get('/api/csrf-token', (req, res) => {
      const csrfToken = generateToken(req, res);
      res.json({ csrfToken });
    });

    // 2. Apply protection to all subsequent state-changing routes (POST, PUT, DELETE)
    app.use(doubleCsrfProtection);
```
`frontend` - Při načtení aplikace si zažádáme o tento token, a kdykoliv budeme žádat změnu dat
na serveru tak tento token přiložíme k requestu

```
    // Fetch token once when the app loads
    const res = await fetch('/api/csrf-token');
    const { csrfToken } = await res.json();

    // Include it in state-changing requests
    await fetch('/api/your-endpoint', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-csrf-token': csrfToken,
      },
      body: JSON.stringify({ data: 'example' }),
    });
```

### 2) SQL Injection
```
        ❯❯❱ javascript.sequelize.security.audit.sequelize-injection-express.express-sequelize-injection
        ❰❰ Blocking ❱❱
        Detected a sequelize statement that is tainted by user-input. This could lead to SQL injection if   
        the variable is user-controlled and is not properly sanitized. In order to prevent SQL injection, it
        is recommended to use parameterized queries or prepared statements.                                 
        Details: https://sg.run/gjoe                                                                        

        app.get('/api/performers', async (req, res) => {
            const search = req.query.search || '';
            try {
                const [rows] = await sequelize.query(
                    `SELECT id, name, genre, image FROM performers WHERE name LIKE '%${search}%' OR genre LIKE '%${search}%' ORDER BY name ASC`
                );
                res.json(rows);
            } catch (err) {
                res.status(500).json({ error: err.message });
            }
    });
```
### Popis
Backend při dotazování databáze vkládá do dotazu neošetřená data od uživatele. To otevírá zranitelnost
na SQL Injection, kde při vložení škodných dat lze provádět neoprávněné čtení či zápis do databáze

### Řešení
Ošetřit data před použitím v dotazu na databázi. Je mnoho způsobů jak tohoto docílit, zde je příklad
s použitím *prepared statement* pro ošetření, kde místo přímého vložení dat do dotazu použijeme
*bind* parametr který data vloží do dotazu později ošetřená.
```
    app.get('/api/performers', async (req, res) => {
        const search = req.query.search || '';
        try {
            const [rows] = await sequelize.query(
                'SELECT id, name, genre, image FROM performers WHERE name LIKE $search OR genre LIKE $search ORDER BY name ASC',
                {
                    bind: { search: `%${search}%` },
                }
            );
            res.json(rows);
        } catch (err) {
            res.status(500).json({ error: err.message });
        }
    });
```

### 3) Cross Site Scripting - XSS
```
    ❯❱ javascript.express.security.audit.xss.direct-response-write.direct-response-write
          ❰❰ Blocking ❱❱
          Detected directly writing to a Response object from user-defined input. This bypasses any HTML      
          escaping and may expose your application to a Cross-Site-scripting (XSS) vulnerability. Instead, use
          'resp.render()' to render safely escaped HTML.                                                      
          Details: https://sg.run/vzGl                                                                        
                                                                                                              
          159┆ res.send(`
          160┆     <!DOCTYPE html>
          161┆     <html lang="cs">
          162┆     <head><meta charset="UTF-8"><title>Vyhledávání - RockStorm</title></head>
          163┆     <body style="background:#111;color:#fff;font-family:sans-serif;padding:2rem;">
          164┆         <h2>Výsledky vyhledávání</h2>
          165┆         <p>Hledaný výraz: <strong>${query}</strong></p>
          166┆         <a href="/" style="color:#ff3b30;">← Zpět na web</a>
          167┆     </body>
          168┆     </html>
             [hid 1 additional lines, adjust with --max-lines-per-finding] 
```
### 4) Cross Site Scripting - XSS
```
    ❯❱ javascript.express.security.injection.raw-html-format.raw-html-format
          ❰❰ Blocking ❱❱
          User data flows into the host portion of this manually-constructed HTML. This can introduce a Cross-
          Site-Scripting (XSS) vulnerability if this comes from user-provided input. Consider using a         
          sanitization library such as DOMPurify to sanitize the HTML within.                                 
          Details: https://sg.run/5DO3                                                                        
                                                                                                              
          165┆ <p>Hledaný výraz: <strong>${query}</strong></p>
          166┆ <a href="/" style="color:#ff3b30;">← Zpět na web</a>
```
### Popis
Tato zranitelnost vzniká přímým vkládáním dat od uživatele do HTML v odpovědi serveru....
Pokud uživatel či útočník v datech pošle script, hrozí spuštění tohoto cizího skriptu.

### Řešení
Napřiklad ošetřením dat od uživatele před vložením do HTML odpovědi následujícím skriptem:
```
    function escapeHtml(str) {
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Inside your route handler:
    const safeQuery = escapeHtml(query);

    res.send(`
        <!DOCTYPE html>
        <html lang="cs">
        <head><meta charset="UTF-8"><title>Vyhledávání - RockStorm</title></head>
        <body style="background:#111;color:#fff;font-family:sans-serif;padding:2rem;">
            <h2>Výsledky vyhledávání</h2>
            <p>Hledaný výraz: <strong>${safeQuery}</strong></p>
            <a href="/" style="color:#ff3b30;">← Zpět na web</a>
        </body>
        </html>
    `);
```
### 5) Command Injection 
```
   ❯❯❱ javascript.lang.security.detect-child-process.detect-child-process
          ❰❰ Blocking ❱❱
          Detected calls to child_process from a function argument `req`. This could lead to a command  
          injection if the input is user controllable. Try to avoid calls to child_process, and if it is
          needed ensure user input is correctly sanitized or sandboxed.                                 
          Details: https://sg.run/l2lo                                                                  
                                                                                                        
    app.post('/api/ping', (req, res) => {
        const ip = req.body.ip || '127.0.0.1';
        const command = `ping -c 3 ${ip}`;

        exec(command, (error, stdout, stderr) => {
            res.json({
                command_executed: command,
                output: stdout || stderr || (error ? error.message : 'No output returned.')
            });
        });
    });
```
### Popis
Tato zranitelnost vzniká pokud spouštíme na serveru konzolový příkaz přímo z neošetřených dat
od uživatele. Uživatel či útočník může takto přikáz zřetězit a spouštět na serveru příkazy které by
neměl.

### Řešení
Místo přímo vkládání uživatelských dat do shellu můžeme napřiklád použít execFile který veškerá
data od uživatele bude brát jako jeden parametr pro náš příkaz a nebude možné řetězit příkazy.
Ideálně by samozřejmě by neměl nikdy uživatel mít přístup k shell serveru.
```
    const { execFile } = require('child_process');

    execFile('/usr/bin/ping', ['-c', '1', userHost], { timeout: 5000 }, (error, stdout, stderr) => {
        if (error) {
            return res.status(500).json({ error: 'Command failed' });
        }
        res.json({ output: stdout });
    });
```
## Frontend zranitelnosti
6 -> 24 Missing Integrity attribute
```
    public/index.html
    ❯❱ html.security.audit.missing-integrity.missing-integrity
    ❰❰ Blocking ❱❱
    This tag is missing an 'integrity' subresource integrity attribute. The 'integrity' attribute allows
    for the browser to verify that externally hosted files (for example from a CDN) are delivered       
    without unexpected manipulation. Without this attribute, if an attacker can modify the externally   
    hosted resource, this could lead to XSS and other types of attacks. To prevent this, include the    
    base64-encoded cryptographic hash of the resource (file) you’re telling the browser to fetch in the 
    'integrity' attribute for all externally hosted files.                                              
    Details: https://sg.run/krXA                                                                        

    7┆ <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-
    awesome/6.5.1/css/all.min.css" />                                        
    ⋮┆----------------------------------------
    13┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
    xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
    rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
    dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
    serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
    fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
    x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
```
                                             
### Popis
Nálsedující zranitelnost se nachází na každé HTML stránce kde je potřeba importovat CSS z cizí CDN.
Chybí atribut s ověřovacím hashem pro integritu příchozího souboru. Pokud je tato cizí CDN podlehne
útoku a očekávaný soubor je upraven na škodlivý nebo je po cestě ke klientovi upraven na škodlivý, 
tak se může opět spustit cizí škodlivý skript.

### Řešení 
Přidat integritní hash od provozovatele CDN podle kterého si browser soubor vždy ověří než ho načte
```
    <link 
      rel="stylesheet" 
      href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" 
      integrity="sha512-DTOQO9RWCH3ppGqcWaEA1BIZOC6xxalwEsw9c2QQeAIftl+Vegovlnee1c9QX4TctnWMn13TZye+giMm8e2LwA==" 
      crossorigin="anonymous" 
      referrerpolicy="no-referrer" 
    />
```
# Dynamické bezpečností testování pomocí nástroje [NUCLEI](https://docs.projectdiscovery.io/home)

Tento dokument obsahuje zprávu nástroje **nuclei** použitého na penetrační testování 
[webu](od.school.samuelkuta.tech) ROCKSTORM.


Zprávy nástroje jsou rozdělené na :
- generický test kde většiná nálezu jsou spíše informační fingerprints
serveru jako dns informace, chybějící headers, integrita souborů třetích stran, nginx verze a další.
- DAST zaměřený test který se snaží najít více kritické zranitelnosti

Veškeré zprávy lze najít ve formě markdown souborů v 
`reports/nuclei/nuclei_report_info/` a `reports/nuclei/nuclei_report_dast/`.

Zpráva nástroje nuclei je poněkud rozsáhla, a většina nálezů je již popsána. Jednotlivé nálezy
mají vždy k dispozici i konkrétní HTTP request a response podle kterého se dá nález ověřit.

Pro nejlepší zobrazení těchto zpráv doporučujeme využít nějakou formu markdown renderování v prohlížeči,
ať už lokální aplikace či nativní renderování markdownu na Githubu v repozitáři.

Zde budou popsány pouze nálezy označené s označením závažnosti `medium` a horší.
Nálezy budou očíslovány, a bude vždy nejprve vložen relevantní nález z Nuclei který bude následně
popsán.


Celkový počet nálezů : **129**
Počet popsaných nálezů: **6**

---

## 1) XSS (Cross site scripting) - závažnost `MEDIUM`

````
### Reflected Cross-Site Scripting (reflected-xss) found on od.school.samuelkuta.tech

----
**Details**: **reflected-xss** matched at od.school.samuelkuta.tech

**Protocol**: HTTP

**Full URL**: http://od.school.samuelkuta.tech/search?q=test'%22%3E%3C65716%3E

**Timestamp**: Mon Dec 7 15:57:02 +0100 CET 2026

**Template Information**

| Key | Value |
| --- | --- |
| Name | Reflected Cross-Site Scripting |
| Authors | pdteam, 0xkayala, amirhossein raeisi |
| Tags | xss, rxss, dast, vuln |
| Severity | medium |

**Request**
```http
GET /search?q=test'%22%3E%3C65716%3E HTTP/1.1
Host: od.school.samuelkuta.tech
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15
Accept-Encoding: gzip


```

**Response**
```http
HTTP/1.1 200 OK
Transfer-Encoding: chunked
Connection: keep-alive
Content-Type: text/html; charset=utf-8
Date: Mon, 07 Dec 2026 14:57:02 GMT
Etag: W/"1b8-qJnEjOk+TC2t48TI2Q3CNrSYuiQ"
Server: nginx/1.18.0 (Ubuntu)
X-Powered-By: Express


        <!DOCTYPE html>
        <html lang="cs">
        <head><meta charset="UTF-8"><title>Vyhledávání - RockStorm</title></head>
        <body style="background:#111;color:#fff;font-family:sans-serif;padding:2rem;">
            <h2>Výsledky vyhledávání</h2>
            <p>Hledaný výraz: <strong>test'"><65716></strong></p>
            <a href="/" style="color:#ff3b30;">← Zpět na web</a>
        </body>
        </html>
    
```


**CURL command**
```sh
curl -X 'GET' -d '' -H 'User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15' 'http://od.school.samuelkuta.tech/search?q=test'\\''%22%3E%3C65716%3E'
```

----

Generated by [Nuclei v3.11.1](https://github.com/projectdiscovery/nuclei)
````
### Popis
Jedná se o nález XSS zranitelnosti na endpointu `search/` kde je možné vložit script do
query parametru. Tento endpoint následně v odpovědi vrací neošetřený vstup přímo v HTML, čímž se 
skript okamžitě spustí.

### Řešení
Endpoint musí veškerá data v requestu řádně ošetřit, než jsou vložena do HTML.

## 2) SQL Injection - závažnost `CRITICAL`
````
### Error based SQL Injection (sqli-error-based:sqlite) found on od.school.samuelkuta.tech

----
**Details**: **sqli-error-based:sqlite** matched at od.school.samuelkuta.tech

**Protocol**: HTTP

**Full URL**: http://od.school.samuelkuta.tech/api/user?id=1'

**Timestamp**: Mon Dec 7 15:57:00 +0100 CET 2026

**Template Information**

| Key | Value |
| --- | --- |
| Name | Error based SQL Injection |
| Authors | geeknik, pdteam |
| Tags | sqli, error, dast, vuln |
| Severity | critical |
| Description | Direct SQL Command Injection is a technique where an attacker creates or alters existing SQL commands to expose hidden data,<br>or to override valuable ones, or even to execute dangerous system level commands on the database host.<br>This is accomplished by the application taking user input and combining it with static parameters to build an SQL query .<br> |

**Request**
```http
GET /api/user?id=1' HTTP/1.1
Host: od.school.samuelkuta.tech
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Safari/605.1.15
Accept-Encoding: gzip


```

**Response**
```http
HTTP/1.1 500 Internal Server Error
Content-Length: 51
Connection: keep-alive
Content-Type: application/json; charset=utf-8
Date: Mon, 07 Dec 2026 14:57:00 GMT
Etag: W/"33-qE+plVYO2br0/3Ux1gWjb9p2ES0"
Server: nginx/1.18.0 (Ubuntu)
X-Powered-By: Express

{"error":"SQLITE_ERROR: unrecognized token: \\"'\\""}
```

**Extra Information**

**Extracted results:**

- SQLITE_ERROR



**CURL command**
```sh
curl -X 'GET' -d '' -H 'User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.5 Safari/605.1.15' 'http://od.school.samuelkuta.tech/api/user?id=1'\\'''
```

----

Generated by [Nuclei v3.11.1](https://github.com/projectdiscovery/nuclei)
````

### Popis
Kritický nález na endpointu `api/user` kde je zranitelný query paramatetr `?id` na SQL Injection.
Endpoint vkládá do SQL dotazu obdržený parametr bez ošetření.

### Řešení
Endpoint musí veškere query parametry důkladně očistit než jsou použity SQL dotazu, ideálně vynutit
dodržení legitimních query parametrů a vrátit HTTP kod 400 (nesprávný dotaz).



## 3) SQL Injection - závažnost `CRITICAL`
````
### Error based SQL Injection (sqli-error-based:sqlite) found on od.school.samuelkuta.tech

----
**Details**: **sqli-error-based:sqlite** matched at od.school.samuelkuta.tech

**Protocol**: HTTP

**Full URL**: http://od.school.samuelkuta.tech/api/performers?search=rock'

**Timestamp**: Mon Dec 7 15:57:00 +0100 CET 2026

**Template Information**

| Key | Value |
| --- | --- |
| Name | Error based SQL Injection |
| Authors | geeknik, pdteam |
| Tags | sqli, error, dast, vuln |
| Severity | critical |
| Description | Direct SQL Command Injection is a technique where an attacker creates or alters existing SQL commands to expose hidden data,<br>or to override valuable ones, or even to execute dangerous system level commands on the database host.<br>This is accomplished by the application taking user input and combining it with static parameters to build an SQL query .<br> |

**Request**
```http
GET /api/performers?search=rock' HTTP/1.1
Host: od.school.samuelkuta.tech
User-Agent: Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_5_2; es-es) AppleWebKit/525.13 (KHTML, like Gecko) Version/3.1 Safari/525.13
Accept-Encoding: gzip


```

**Response**
```http
HTTP/1.1 500 Internal Server Error
Content-Length: 52
Connection: keep-alive
Content-Type: application/json; charset=utf-8
Date: Mon, 07 Dec 2026 14:57:00 GMT
Etag: W/"34-z0bNZ1H9DVbLXtTDZW3owismLOg"
Server: nginx/1.18.0 (Ubuntu)
X-Powered-By: Express

{"error":"SQLITE_ERROR: near \\"'%'\\": syntax error"}
```

**Extra Information**

**Extracted results:**

- SQLITE_ERROR



**CURL command**
```sh
curl -X 'GET' -d '' -H 'User-Agent: Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_5_2; es-es) AppleWebKit/525.13 (KHTML, like Gecko) Version/3.1 Safari/525.13' 'http://od.school.samuelkuta.tech/api/performers?search=rock'\\'''
```

----

Generated by [Nuclei v3.11.1](https://github.com/projectdiscovery/nuclei)
````
### Popis
Kritický nález na endpointu `api/performers` kde je zranitelný query paramatetr `?search` na SQL Injection.
Endpoint vkládá do SQL dotazu obdržený parametr bez ošetření.

### Řešení
Endpoint musí veškere query parametry důkladně očistit než jsou použity SQL dotazu, ideálně vynutit
dodržení legitimních query parametrů a vrátit HTTP kod 400 (nesprávný dotaz).

## 4) Node DEV Environment - závažnost `medium`
````
### Node.js Express NODE_ENV Development Mode (node-express-dev-env) found on od.school.samuelkuta.tech

----
**Details**: **node-express-dev-env** matched at od.school.samuelkuta.tech

**Protocol**: HTTP

**Full URL**: http://od.school.samuelkuta.tech/api/user?id=1&id=1

**Timestamp**: Mon Dec 7 16:06:09 +0100 CET 2026

**Template Information**

| Key | Value |
| --- | --- |
| Name | Node.js Express NODE_ENV Development Mode |
| Authors | flx |
| Tags | nodejs, express, misconfig, devops, cicd, trace, vuln |
| Severity | medium |
| Description | The Node.js application runs in development mode, which can expose sensitive information, such as source code and secrets, depending on the application.<br> |
| CWE-ID | [CWE-209](https://cwe.mitre.org/data/definitions/209.html) |
| CVSS-Score | 0.00 |
| shodan-query | X-Powered-By: Express |

**Request**
```http
GET /api/user?id=1&id=1 HTTP/1.1
Host: od.school.samuelkuta.tech
User-Agent: Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) ConnectPC Safari/537.36 Browser
Content-Length: 1
Connection: close
Content-Type: application/json
Accept-Encoding: gzip

t
```

**Response**
```http
HTTP/1.1 400 Bad Request
Connection: close
Content-Length: 1047
Content-Security-Policy: default-src 'none'
Content-Type: text/html; charset=utf-8
Date: Mon, 07 Dec 2026 15:06:09 GMT
Server: nginx/1.18.0 (Ubuntu)
X-Content-Type-Options: nosniff
X-Powered-By: Express

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Error</title>
</head>
<body>
<pre>SyntaxError: Unexpected token &#39;t&#39;, &quot;t&quot; is not valid JSON<br> &nbsp; &nbsp;at JSON.parse (&lt;anonymous&gt;)<br> &nbsp; &nbsp;at createStrictSyntaxError (/var/www/ochrana_dat/node_modules/body-parser/lib/types/json.js:139:10)<br> &nbsp; &nbsp;at parse (/var/www/ochrana_dat/node_modules/body-parser/lib/types/json.js:87:17)<br> &nbsp; &nbsp;at /var/www/ochrana_dat/node_modules/body-parser/lib/read.js:194:18<br> &nbsp; &nbsp;at AsyncResource.runInAsyncScope (node:async_hooks:206:9)<br> &nbsp; &nbsp;at invokeCallback (/var/www/ochrana_dat/node_modules/raw-body/index.js:238:16)<br> &nbsp; &nbsp;at done (/var/www/ochrana_dat/node_modules/raw-body/index.js:227:7)<br> &nbsp; &nbsp;at IncomingMessage.onEnd (/var/www/ochrana_dat/node_modules/raw-body/index.js:287:7)<br> &nbsp; &nbsp;at IncomingMessage.emit (node:events:524:28)<br> &nbsp; &nbsp;at endReadableNT (node:internal/streams/readable:1698:12)</pre>
</body>
</html>

```

References: 
- https://www.invicti.com/web-vulnerability-scanner/vulnerabilities/express-development-mode-is-enabled/
- https://www.synopsys.com/blogs/software-security/nodejs-mean-stack-vulnerabilities.html

**CURL command**
```sh
curl -X 'GET' -d 't' -H 'Connection: close' -H 'Content-Type: application/json' -H 'Host: od.school.samuelkuta.tech' -H 'User-Agent: Mozilla/5.0 (Windows NT 10.0; WOW64) AppleWebKit/537.36 (KHTML, like Gecko) ConnectPC Safari/537.36 Browser' 'http://od.school.samuelkuta.tech/api/user?id=1&id=1'
```

----

Generated by [Nuclei v3.11.1](https://github.com/projectdiscovery/nuclei)
````
### Popis
Backend běží ve vývojovém režimu. To odhaluje zranitelnost kde na špatný dotaz backend v odpovědi
pošle stack trace chyby, čímž útočník získává kontext backend struktury. Toto je odhaleno velikostí
odpovědi, která místo pár bytů je cca. 1 kbyte, obsahující stack trace v HTML. Zároveň je v odpovědi
přítomen header `X-Powered-By : Express` který prozrazuje backend aplikace.

### Řešení
Spouštět backend v production režimu pomocí úpravy ENV variable `NODE_ENV=production node server.js`.
Zároveň je vhodné neposílat header `X-Powered-By:` aby nebylo tak zřejmé jaká je backend struktura.
`const app = express();
app.disable('x-powered-by');`

## 5) XSS - závažnost `MEDIUM`
````
### Fuzzing Parameters - Cross-Site Scripting (xss-fuzz) found on od.school.samuelkuta.tech

----
**Details**: **xss-fuzz** matched at od.school.samuelkuta.tech

**Protocol**: HTTP

**Full URL**: http://od.school.samuelkuta.tech/search/?q=test&q=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-q%27%29%3E&redirect=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-redirect%27%29%3E&linkcheck=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-linkcheck%27%29%3E&port=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-port%27%29%3E&password=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-password%27%29%3E&target=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-target%27%29%3E&method=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-method%27%29%3E&note=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-note%27%29%3E&amount=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-amount%27%29%3E&set=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-set%27%29%3E&select=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-select%27%29%3E&cid=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-cid%27%29%3E&tag=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-tag%27%29%3E&keyword=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-keyword%27%29%3E

**Timestamp**: Mon Dec 7 16:07:19 +0100 CET 2026

**Template Information**

| Key | Value |
| --- | --- |
| Name | Fuzzing Parameters - Cross-Site Scripting |
| Authors | kazet |
| Tags | xss, generic, vuln |
| Severity | medium |
| Description | Cross-site scripting was discovered via a search for reflected parameter values in the server response via GET-requests.<br> |
| CWE-ID | [CWE-79](https://cwe.mitre.org/data/definitions/79.html) |
| CVSS-Score | 0.00 |
| parameters | q,s,search,id,action,keyword,query,page,keywords,url,view,cat,name,key,p,month,page_id,password,terms,token,type,unsubscribe_token,api,api_key,begindate,callback,categoryid,csrf_token,email,emailto,enddate,immagine,item,jsonp,l,lang,list_type,year |

**Request**
```http
GET /search/?q=test&q=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-q%27%29%3E&redirect=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-redirect%27%29%3E&linkcheck=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-linkcheck%27%29%3E&port=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-port%27%29%3E&password=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-password%27%29%3E&target=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-target%27%29%3E&method=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-method%27%29%3E&note=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-note%27%29%3E&amount=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-amount%27%29%3E&set=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-set%27%29%3E&select=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-select%27%29%3E&cid=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-cid%27%29%3E&tag=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-tag%27%29%3E&keyword=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-keyword%27%29%3E HTTP/1.1
Host: od.school.samuelkuta.tech
User-Agent: Mozilla/5.0 (Fedora; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36
Accept: */*
Accept-Language: en
Accept-Encoding: gzip


```

**Response**
```http
HTTP/1.1 200 OK
Transfer-Encoding: chunked
Connection: keep-alive
Content-Type: text/html; charset=utf-8
Date: Mon, 07 Dec 2026 15:07:19 GMT
Etag: W/"1cf-V5f04nWcI3Z4B7RxjjuMRs2GW6c"
Server: nginx/1.18.0 (Ubuntu)
X-Powered-By: Express


        <!DOCTYPE html>
        <html lang="cs">
        <head><meta charset="UTF-8"><title>Vyhledávání - RockStorm</title></head>
        <body style="background:#111;color:#fff;font-family:sans-serif;padding:2rem;">
            <h2>Výsledky vyhledávání</h2>
            <p>Hledaný výraz: <strong>test,'>"<svg/onload=confirm('xss-q')></strong></p>
            <a href="/" style="color:#ff3b30;">← Zpět na web</a>
        </body>
        </html>
    
```

**Extra Information**

**Metadata:**

- xss_param: redirect=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-redirect%27%29%3E&linkcheck=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-linkcheck%27%29%3E&port=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-port%27%29%3E&password=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-password%27%29%3E&target=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-target%27%29%3E&method=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-method%27%29%3E&note=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-note%27%29%3E&amount=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-amount%27%29%3E&set=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-set%27%29%3E&q=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-q%27%29%3E&select=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-select%27%29%3E&cid=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-cid%27%29%3E&tag=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-tag%27%29%3E&keyword=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-keyword%27%29%3E



**CURL command**
```sh
curl -X 'GET' -d '' -H 'Accept: */*' -H 'Accept-Language: en' -H 'User-Agent: Mozilla/5.0 (Fedora; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36' 'http://od.school.samuelkuta.tech/search/?q=test&q=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-q%27%29%3E&redirect=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-redirect%27%29%3E&linkcheck=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-linkcheck%27%29%3E&port=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-port%27%29%3E&password=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-password%27%29%3E&target=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-target%27%29%3E&method=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-method%27%29%3E&note=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-note%27%29%3E&amount=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-amount%27%29%3E&set=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-set%27%29%3E&select=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-select%27%29%3E&cid=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-cid%27%29%3E&tag=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-tag%27%29%3E&keyword=%27%3E%22%3Csvg%2Fonload=confirm%28%27xss-keyword%27%29%3E'
```

----

Generated by [Nuclei v3.11.1](https://github.com/projectdiscovery/nuclei)
````
### Popis
Na endpointu `/search` je zranitelný jakýkoliv query parametr na XSS útok. Endpoint vkládá veškeré 
query parametry přímo do HTML v odpovědi.

### Řešení
Vymahat přísnější a konkrétnější query parametry, veškeré data v query parametru řádně očistit před
vkládáním do HTML.


## 6) Generic Tokens - označená závažnost `UNKNOWN`, ve skutečnosti závažnost `CRITICAL`
````
### Generic Tokens (generic-tokens) found on od.school.samuelkuta.tech

----
**Details**: **generic-tokens** matched at od.school.samuelkuta.tech

**Protocol**: HTTP

**Full URL**: http://od.school.samuelkuta.tech/api/user?id=1

**Timestamp**: Mon Dec 7 16:14:05 +0100 CET 2026

**Template Information**

| Key | Value |
| --- | --- |
| Name | Generic Tokens |
| Authors | nadino, geeknik |
| Tags | exposure, token, generic, vuln |
| Severity | unknown |

**Request**
```http
GET /api/user?id=1 HTTP/1.1
Host: od.school.samuelkuta.tech
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36
Accept: */*
Accept-Language: en
Accept-Encoding: gzip


```

**Response**
```http
HTTP/1.1 200 OK
Content-Length: 139
Connection: keep-alive
Content-Type: application/json; charset=utf-8
Date: Mon, 07 Dec 2026 15:14:05 GMT
Etag: W/"8b-REgO2C+YXL8dxj/g9vVw7Mn/HtE"
Server: nginx/1.18.0 (Ubuntu)
X-Powered-By: Express

{"results":[{"id":1,"username":"admin","email":"admin@rockstorm.cz","role":"administrator","salary":150000,"password":"super_secret_xyz"}]}
```

**Extra Information**

**Extracted results:**

- password":"super_secret_xyz"



**CURL command**
```sh
curl -X 'GET' -d '' -H 'Accept: */*' -H 'Accept-Language: en' -H 'User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/111.0.0.0 Safari/537.36' 'http://od.school.samuelkuta.tech/api/user?id=1'
```

----

Generated by [Nuclei v3.11.1](https://github.com/projectdiscovery/nuclei)
````

### Popis
Zde jsou nalezena generická data bez ověření přístupnosti. Tento nález konkrétně označil nalezené
heslo v odpovědi endpointu `api/user`, který vrací data o uživateli. Závažnost nálezu je v praxi
kritická, endpoint bez jakéhokoliv ověření posílá data o vybraném uživateli podle query parametru `?id=x`

### Řešení
Endpoint by měl odpověd poslat pouze když obdrží request od přihlášeného uživatele, a pouze o 
přihlášeném uživateli. Je nutné dodat ověřování pomocí session udržované na serveru pro ověření
přihlášení, a request_tokenu pro ověření původu dotazu.
