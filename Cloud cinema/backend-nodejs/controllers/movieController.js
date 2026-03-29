/**
 * Controlador de Películas (Movie Controller)
 * Administra las operaciones de consulta del catálogo de películas.
 */

const db = require('../config/database'); // Importa la configuración de la base de datos

// ==========================================
// OBTENER TODAS LAS PELÍCULAS
// ==========================================
exports.getAllMovies = async (req, res) => {
    try {
        // Realiza una consulta directa para obtener todas las películas registradas en la tabla 'peliculas'
        // Ordena los resultados de manera descendente basándose en la fecha en que fueron agregadas
        const [movies] = await db.query(
            'SELECT * FROM peliculas ORDER BY fecha_agregada DESC'
        );

        // Retorna el array con los resultados en formato JSON
        res.json(movies);
    } catch (error) {
        // Manejo de errores de base de datos o ejecución
        res.status(500).json({ error: error.message });
    }
};

// ==========================================
// OBTENER UNA PELÍCULA POR SU ID
// ==========================================
exports.getMovieById = async (req, res) => {
    try {
        // Extrae el respectivo ID desde los parámetros proporcionados en la URL (/api/movies/:id)
        const { id } = req.params;

        // Se usa una consulta parametrizada (?) para buscar la película que coincida con el ID proporcionado
        const [movies] = await db.query(
            'SELECT * FROM peliculas WHERE id_pelicula = ?',
            [id]
        );

        // Si la película no existe en la base de datos, el arreglo estará vacío
        if (movies.length === 0) {
            return res.status(404).json({ message: 'Película no encontrada' });
        }

        // Si existe, se duevuelve el primer resultado (único, porque se busca por ID primario)
        res.json(movies[0]);
    } catch (error) {
        // Manejo de errores de base de datos o ejecución
        res.status(500).json({ error: error.message });
    }
};
