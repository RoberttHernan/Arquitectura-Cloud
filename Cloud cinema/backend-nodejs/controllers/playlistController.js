/**
 * Controlador de Listas de Reproducción (Playlist Controller)
 * Administra cómo los usuarios añaden, listan y eliminan películas de su lista personalizada.
 */

const db = require('../config/database'); // Importa la configuración de la base de datos

// ==========================================
// AGREGAR PELÍCULA A LA LISTA
// ==========================================
exports.addToPlaylist = async (req, res) => {
    try {
        // Extrae el ID del usuario actual y el de la película desde el body de la petición
        const { id_usuario, id_pelicula } = req.body;

        // Validar si la película existe y conocer su estado actual
        const [movie] = await db.query(
            'SELECT estado FROM peliculas WHERE id_pelicula = ?',
            [id_pelicula]
        );

        // Si la consulta viene vacía, la película no está registrada en el sistema
        if (movie.length === 0) {
            return res.status(404).json({ message: 'Película no encontrada' });
        }

        // Si está en el sistema pero no está "Disponible", no se permite agregarla a la lista
        if (movie[0].estado !== 'Disponible') {
            return res.status(400).json({ message: 'Película no disponible' });
        }

        // Inserta la relación entre la película elegida y el usuario en la tabla puente 'lista_reproduccion'
        await db.query(
            'INSERT INTO lista_reproduccion (id_usuario, id_pelicula) VALUES (?, ?)',
            [id_usuario, id_pelicula]
        );

        // Si se agregó exitosamente
        res.status(201).json({ message: 'Película agregada a la lista' });

    } catch (error) {
        // Maneja el caso específico de un error de duplicidad donde el usuario ya la había agregado antes
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Película ya está en la lista' });
        }

        // Maneja cualquier otro error imprevisto
        res.status(500).json({ error: error.message });
    }
};

// ==========================================
// OBTENER LISTA DE REPRODUCCIÓN (PLAYLIST)
// ==========================================
exports.getPlaylist = async (req, res) => {
    try {
        // Extrae el ID del usuario de la URL de la cual se solicita la lista
        const { id_usuario } = req.params;

        // Realiza un INNER JOIN entre la tabla 'lista_reproduccion' y 'peliculas'
        // Esto permite traer todos los detalles de la película (título, descripción, etc) según los vinculados al ID de usuario en la DB
        const [playlist] = await db.query(`
            SELECT p.*
            FROM lista_reproduccion l
            JOIN peliculas p ON l.id_pelicula = p.id_pelicula
            WHERE l.id_usuario = ?
            ORDER BY l.fecha_agregada DESC
        `, [id_usuario]); // Parámetro del usuario

        // Retorna la lista resultante con los detalles adjuntos en JSON
        res.json(playlist);
    } catch (error) {
        // Respuesta en caso de errores de DB o código
        res.status(500).json({ error: error.message });
    }
};

// ==========================================
// ELIMINAR DE LA LISTA
// ==========================================
exports.removeFromPlaylist = async (req, res) => {
    try {
        // Extrae tanto el usuario como la película específica a quitar de esa lista, tomados desde la URL
        const { id_usuario, id_pelicula } = req.params;

        // Elimina el registro específico que vincula a ese usuario con esa película de la tabla de playlist
        await db.query(
            'DELETE FROM lista_reproduccion WHERE id_usuario = ? AND id_pelicula = ?',
            [id_usuario, id_pelicula]
        );

        // Si la ejecución ocurrió sin errores confirmamos remoción (sin detallar si ya existía antes o no)
        res.json({ message: 'Película eliminada de la lista' });

    } catch (error) {
        // Retorna error 500 para cualquier excepción
        res.status(500).json({ error: error.message });
    }
};
