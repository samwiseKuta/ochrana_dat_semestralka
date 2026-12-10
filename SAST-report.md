---
title: "SAST Zpráva"
author: "Tomáš Dokoupil, Kuta Samuel"
date: "December 2026"
---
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
                
