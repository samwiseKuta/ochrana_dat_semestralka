### Missing Subresource Integrity (missing-sri) found on od.school.samuelkuta.tech

----
**Details**: **missing-sri** matched at od.school.samuelkuta.tech

**Protocol**: HTTP

**Full URL**: http://od.school.samuelkuta.tech/

**Timestamp**: Mon Dec 7 16:15:10 +0100 CET 2026

**Template Information**

| Key | Value |
| --- | --- |
| Name | Missing Subresource Integrity |
| Authors | lucky0x0d, pulsesecurity.co.nz, sullo amarsct |
| Tags | compliance, js, css, sri, misconfig, vuln |
| Severity | info |
| Description | Checks if external script and stylesheet tags in the HTML response are missing the Subresource Integrity (SRI) attribute.<br> |
| CWE-ID | [CWE-353](https://cwe.mitre.org/data/definitions/353.html) |
| CVSS-Score | 0.00 |

**Request**
```http
GET / HTTP/1.1
Host: od.school.samuelkuta.tech
User-Agent: Mozilla/5.0 (ZZ; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36
Accept: */*
Accept-Language: en
Accept-Encoding: gzip


```

**Response**
```http
HTTP/1.1 200 OK
Transfer-Encoding: chunked
Cache-Control: public, max-age=0
Connection: keep-alive
Content-Type: text/html; charset=utf-8
Date: Mon, 07 Dec 2026 15:15:10 GMT
Etag: W/"42cc-1a2414bced9"
Last-Modified: Fri, 04 Dec 2026 13:43:36 GMT
Server: nginx/1.18.0 (Ubuntu)
X-Powered-By: Express

<!DOCTYPE html>
<html lang="cs">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="src/styles/index.css">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
    <title>RockStorm Festival</title>
    <script src="src/data/data.js" defer></script>
    <script src="src/js/lib/lib.js" defer></script>
    <script src="src/js/info.js" defer></script>
    <script src="src/js/index.js" defer></script>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">
</head>
<body>
    <header>
        <div class="logo-wrapper">
            <a href="index.html">
                <h1>ROCK<span>STORM</span></h1>
                <p>10 years</p>
            </a>
        </div>

        <button class="menu-toggle" aria-label="Otevřít menu" aria-expanded="false">
            <span></span>
            <span></span>
            <span></span>
        </button>

        <nav class="nav-menu">
            <a href="index.html" class="active">Domov</a>
            <a href="src/pages/program.html">Program</a>
            <a href="src/pages/stage.html">Stage</a>
            <a href="src/pages/lineup.html">Účinkující</a>
            <a href="src/pages/info.html">Informace</a>
            <a href="src/pages/tickets.html" class="cta-btn">Koupit lístky</a>
            
            <!-- Ikona účtu s rozbalovacím menu -->
            <div class="account-dropdown">
                <button class="account-btn" id="accountBtn" aria-label="Účet" aria-expanded="false">
                    <i class="fa-regular fa-user"></i>
                </button>
                <div class="account-menu" id="accountMenu">
                    <a href="src/pages/schedule.html"><i class="fa-regular fa-calendar-check"></i> Můj harmonogram</a>
                    <a href="src/pages/login.html"><i class="fa-solid fa-right-to-bracket"></i> Přihlášení</a>
                </div>
            </div>
        </nav>
    </header>

    <main>
        <!-- 1. HERO SECTION -->
        <section class="hero-section">
            <p class="hero-anniversary">10. VÝROČÍ · 2027</p>
            <h1>
                HLASITĚJI.<br>
                <span>TVRDĚJI.</span><br>
                SPOLU.
            </h1>
            <div class="hero-details">
                <div>
                    <p>KDY</p>
                    <h3>12. – 14. ČERVNA 2027</h3>
                </div>
                <div>
                    <p>KDE</p>
                    <h3>PRAHA, LETIŠTĚ LETŇANY</h3>
                </div>
            </div>
            <a href="src/pages/tickets.html" class="hero-button">
                KOUPIT LÍSTKY
                <span>→</span>
            </a>
        </section>

        <!-- 2. BĚŽÍCÍ ŘÁDKY ÚČINKUJÍCÍCH (Marquee) -->
        <section class="lineup-marquee-section" aria-label="Účinkující kapely">
            <div class="marquee-row" data-direction="left">
                <div class="marquee-track" id="marqueeRow1"></div>
            </div>
            <div class="marquee-row" data-direction="right">
                <div class="marquee-track" id="marqueeRow2"></div>
            </div>
            <div class="marquee-row" data-direction="left">
                <div class="marquee-track" id="marqueeRow3"></div>
            </div>
        </section>

        <!-- 3. SROVNÁNÍ VSTUPENEK -->
        <section class="tickets-section">
            <div class="section-header">
                <p>VSTUPENKY 2027</p>
                <h2>VYBER SI SVŮJ ZÁŽITEK</h2>
            </div>

            <div class="tickets-grid">
                <!-- Ticket 1 -->
                <div class="ticket-card">
                    <div class="ticket-header">
                        <h3>JEDNODENNÍ</h3>
                        <p class="ticket-price">1 890 Kč</p>
                    </div>
                    <ul class="ticket-features">
                        <li><i class="fa-solid fa-check"></i> Vstup na 1 vybraný den</li>
                        <li><i class="fa-solid fa-check"></i> Přístup ke všem 4 stagím</li>
                        <li><i class="fa-solid fa-check"></i> Základní festivalová zóna</li>
    .... Truncated ....
```

**Extra Information**

**Extracted results:**

- https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css


References: 
- https://cheatsheetseries.owasp.org/cheatsheets/Third_Party_Javascript_Management_Cheat_Sheet.html#subresource-integrity
- https://developer.mozilla.org/en-US/docs/Web/Security/Subresource_Integrity

**CURL command**
```sh
curl -X 'GET' -d '' -H 'Accept: */*' -H 'Accept-Language: en' -H 'User-Agent: Mozilla/5.0 (ZZ; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36' 'http://od.school.samuelkuta.tech/'
```

----

Generated by [Nuclei v3.11.1](https://github.com/projectdiscovery/nuclei)