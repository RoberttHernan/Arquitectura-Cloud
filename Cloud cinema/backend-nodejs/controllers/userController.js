/**
 * Controlador de Usuarios (User Controller)
 * Maneja las operaciones relacionadas con el perfil y gestión de los usuarios.
 */

const db = require('../config/database'); // Importa la configuración de la base de datos
const { encryptMD5 } = require('../utils/encryption'); // Función de encriptación para validar contraseña

// ==========================================
// ACTUALIZAR PERFIL DE USUARIO
// ==========================================
exports.updateProfile = async (req, res) => {
    try {
        // Obtenemos el ID del usuario desde los parámetros de la URL (ej. /api/user/1)
        const { id_usuario } = req.params;
        // Obtenemos los nuevos datos y la contraseña actual desde el cuerpo (body) de la petición
        const { nombre_completo, contrasena_actual } = req.body;

        // Primero, consultamos a la base de datos para obtener la contraseña actual almacenada
        const [user] = await db.query(
            'SELECT contrasena FROM usuarios WHERE id_usuario = ?',
            [id_usuario]
        );

        // Si no se encuentra ningún usuario con el ID proporcionado
        if (user.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        // Verificamos que la contraseña proporcionada por el usuario (encriptada) coincida 
        // con la contraseña almacenada en la base de datos por seguridad antes de permitir cualquier modificación
        if (encryptMD5(contrasena_actual) !== user[0].contrasena) {
            return res.status(401).json({ message: 'Contraseña incorrecta' });
        }

        // Si la validación es exitosa, se procede a actualizar el nombre completo en la base de datos
        await db.query(
            'UPDATE usuarios SET nombre_completo = ? WHERE id_usuario = ?',
            [nombre_completo, id_usuario] // Uso de consultas parametrizadas para evitar SQL Injection
        );

        // Si todo sale bien, respondemos con éxito
        res.json({ message: 'Perfil actualizado correctamente' });

    } catch (error) {
        // En caso de cualquier error durante la ejecución de las consultas o lógica
        res.status(500).json({ error: error.message });
    }
};


exports.getUserById = async (req, res) => {
    const { id_usuario } = req.params;

    try {
        const [rows] = await db.query(
            "SELECT id_usuario, nombre_completo, correo, foto_perfil FROM usuarios WHERE id_usuario = ?",
            [id_usuario]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        res.json(rows[0]);

    } catch (error) {
        res.status(500).json({ message: "Error del servidor" });
    }
};