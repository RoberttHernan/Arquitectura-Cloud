const API_BASE_URL = window.API_CONFIG.API_BASE_URL;

document.getElementById("registerForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const nombre_completo = document.getElementById("nombre").value;
    const correo = document.getElementById("correo").value;
    const contrasena = document.getElementById("contrasena").value;

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/register`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                nombre_completo,
                correo,
                contrasena
            })
        });

        const data = await response.json();

        if (!response.ok) {
            document.getElementById("registerMsg").innerText =
                data.message || "Error en el registro";
            return;
        }

        alert("Cuenta creada correctamente");
        window.location.href = "login.html";

    } catch (error) {
        document.getElementById("registerMsg").innerText =
            "Error de conexión con el servidor";
    }
});