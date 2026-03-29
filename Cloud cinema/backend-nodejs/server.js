/**
 * Archivo principal del servidor (Entry point)
 * Configura la aplicación Express, middlewares, conexión a base de datos y define las rutas principales.
 */

// Importación de módulos principales
const express = require('express'); // Framework web para Node.js
const cors = require('cors'); // Middleware para permitir peticiones Cross-Origin (CORS)
require('dotenv').config(); // Carga las variables de entorno desde el archivo .env
const cors = require("cors");
// Importación de la configuración de la base de datos
const db = require('./config/database');

// Inicialización de la aplicación Express
const app = express();

// --- CONFIGURACIÓN DE MIDDLEWARES ---
// Habilita Cors para todas las rutas, permitiendo que el frontend se comunique con esta API
app.use(cors());
// Middleware para parsear el cuerpo de las peticiones en formato JSON
app.use(express.json());



app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type"]
}));

// --- ENDPOINT DE SALUD (Health Check) ---
// Ruta de prueba para verificar que el servidor y la base de datos están funcionando correctamente
app.get('/health', async (req, res) => {
    try {
        // Realiza una consulta básica a la base de datos
        const [rows] = await db.query('SELECT 1');
        // Si la consulta es exitosa, responde con estado 200 y mensaje de conexión exitosa
        res.json({
            status: 'OK',
            database: 'Connected',
            server: 'Node.js'
        });
    } catch (error) {
        // En caso de error, responde con estado 500 y el detalle del error
        res.status(500).json({
            status: 'Error',
            database: 'Not connected',
            error: error.message
        });
    }
});

// --- REGISTRO DE RUTAS (Endpoints de la API) ---
// Importa y asigna las rutas de autenticación
const authRoutes = require('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Importa y asigna las rutas relacionadas con películas
const movieRoutes = require('./routes/movieRoutes');
app.use('/api/movies', movieRoutes);

// Importa y asigna las rutas relacionadas con listas de reproducción (playlists)
const playlistRoutes = require('./routes/playlistRoutes');
app.use('/api/playlist', playlistRoutes);

// Importa y asigna las rutas relacionadas con la gestión de usuarios
const userRoutes = require('./routes/userRoutes');
app.use('/api/user', userRoutes);

// --- INICIO DEL SERVIDOR ---
// El servidor escucha en el puerto definido en las variables de entorno (.env)
app.listen(process.env.PORT, () => {
    console.log(`Servidor corriendo en puerto ${process.env.PORT}`);
});
