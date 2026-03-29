/**
 * Rutas de Películas
 * Define los endpoints para ver y buscar el catálogo de películas disponibles.
 */
const express = require('express');
const router = express.Router();
const movieController = require('../controllers/movieController'); // Importa la lógica del controlador

// Endpoint para obtener todas las películas registradas (GET /api/movies)
router.get('/', movieController.getAllMovies);

// Endpoint para obtener los detalles de una película específica por su ID (GET /api/movies/:id)
router.get('/:id', movieController.getMovieById);

module.exports = router;
