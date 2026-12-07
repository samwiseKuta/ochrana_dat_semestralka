### WAF Detection (waf-detect:nginxgeneric) found on od.school.samuelkuta.tech

----
**Details**: **waf-detect:nginxgeneric** matched at od.school.samuelkuta.tech

**Protocol**: HTTP

**Full URL**: http://od.school.samuelkuta.tech/api/performers?search=rock&search=rock

**Timestamp**: Mon Dec 7 16:06:40 +0100 CET 2026

**Template Information**

| Key | Value |
| --- | --- |
| Name | WAF Detection |
| Authors | dwisiswant0, lu4nx, s4e-io |
| Tags | waf, tech, misc, discovery |
| Severity | info |
| Description | A web application firewall was detected. |
| CWE-ID | [CWE-200](https://cwe.mitre.org/data/definitions/200.html) |
| CVSS-Score | 0.00 |

**Request**
```http
POST /api/performers?search=rock&search=rock HTTP/1.1
Host: od.school.samuelkuta.tech
User-Agent: Mozilla/5.0 (Macintosh, Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15
Content-Length: 27
Content-Type: application/x-www-form-urlencoded
Accept-Encoding: gzip

_=<script>alert(1)</script>
```

**Response**
```http
HTTP/1.1 404 Not Found
Transfer-Encoding: chunked
Connection: keep-alive
Content-Type: text/html
Date: Mon, 07 Dec 2026 15:06:40 GMT
Etag: W/"6b140f5b-1644"
Server: nginx/1.18.0 (Ubuntu)

<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="theme-color" content="#292222">
<title>404 — Page Not Found</title>
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg viewBox='0 0 24 24' fill='none' stroke='%23e0d3f5' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' xmlns='http://www.w3.org/2000/svg'%3E%3Ccircle cx='12' cy='12' r='10'/%3E%3Cpolygon points='16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76'/%3E%3C/svg%3E">

<style>
:root {
    --main-bg: #292222;
    --main-fg: #e0d3f5;
    --muted-fg: #b6a9c5;
    --accent-warn: #e07a7a;
}

* {
    box-sizing: border-box;
}

html, body {
    margin: 0;
    padding: 0;
    min-height: 100%;
}

body {
    min-height: 100vh;
    padding: 20px;

    color: var(--main-fg);
    background-color: var(--main-bg);
    background-image: url("./assets/floating-cogs.svg");
    background-size: 25%;
    background-position: center;
    background-repeat: repeat;

    display: flex;
    align-items: center;
    justify-content: center;
    font-family: system-ui, sans-serif;
}

.center_div {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;

    width: 420px;
    max-width: 100%;
    min-height: 480px;
    padding: 40px 30px;

    border-radius: 20px;
    background-color: var(--main-bg);
    text-align: center;
}

.not_found_icon {
    width: 90px;
    height: 90px;
    margin-bottom: 30px;
    color: var(--main-fg);
}

.compass_needle {
    transform-origin: 12px 12px;
    animation: lost_wobble 5s ease-in-out infinite;
}

@keyframes lost_wobble {
    0%, 100% { transform: rotate(0deg); }
    25% { transform: rotate(28deg); }
    50% { transform: rotate(-18deg); }
    75% { transform: rotate(12deg); }
}

.status {
    display: inline-flex;
    align-items: center;
    gap: 9px;

    margin-bottom: 25px;
    padding: 9px 16px;

    border: 1px solid rgba(224, 211, 245, 0.2);
    border-radius: 20px;

    font-size: 0.85rem;
    color: var(--main-fg);
}

.status_dot {
    width: 9px;
    height: 9px;
    border-radius: 50%;
    background-color: var(--accent-warn);
    box-shadow: 0 0 10px rgba(224, 122, 122, 0.6);
}

.heading {
    width: 100%;
    margin-bottom: 20px;
}

.heading h1 {
    margin: 0;
    font-size: 2rem;
    font-weight: 650;
}

.heading p {
    margin-top: 12px;
    color: var(--muted-fg);
    font-size: 1rem;
    line-height: 1.7;
}

.actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 15px;
}

.btn_primary {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 8px;

    padding: 12px 24px;

    border-radius: 20px;
    background-color: var(--main-fg);
    color: var(--main-bg);

    font-size: 1rem;
    font-weight: 600;
    text-decoration: none;

    transition: box-shadow 0.2s ease,
                transform 0.2s ease;
}

.btn_primary:hover {
    box-shadow: -1px 4px 20px -3px var(--main-fg);
    transform: translateY(-2px);
}

.btn_secondary {
    display: inline-flex;
    justify-content: center;
    align-items: center;
    gap: 8px;

    padding: 12px 20px;

    border: 1px solid rgba(224, 211, 245, 0.25);
    border-radius: 20px;
    background-color: transparent;
    color: var(--main-fg);

    font-size: 1rem;
    font-weight: 500;
    text-decoration: none;
    cursor: pointer;
    font-family: inherit;

    transition: border-color 0.2s ease,
                transform 0.2s ease;
}

.btn_secondary:hover {
    border-color: var(--main-fg);
    transform: translateY(-2px);
}

.btn_primary:focus-visible,
.btn_secondary:focus-visible {
    outline: 2px solid var(--main-fg);
    outline-offset: 4px;
}

.footer {
    margin-top: 40px;
    color: var(--muted-fg);
    font-size: 0.8rem;
}

/* Mobile devices */
@media only screen and (max-width: 600px) {
    body {
        background-size: 55%;
        padding: 15px;
    }

    .center_div {
        min-height: 420px;
        padding: 30px 20px;
    }

    .heading h1 {
        font-size: 1.7rem;
    }

    .not_found_icon {
        width: 75px;
        height: 75px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .compass_needle {
        animation: none;
    }

    .btn_primary,
    .btn_secondary {
        transition: none;
    }
}
</style>
</head>

<body>

<main class="center_div">

    <svg class="not_found_icon"
         xmlns="http://www.w3.org/2000/svg"
         viewBox="0 0 24 24"
         fill="none"
         stroke="currentColor"
         stroke-width="1.3"
         stroke-linecap="round"
         stroke-linejoin="round"
         aria-hidden="true">

        <circle cx="12" cy="12" r="9"/>
        <path d="M12 3v1.5"/>
        <path d="M12 19.5V21"/>
        <path d="M3 12h1.5"/>
        <path d="M19.5 12H21"/>
        <polygo.... Truncated ....
```

References: 
- https://github.com/Ekultek/WhatWaf

**CURL command**
```sh
curl -X 'POST' -d '_=<script>alert(1)</script>' -H 'Content-Type: application/x-www-form-urlencoded' -H 'Host: od.school.samuelkuta.tech' -H 'User-Agent: Mozilla/5.0 (Macintosh, Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Safari/605.1.15' 'http://od.school.samuelkuta.tech/api/performers?search=rock&search=rock'
```

----

Generated by [Nuclei v3.11.1](https://github.com/projectdiscovery/nuclei)