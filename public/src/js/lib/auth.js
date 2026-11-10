const registerForm = document.getElementById("registerForm");
const registerMessage = document.getElementById("registerMessage");

if (registerForm) {
    registerForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const username = document.getElementById("username").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (username.length < 3) {
            registerMessage.textContent =
                "Jméno musí mít alespoň 3 znaky.";
            return;
        }

        if (password.length < 8) {
            registerMessage.textContent =
                "Heslo musí mít alespoň 8 znaků.";
            return;
        }

        registerMessage.textContent =
            "Registrace proběhla úspěšně! Nyní se můžeš přihlásit.";

        registerForm.reset();
    });
}

const loginForm = document.getElementById("loginForm");
const loginMessage = document.getElementById("loginMessage");

if (loginForm) {
    loginForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        try {
            const response = await fetch("../data/users.json");

            if (!response.ok) {
                throw new Error("Nepodařilo se načíst uživatele.");
            }

            const data = await response.json();

            const user = data.users.find(function(user) {
                return user.email === email &&
                       user.password === password;
            });

            if (!user) {
                loginMessage.textContent =
                    "Nesprávný e-mail nebo heslo.";
                return;
            }

            localStorage.setItem("currentUser", JSON.stringify({
                id: user.id,
                username: user.username,
                email: user.email
            }));

            loginMessage.textContent =
                "Přihlášení proběhlo úspěšně!";

            window.location.href = "schedule.html";

        } catch (error) {
            console.error(error);

            loginMessage.textContent =
                "Nastala chyba při přihlašování.";
        }
    });
}


function logout() {
    localStorage.removeItem("currentUser");
    window.location.href = "login.html";
}

function getCurrentUser() {
    return JSON.parse(localStorage.getItem("currentUser"));
}

function getSavedEvents() {
    const user = getCurrentUser(); 
    if (!user) return [];
    
    const saved = localStorage.getItem(`schedule_${user.id}`);
    return saved ? JSON.parse(saved) : [];
}

function toggleEvent(eventId) {
    const user = getCurrentUser();
    if (!user) {
        alert("Pro uložení koncertu se musíš přihlásit!");
        return false;
    }

    let saved = getSavedEvents();
    
    if (saved.includes(eventId)) {
        saved = saved.filter(id => id !== eventId);
    } else {
        saved.push(eventId);
    }

    localStorage.setItem(`schedule_${user.id}`, JSON.stringify(saved));
    return saved.includes(eventId);
}
document.addEventListener('DOMContentLoaded', () => {
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('nav');

    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            nav.classList.toggle('active');
            const isExpanded = nav.classList.contains('active');
            menuToggle.setAttribute('aria-expanded', isExpanded);
        });
    }
});