/**
 * Rutas de Autenticación
 * Define los endpoints para registrarse e iniciar sesión en el sistema.
 */
const express = require('express');
const router = express.Router(); // Instancia del enrutador de Express
const authController = require('../controllers/authController'); // Controlador que maneja la lógica

// Endpoint para registrar un nuevo usuario (POST /api/auth/register)
router.post('/register', authController.register);

// Endpoint para el inicio de sesión de un usuario (POST /api/auth/login)
router.post('/login', authController.login);

// Exporta el enrutador para ser montado en server.js
module.exports = router;
