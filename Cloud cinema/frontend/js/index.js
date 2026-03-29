const API_BASE_URL = window.API_CONFIG.API_BASE_URL;
const S3_BASE_URL = window.API_CONFIG.S3_BASE_URL;

const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
    window.location.href = "login.html";
}

// Obtener el nombre del usuario con fallback
const userName = user.nombre_completo || user.fullName || user.name || "Usuario";
document.getElementById("userName").innerText = `Bienvenido, ${userName}`;

// Debug en consola
console.log("Usuario cargado:", user);
console.log("Nombre mostrado:", userName);

document.getElementById("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    window.location.href = "login.html";
});


document.addEventListener("click", async function (e) {
    if (e.target.classList.contains("add-btn")) {

        const movieId = e.target.getAttribute("data-id");

        try {
            const response = await fetch(`${API_BASE_URL}/api/playlist`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id_usuario: user.id_usuario,
                    id_pelicula: movieId
                })
            });

            const data = await response.json();

            if (!response.ok) {
                alert(data.message);
                return;
            }

            alert("Película agregada a tu lista");

        } catch (error) {
            alert("Error al agregar película");
        }
    }
});

async function loadMovies() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/movies`);
        const movies = await response.json();

        const container = document.getElementById("moviesContainer");
        container.innerHTML = "";

        movies.forEach(movie => {
            const posterUrl = movie.poster_url
                ? `${S3_BASE_URL}/${movie.poster_url}`
                : "https://via.placeholder.com/200x300";

            const card = document.createElement("div");
            card.className = "movie-card";

            card.innerHTML = `
        <img src="${posterUrl}" alt="${movie.titulo}">
        <h3>${movie.titulo}</h3>
        <p>${movie.director}</p>
        <p>${movie.anio_estreno}</p>
        <p class="status">${movie.estado}</p>
        <button class="add-btn" data-id="${movie.id_pelicula}">
            Agregar a mi lista
        </button>
    `;

            container.appendChild(card);
        });

    } catch (error) {
        console.error("Error cargando películas:", error);
    }
}

loadMovies();