/**
 * Controlador de Autenticación (Auth Controller)
 * Maneja el registro de nuevos usuarios y el inicio de sesión.
 */

const db = require('../config/database'); // Importa la configuración de la base de datos
const { encryptMD5 } = require('../utils/encryption'); // Función de encriptación para contraseñas

// ==========================================
// REGISTRO DE USUARIO (REGISTER)
// ==========================================
exports.register = async (req, res) => {
    try {
        // Extrae los datos enviados en el cuerpo de la petición (JSON)
        const { nombre_completo, correo, contrasena } = req.body;

        // Validación básica: Verifica que todos los campos requeridos estén presentes
        if (!nombre_completo || !correo || !contrasena) {
            return res.status(400).json({ message: 'Todos los campos son obligatorios' });
        }

        // Consultar a la base de datos para saber si el correo ya está registrado
        // Se usa `existing` para almacenar el resultado de la consulta.
        const [existing] = await db.query(
            'SELECT * FROM usuarios WHERE correo = ?',
            [correo]
        );

        // Si el arreglo no está vacío, significa que el usuario ya existe
        if (existing.length > 0) {
            return res.status(400).json({ message: 'El correo ya está registrado' });
        }

        // Encriptar la contraseña antes de guardarla en la base de datos por seguridad
        const encryptedPassword = encryptMD5(contrasena);

        // Inserción del nuevo usuario en la base de datos
        await db.query(
            'INSERT INTO usuarios (nombre_completo, correo, contrasena) VALUES (?, ?, ?)',
            [nombre_completo, correo, encryptedPassword] // Se pasan los parámetros de forma segura (previniendo inyección SQL)
        );

        // Responde con un estado 201 (Created) indicando éxito en el registro
        res.status(201).json({ message: 'Usuario registrado correctamente' });

    } catch (error) {
        // En caso de cualquier excepción no controlada, responde con el estado 500 y el mensaje del error
        res.status(500).json({ error: error.message });
    }
};

// ==========================================
// INICIO DE SESIÓN (LOGIN)
// ==========================================
exports.login = async (req, res) => {
    try {
        // Extrae el correo y la contraseña proporcionados para el inicio de sesión
        const { correo, contrasena } = req.body;

        // Encripta la contraseña proporcionada usando el mismo método (MD5) para poder compararla
        const encryptedPassword = encryptMD5(contrasena);

        // Realiza una consulta para buscar un usuario que coincida tanto en correo como en contraseña
        const [users] = await db.query(
            'SELECT id_usuario, nombre_completo, correo FROM usuarios WHERE correo = ? AND contrasena = ?',
            [correo, encryptedPassword]
        );

        // Si la respuesta está vacía, la contraseña o el correo son incorrectos
        if (users.length === 0) {
            return res.status(401).json({ message: 'Credenciales incorrectas' });
        }

        // Si existe el usuario, devuelve un mensaje de éxito junto con los datos públicos del usuario
        // users[0] contiene la fila de datos encontrados del usuario
        res.json({
            message: 'Login exitoso',
            user: users[0]
        });

    } catch (error) {
        // Maneja cualquier error inesperado de la operación
        res.status(500).json({ error: error.message });
    }
};
