document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    if (!loginForm || !registerForm) return;

    const switchLinks = document.querySelectorAll(".auth-switch-link");
    const mainTitle = document.getElementById("authMainTitle");
    const mainSubtitle = document.getElementById("authMainSubtitle");
    const loginMessage = document.getElementById("loginMessage");
    const registerMessage = document.getElementById("registerMessage");

    function setAuthMode(mode) {
        const isRegister = mode === "register";

        loginForm.classList.toggle("hidden", isRegister);
        registerForm.classList.toggle("hidden", !isRegister);

        if (mainTitle && mainSubtitle) {
            if (isRegister) {
                mainTitle.textContent = "REGISTRACE";
                mainSubtitle.textContent = "Vytvoř si RockStorm účet zdarma a sestav si vlastní festivalový harmonogram.";
            } else {
                mainTitle.textContent = "PŘIHLÁŠENÍ";
                mainSubtitle.textContent = "Přihlas se ke svému účtu a měj uložené kapely i vlastní harmonogram vždy po ruce.";
            }
        }

        if (loginMessage) {
            loginMessage.textContent = "";
            loginMessage.classList.remove("success");
        }
        if (registerMessage) {
            registerMessage.textContent = "";
            registerMessage.classList.remove("success");
        }
    }

    switchLinks.forEach((btn) => {
        btn.addEventListener("click", () => setAuthMode(btn.dataset.switchTo));
    });

    // Zobrazení / skrytí hesla přes ikonku oka
    document.querySelectorAll(".toggle-password").forEach((btn) => {
        btn.addEventListener("click", () => {
            const input = document.getElementById(btn.dataset.target);
            const icon = btn.querySelector("i");
            if (!input) return;

            const show = input.type === "password";
            input.type = show ? "text" : "password";
            if (icon) {
                icon.className = show ? "fa-regular fa-eye-slash" : "fa-regular fa-eye";
            }
        });
    });

    // Otevření registrace přímo z URL (?mode=register nebo #register)
    const params = new URLSearchParams(window.location.search);
    if (params.get("mode") === "register" || window.location.hash === "#register") {
        setAuthMode("register");
    }

    // ODESLÁNÍ REGISTRACE -> POST /api/register
    registerForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const username = document.getElementById("registerUsername").value.trim();
        const email = document.getElementById("registerEmail").value.trim();
        const password = document.getElementById("registerPassword").value;

        registerMessage.classList.remove("success");

        if (username.length < 3) {
            registerMessage.textContent = "Uživatelské jméno musí mít alespoň 3 znaky.";
            return;
        }

        if (!email || !email.includes("@")) {
            registerMessage.textContent = "Zadej platný e-mail.";
            return;
        }

        if (password.length < 8) {
            registerMessage.textContent = "Heslo musí mít alespoň 8 znaků.";
            return;
        }

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ username, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                registerMessage.textContent = data.error || "Registrace se nezdařila.";
                return;
            }

            registerForm.reset();
            setAuthMode("login");

            const loginEmailInput = document.getElementById("loginEmail");
            if (loginEmailInput) loginEmailInput.value = email;

            loginMessage.classList.add("success");
            loginMessage.textContent = data.message || "Účet byl vytvořen! Nyní se můžeš přihlásit.";
        } catch (error) {
            console.error(error);
            registerMessage.textContent = "Chyba při komunikaci se serverem.";
        }
    });

    // ODESLÁNÍ PŘIHLÁŠENÍ -> POST /api/login
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim();
        const password = document.getElementById("loginPassword").value;

        loginMessage.classList.remove("success");

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                loginMessage.textContent = data.error || "Nesprávný e-mail nebo heslo.";
                return;
            }

            localStorage.setItem("currentUser", JSON.stringify(data.user));
            await syncSavedEventsFromServer();

            loginMessage.classList.add("success");
            loginMessage.textContent = data.message || "Přihlášení proběhlo úspěšně!";

            window.location.href = "schedule.html";
        } catch (error) {
            console.error(error);
            loginMessage.textContent = "Nastala chyba při přihlašování.";
        }
    });
});
