/**
 * Rutas de Usuario
 * Define los endpoints para gestionar el perfil y cuentas de usuario.
 */
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController'); // Importa la lógica del controlador

// Endpoint para actualizar el perfil de un usuario específico usando su ID (PATCH /api/user/:id_usuario)
// Se utiliza PATCH dado que típicamente se actualizan propiedades parciales (ej. nombre o contraseña)
router.patch('/:id_usuario', userController.updateProfile);

// Endpoint para obtener los datos de un usuario (GET /api/user/:id_usuario)
router.get('/:id_usuario', userController.getUserById);

module.exports = router;