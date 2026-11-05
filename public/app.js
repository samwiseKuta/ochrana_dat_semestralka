document.addEventListener('DOMContentLoaded', () => {
 // Search form submits natively to /search via GET (Reflected XSS)   

// SQLi Form
    document.getElementById('form-sqli')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = e.target.querySelector('input[name="id"]').value;
        const res = await fetch(`/api/user?id=${encodeURIComponent(id)}`);
        const data = await res.json();
        document.getElementById('sqli-results').classList.remove('hidden');
        document.getElementById('sqli-results').textContent = JSON.stringify(data, null, 2);
    });

    // Command Injection Form
    document.getElementById('form-cmd')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const ip = e.target.querySelector('input[name="ip"]').value;
        const res = await fetch('/api/ping', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ip })
        });
        const data = await res.json();
        document.getElementById('cmd-results').classList.remove('hidden');
        document.getElementById('cmd-results').textContent = `Command: ${data.command}\n\n${data.output}`;
    });

});
