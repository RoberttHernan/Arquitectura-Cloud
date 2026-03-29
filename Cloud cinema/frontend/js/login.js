const API_BASE_URL = window.API_CONFIG.API_BASE_URL;

document.getElementById("loginForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const correo = document.getElementById("correo").value.trim();
    const contrasena = document.getElementById("contrasena").value;
    const errorMsgElement = document.getElementById("errorMsg");
    const buttonElement = document.querySelector("button[type='submit']");

    // Validación básica
    if (!correo || !contrasena) {
        errorMsgElement.innerText = "Por favor completa todos los campos";
        return;
    }

    // Deshabilitar botón y mostrar carga
    buttonElement.disabled = true;
    buttonElement.innerText = "Cargando...";
    errorMsgElement.innerText = "";

    try {
        const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ correo, contrasena })
        });

        const data = await response.json();

        if (!response.ok) {
            errorMsgElement.innerText = data.message || "Error en la autenticación";
            buttonElement.disabled = false;
            buttonElement.innerText = "Ingresar";
            return;
        }

        // Guardar usuario y token en localStorage
        localStorage.setItem("user", JSON.stringify(data.user));
        if (data.token) {
            localStorage.setItem("token", data.token);
        }

        // Mensaje de éxito en consola con más detalles
        console.log("Login exitoso");
        console.log("Respuesta completa del backend:", data);
        console.log("Datos del usuario:", data.user);
        console.log("Nombre completo:", data.user.nombre_completo);
        console.log("Token:", data.token || "No disponible");

        // Redirigir a dashboard
        window.location.href = "index.html";

    } catch (error) {
        console.error("Error:", error);
        errorMsgElement.innerText = "Error de conexión con el servidor. Verifica que la API esté disponible.";
        buttonElement.disabled = false;
        buttonElement.innerText = "Ingresar";
    }
});