/**
 * Utilidad para encriptación de datos.
 * Provee funciones para proteger información sensible como contraseñas.
 */
const crypto = require('crypto'); // Módulo nativo de Node.js para criptografía

/**
 * Encripta una cadena de texto utilizando el algoritmo MD5.
 * @param {string} text - El texto en claro que se desea encriptar.
 * @returns {string} - El hash MD5 generado en formato hexadecimal.
 * Nota: MD5 se considera débil para seguridad avanzada por lo que en producción
 * es preferible usar algoritmos más seguros como bcrypt o Argon2.
 */
function encryptMD5(text) {
    // Crea un hash MD5, actualiza con el texto proporcionado y devuelve el resumen en hexadecimal
    return crypto.createHash('md5').update(text).digest('hex');
}

// Exporta la función para que pueda ser utilizada en otras partes de la aplicación
module.exports = { encryptMD5 };
