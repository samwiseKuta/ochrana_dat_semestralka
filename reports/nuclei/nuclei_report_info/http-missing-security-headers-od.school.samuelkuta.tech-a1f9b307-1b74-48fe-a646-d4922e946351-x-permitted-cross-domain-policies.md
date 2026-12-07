### HTTP Missing Security Headers (http-missing-security-headers:x-permitted-cross-domain-policies) found on od.school.samuelkuta.tech

----
**Details**: **http-missing-security-headers:x-permitted-cross-domain-policies** matched at od.school.samuelkuta.tech

**Protocol**: HTTP

**Full URL**: http://od.school.samuelkuta.tech/api/festival

**Timestamp**: Mon Dec 7 16:15:09 +0100 CET 2026

**Template Information**

| Key | Value |
| --- | --- |
| Name | HTTP Missing Security Headers |
| Authors | socketz, geeknik, g4l1t0, convisoappsec, kurohost, dawid-czarnecki, forgedhallpass, jub0bs, userdehghani, celbahraoui, safejulian |
| Tags | misconfig, headers, generic, vuln |
| Severity | info |
| Description | This template searches for missing HTTP security headers. The impact of these missing headers can vary.<br> |
| CWE-ID | [CWE-693](https://cwe.mitre.org/data/definitions/693.html) |
| CVSS-Score | 0.00 |

**Request**
```http
GET /api/festival HTTP/1.1
Host: od.school.samuelkuta.tech
User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.4 Safari/605.1.15
Accept: */*
Accept-Language: en
Accept-Encoding: gzip


```

**Response**
```http
HTTP/1.1 200 OK
Content-Length: 14863
Connection: keep-alive
Content-Type: application/json; charset=utf-8
Date: Mon, 07 Dec 2026 15:15:09 GMT
Etag: W/"3a0f-+nGN99UcjSMHaB/+PTZe4U5nn80"
Server: nginx/1.18.0 (Ubuntu)
X-Powered-By: Express

{"venues":[{"id":"v01","name":"Thunder Stage","type":"Hlavní Open-air","capacity":25000},{"id":"v02","name":"The Hangar","type":"Krytá hala","capacity":8000},{"id":"v03","name":"Sonic Shelter","type":"Alternativní stage","capacity":6500},{"id":"v04","name":"Rebel Corner","type":"Malá Stage","capacity":4200}],"performers":[{"id":"p01","name":"Iron Echo","genre":"Heavy Metal","image":"src/assets/bands/p01.jpg"},{"id":"p02","name":"Prague Punk Project","genre":"Punk Rock","image":"src/assets/bands/p02.jpg"},{"id":"p03","name":"Vltava Rebels","genre":"Hard Rock","image":"src/assets/bands/p03.jpg"},{"id":"p04","name":"Diesel Heart","genre":"Rock'n'Roll","image":"src/assets/bands/p04.jpg"},{"id":"p05","name":"Rusty Strings","genre":"Grunge","image":"src/assets/bands/p05.jpg"},{"id":"p06","name":"Voltage High","genre":"Hard Rock","image":"src/assets/bands/p06.jpg"},{"id":"p07","name":"Sonic Boom","genre":"Alternative","image":"src/assets/bands/p07.jpg"},{"id":"p08","name":"Midnight Riot","genre":"Punk","image":"src/assets/bands/p08.jpg"},{"id":"p09","name":"Black Leather","genre":"Metal","image":"src/assets/bands/p09.jpg"},{"id":"p10","name":"The Shakers","genre":"Indie Rock","image":"src/assets/bands/p10.jpg"},{"id":"p11","name":"Crimson Fog","genre":"Psychedelic Rock","image":"src/assets/bands/p11.jpg"},{"id":"p12","name":"Steel Viper","genre":"Heavy Metal","image":"src/assets/bands/p12.jpg"},{"id":"p13","name":"Neon Outlaws","genre":"Synth Rock","image":"src/assets/bands/p13.jpg"},{"id":"p14","name":"Gravity Zero","genre":"Alternative","image":"src/assets/bands/p14.jpg"},{"id":"p15","name":"Concrete Jungle","genre":"Hardcore","image":"src/assets/bands/p15.jpg"},{"id":"p16","name":"Electric Serpent","genre":"Hard Rock","image":"src/assets/bands/p16.jpg"},{"id":"p17","name":"Thunder Road","genre":"Classic Rock","image":"src/assets/bands/p17.jpg"},{"id":"p18","name":"Velvet Hammer","genre":"Indie","image":"src/assets/bands/p18.jpg"},{"id":"p19","name":"Rogue Wave","genre":"Post-Rock","image":"src/assets/bands/p19.jpg"},{"id":"p20","name":"Silent Screams","genre":"Metalcore","image":"src/assets/bands/p20.jpg"},{"id":"p21","name":"Broken Gears","genre":"Industrial","image":"src/assets/bands/p21.jpg"},{"id":"p22","name":"Urban Nomad","genre":"Rock","image":"src/assets/bands/p22.jpg"},{"id":"p23","name":"Solar Flare","genre":"Space Rock","image":"src/assets/bands/p23.jpg"},{"id":"p24","name":"Dark Matter","genre":"Gothic Metal","image":"src/assets/bands/p24.jpg"},{"id":"p25","name":"Bitter Sweet","genre":"Grunge","image":"src/assets/bands/p25.jpg"},{"id":"p26","name":"Lost Echoes","genre":"Alternative","image":"src/assets/bands/p26.jpg"},{"id":"p27","name":"Shadow Play","genre":"Post-Punk","image":"src/assets/bands/p27.jpg"},{"id":"p28","name":"Wild Cards","genre":"Punk Rock","image":"src/assets/bands/p28.jpg"},{"id":"p29","name":"Ghost Train","genre":"Blues Rock","image":"src/assets/bands/p29.jpg"},{"id":"p30","name":"Silver Bullet","genre":"Heavy Metal","image":"src/assets/bands/p30.jpg"},{"id":"p31","name":"Dirty Boots","genre":"Grunge","image":"src/assets/bands/p31.jpg"},{"id":"p32","name":"Night Crawlers","genre":"Hard Rock","image":"src/assets/bands/p32.jpg"},{"id":"p33","name":"Fire Starters","genre":"Punk","image":"src/assets/bands/p33.jpg"},{"id":"p34","name":"Cold Fusion","genre":"Progressive Rock","image":"src/assets/bands/p34.jpg"},{"id":"p35","name":"Brave New World","genre":"Alternative","image":"src/assets/bands/p35.jpg"},{"id":"p36","name":"Wicked Game","genre":"Hard Rock","image":"src/assets/bands/p36.jpg"},{"id":"p37","name":"Last Resort","genre":"Nu-Metal","image":"src/assets/bands/p37.jpg"},{"id":"p38","name":"Final Frontier","genre":"Power Metal","image":"src/assets/bands/p38.jpg"},{"id":"p39","name":"Twisted Logic","genre":"Alternative","image":"src/assets/bands/p39.jpg"},{"id":"p40","name":"Rebel Soul","genre":"Rock'n'Roll","image":"src/assets/bands/p40.jpg"},{"id":"p41","name":"Heart of Glass","genre":"New Wave","image":"src/assets/bands/p41.jpg"},{"id":"p42","name":"Iron Shield","genre":"Metal","image":"src/assets/bands/p42.jpg"},{"id":"p43","name":"Desert Rose","genre":"Stoner Rock","image":"src/assets/bands/p43.jpg"},{"id":"p44","name":"Storm Chasers","genre":"Hard Rock","image":"src/assets/bands/p44.jpg"},{"id":"p45","name":"Burning Bridges","genre":"Punk Rock","image":"src/assets/bands/p45.jpg"},{"id":"p46","name":"The Underdogs","genre":"Alternative","image":"src/assets/bands/p46.jpg"},{"id":"p47","name":"The Outcasts","genre":"Punk","image":"src/assets/bands/p47.jpg"},{"id":"p48","name":"Grim Tidings","genre":"Doom Metal","image":"src/assets/bands/p48.jpg"},{"id":"p49","name":"Eternal Echo","genre":"Atmospheric Rock","image":"src/assets/bands/p49.jpg"},{"id":"p50","name":"Static Age","genre":"Punk Rock","image":"src/assets/bands/p50.jpg"},{"id":"p51","name":.... Truncated ....
```


**CURL command**
```sh
curl -X 'GET' -d '' -H 'Accept: */*' -H 'Accept-Language: en' -H 'User-Agent: Mozilla/5.0 (Macintosh; Intel Mac OS X 14_7_3) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.4 Safari/605.1.15' 'http://od.school.samuelkuta.tech/api/festival'
```

----

Generated by [Nuclei v3.11.1](https://github.com/projectdiscovery/nuclei)