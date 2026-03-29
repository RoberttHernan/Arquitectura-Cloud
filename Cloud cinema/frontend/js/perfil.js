const API_BASE_URL = window.API_CONFIG.API_BASE_URL;
const S3_BASE_URL = window.API_CONFIG.S3_BASE_URL;

/* ================================
   CARGA INICIAL DEL PERFIL
================================ */

document.addEventListener("DOMContentLoaded", async () => {

    const storedUser = JSON.parse(localStorage.getItem("user"));

    if (!storedUser) {
        window.location.href = "login.html";
        return;
    }

    try {
        // Obtener usuario actualizado desde backend
        const response = await fetch(
            `${API_BASE_URL}/api/user/${storedUser.id_usuario}`
        );

        if (!response.ok) {
            throw new Error("Error obteniendo usuario");
        }

        const updatedUser = await response.json();

        // Actualizar localStorage con datos reales
        localStorage.setItem("user", JSON.stringify(updatedUser));

        // Pintar datos en la vista
        document.getElementById("userName").innerText = updatedUser.nombre_completo;
        document.getElementById("nombre").value = updatedUser.nombre_completo;

        if (updatedUser.foto_perfil) {
            const cleanPath = updatedUser.foto_perfil.replace(/^\/+/, "");
            document.getElementById("profileImage").src =
                `${S3_BASE_URL}/${cleanPath}`;
        }

    } catch (error) {
        console.error("Error cargando perfil:", error);
    }
});

/* ================================
   LOGOUT
================================ */

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

/* ================================
   ACTUALIZAR PERFIL
================================ */

document.getElementById("profileForm").addEventListener("submit", async function (e) {
    e.preventDefault();

    const storedUser = JSON.parse(localStorage.getItem("user"));

    const nombre = document.getElementById("nombre").value;
    const contrasena_actual = document.getElementById("contrasena_actual").value;
    const fotoFile = document.getElementById("foto").files[0];

    let fotoBase64 = null;

    if (fotoFile) {
        fotoBase64 = await toBase64(fotoFile);
    }

    try {
        const response = await fetch(
            `${API_BASE_URL}/api/user/${storedUser.id_usuario}`,
            {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    nombre_completo: nombre,
                    contrasena_actual,
                    foto_perfil: fotoBase64
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            document.getElementById("profileMsg").innerText = data.message || "Error actualizando perfil";
            return;
        }

        document.getElementById("profileMsg").innerText = "Perfil actualizado correctamente";

        // Volver a obtener usuario actualizado
        const updatedResponse = await fetch(
            `${API_BASE_URL}/api/user/${storedUser.id_usuario}`
        );

        const updatedUser = await updatedResponse.json();

        // Actualizar localStorage
        localStorage.setItem("user", JSON.stringify(updatedUser));

        // Actualizar interfaz
        document.getElementById("userName").innerText = updatedUser.nombre_completo;
        document.getElementById("nombre").value = updatedUser.nombre_completo;

        if (updatedUser.foto_perfil) {
            const cleanPath = updatedUser.foto_perfil.replace(/^\/+/, "");
            document.getElementById("profileImage").src =
                `${S3_BASE_URL}/${cleanPath}`;
        }

        // Limpiar campo contraseña
        document.getElementById("contrasena_actual").value = "";

    } catch (error) {
        document.getElementById("profileMsg").innerText = "Error de conexión con el servidor";
    }
});

/* ================================
   CONVERTIR IMAGEN A BASE64
================================ */

function toBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result);
        reader.onerror = error => reject(error);
    });
}