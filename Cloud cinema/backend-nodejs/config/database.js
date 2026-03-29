/**
 * Archivo de configuración de la conexión a la base de datos MySQL.
 * Se utiliza el módulo 'mysql2' para crear un pool de conexiones, optimizando el rendimiento.
 */

const mysql = require('mysql2'); // Importa el cliente MySQL
require('dotenv').config(); // Carga las variables de entorno (.env) que contienen las credenciales de la DB

// Crea un pool de conexiones con la base de datos utilizando promesas.
// Un pool reutiliza conexiones y maneja solicitudes concurrentes de manera eficiente.
const pool = mysql.createPool({
    host: process.env.DB_HOST,         // Dirección del servidor de la base de datos
    user: process.env.DB_USER,         // Usuario de la base de datos
    password: process.env.DB_PASSWORD, // Contraseña del usuario
    database: process.env.DB_NAME,     // Nombre de la base de datos a conectar
    port: 3306,                        // Puerto por defecto de MySQL
    waitForConnections: true,          // Si no hay conexiones libres, espera a que se libere una
    connectionLimit: 10,               // Número máximo de conexiones simultáneas permitidas en el pool
    queueLimit: 0                      // Sin límite máximo de solicitudes en la cola de espera
});

// Exporta el pool promesificado, para poder utilizar async/await en las consultas a la BD (ej. pool.query)
module.exports = pool.promise();
