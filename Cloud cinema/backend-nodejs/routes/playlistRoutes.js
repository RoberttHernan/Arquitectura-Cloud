/**
 * Rutas de Lista de Reproducción (Playlist)
 * Define los endpoints para que los usuarios gestionen sus películas guardadas.
 */
const express = require('express');
const router = express.Router();
const playlistController = require('../controllers/playlistController'); // Importa la lógica del controlador

// Endpoint para agregar una película a la lista de reproducción de un usuario (POST /api/playlist)
router.post('/', playlistController.addToPlaylist);

// Endpoint para obtener la lista de reproducción de un usuario específico (GET /api/playlist/:id_usuario)
router.get('/:id_usuario', playlistController.getPlaylist);

// Endpoint para eliminar una película específica de la lista de un usuario (DELETE /api/playlist/:id_usuario/:id_pelicula)
router.delete('/:id_usuario/:id_pelicula', playlistController.removeFromPlaylist);

module.exports = router;
