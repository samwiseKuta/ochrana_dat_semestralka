┌──────────────────┐
│ 24 Code Findings │
└──────────────────┘
                                    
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
                                             
    public/src/pages/info.html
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
           12┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
               xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
               rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
               dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
               serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
               fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
               x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
                                               
    public/src/pages/lineup.html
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
           12┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
               xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
               rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
               dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
               serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
               fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
               x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
                                              
    public/src/pages/login.html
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
           12┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
               xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
               rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
               dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
               serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
               fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
               x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
                                               
    public/src/pages/portal.html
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
           12┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
               xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
               rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
               dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
               serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
               fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
               x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
                                                
    public/src/pages/program.html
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
           12┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
               xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
               rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
               dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
               serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
               fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
               x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
                                                 
    public/src/pages/register.html
    ❯❱ html.security.audit.missing-integrity.missing-integrity
          ❰❰ Blocking ❱❱
          This tag is missing an 'integrity' subresource integrity attribute. The 'integrity' attribute allows
          for the browser to verify that externally hosted files (for example from a CDN) are delivered       
          without unexpected manipulation. Without this attribute, if an attacker can modify the externally   
          hosted resource, this could lead to XSS and other types of attacks. To prevent this, include the    
          base64-encoded cryptographic hash of the resource (file) you’re telling the browser to fetch in the 
          'integrity' attribute for all externally hosted files.                                              
          Details: https://sg.run/krXA                                                                        
                                                                                                              
            8┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
               xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
               rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
               dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
               serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
               fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
               x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
                                                 
    public/src/pages/schedule.html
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
           12┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
               xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
               rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
               dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
               serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
               fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
               x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
                                              
    public/src/pages/stage.html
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
           12┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
               xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
               rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
               dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
               serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
               fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
               x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
                                                
    public/src/pages/tickets.html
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
           12┆ <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg                   
               xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' 
               rx='8' fill='%23000' stroke='%23262626' stroke-width='3'/%3E%3Ctext x='50%25' y='54%25' 
               dominant-baseline='middle' text-anchor='middle' font-family='Impact, Arial Narrow, sans-
               serif' font-weight='900' font-size='38' letter-spacing='1'%3E%3Ctspan                   
               fill='%23fff'%3ER%3C/tspan%3E%3Ctspan fill='%23ff004f'%3ES%3C/tspan%3E%3C/text%3E%3Crect
               x='14' y='53' width='36' height='3.5' fill='%23ff004f'/%3E%3C/svg%3E">                  
                                
    src/server.js
     ❱ javascript.express.security.audit.express-check-csurf-middleware-usage.express-check-csurf-middleware-usage
          ❰❰ Blocking ❱❱
          A CSRF middleware was not detected in your express application. Ensure you are either using one such
          as `csurf` or `csrf` (see rule references) and/or you are properly doing CSRF validation in your    
          routes with a token or cookies.                                                                     
          Details: https://sg.run/BxzR                                                                        
                                                                                                              
            6┆ const app = express();
   
   ❯❯❱ javascript.sequelize.security.audit.sequelize-injection-express.express-sequelize-injection
          ❰❰ Blocking ❱❱
          Detected a sequelize statement that is tainted by user-input. This could lead to SQL injection if   
          the variable is user-controlled and is not properly sanitized. In order to prevent SQL injection, it
          is recommended to use parameterized queries or prepared statements.                                 
          Details: https://sg.run/gjoe                                                                        
                                                                                                              
           48┆ `SELECT id, name, genre, image FROM performers WHERE name LIKE '%${search}%' OR genre LIKE
               '%${search}%' ORDER BY name ASC`                                                          
   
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
   
    ❯❱ javascript.express.security.injection.raw-html-format.raw-html-format
          ❰❰ Blocking ❱❱
          User data flows into the host portion of this manually-constructed HTML. This can introduce a Cross-
          Site-Scripting (XSS) vulnerability if this comes from user-provided input. Consider using a         
          sanitization library such as DOMPurify to sanitize the HTML within.                                 
          Details: https://sg.run/5DO3                                                                        
                                                                                                              
          165┆ <p>Hledaný výraz: <strong>${query}</strong></p>
          166┆ <a href="/" style="color:#ff3b30;">← Zpět na web</a>
   
   ❯❯❱ javascript.lang.security.detect-child-process.detect-child-process
          ❰❰ Blocking ❱❱
          Detected calls to child_process from a function argument `req`. This could lead to a command  
          injection if the input is user controllable. Try to avoid calls to child_process, and if it is
          needed ensure user input is correctly sanitized or sandboxed.                                 
          Details: https://sg.run/l2lo                                                                  
                                                                                                        
          187┆ exec(command, (error, stdout, stderr) => {

                
                
