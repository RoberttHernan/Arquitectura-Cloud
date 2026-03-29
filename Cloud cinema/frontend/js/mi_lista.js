const API_BASE_URL = window.API_CONFIG.API_BASE_URL;
const S3_BASE_URL = window.API_CONFIG.S3_BASE_URL;

const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
    window.location.href = "login.html";
}

document.getElementById("userName").innerText = `Bienvenido, ${user.nombre_completo}`;

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("user");
    window.location.href = "login.html";
});

async function loadPlaylist() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/playlist/${user.id_usuario}`);
        const playlist = await response.json();

        const container = document.getElementById("playlistContainer");
        container.innerHTML = "";

        if (playlist.length === 0) {
            container.innerHTML = "<p>No tienes películas en tu lista.</p>";
            return;
        }

        playlist.forEach(movie => {

            const posterUrl = movie.poster_url 
                ? `${S3_BASE_URL}/${movie.poster_url}`
                : "https://via.placeholder.com/200x300";

            const card = document.createElement("div");
            card.className = "movie-card";

            card.innerHTML = `
                <img src="${posterUrl}" alt="${movie.titulo}">
                <h3>${movie.titulo}</h3>
                <p>${movie.director}</p>
                <button class="remove-btn" data-id="${movie.id_pelicula}">
                    Eliminar
                </button>
            `;

            container.appendChild(card);
        });

    } catch (error) {
        console.error("Error cargando playlist:", error);
    }
}

document.addEventListener("click", async function (e) {
    if (e.target.classList.contains("remove-btn")) {

        const movieId = e.target.getAttribute("data-id");

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/playlist/${user.id_usuario}/${movieId}`,
                { method: "DELETE" }
            );

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert("Película eliminada");
            loadPlaylist();

        } catch (error) {
            alert("Error eliminando película");
        }
    }
});

loadPlaylist();