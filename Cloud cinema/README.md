# CloudCinema

Plataforma web de streaming de películas desplegada sobre infraestructura AWS. El proyecto demuestra una arquitectura de tres capas con alta disponibilidad mediante un Application Load Balancer, dos backends paralelos (Node.js y Python), base de datos MySQL en RDS y almacenamiento de medios en S3.

---

## Arquitectura

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  React + TypeScript + Vite  /  HTML5 + CSS3 + JS Vanilla    │
└──────────────────────────┬──────────────────────────────────┘
                           │ HTTP/REST
                           ▼
┌─────────────────────────────────────────────────────────────┐
│              AWS Application Load Balancer (ALB)             │
│  Distribuye tráfico entre instancias EC2 con health checks   │
└──────────┬──────────────────────────────────┬───────────────┘
           │                                  │
           ▼                                  ▼
┌──────────────────────┐          ┌──────────────────────┐
│  Backend Node.js     │          │  Backend Python      │
│  Express · Puerto    │          │  Flask · Puerto      │
│  3000                │          │  5000                │
└──────────┬───────────┘          └──────────┬───────────┘
           │                                  │
           └──────────────┬───────────────────┘
                          │ MySQL
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   AWS RDS (MySQL)                            │
│  usuarios · peliculas · lista_reproduccion                   │
└─────────────────────────────────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                   AWS S3                                     │
│  Posters de películas · Fotos de perfil de usuarios          │
└─────────────────────────────────────────────────────────────┘
```

### Servicios AWS utilizados

| Servicio | Propósito |
|----------|-----------|
| **EC2** | Instancias para los backends Node.js y Python |
| **ALB** | Balanceo de carga y alta disponibilidad |
| **RDS (MySQL)** | Base de datos relacional |
| **S3** | Almacenamiento de imágenes y posters |
| **IAM** | Gestión de permisos de acceso programático |

---

## Stack tecnológico

### Frontend
| Tecnología | Versión | Rol |
|-----------|---------|-----|
| React | 19.2.0 | Interfaz principal (SPA) |
| TypeScript | 5.9.3 | Tipado estático |
| Vite | 7.3.1 | Build tool y dev server |
| React Router DOM | 7.13.0 | Enrutamiento |
| HTML5 / CSS3 / JS | — | Frontend alternativo vanilla |

### Backend Node.js
| Tecnología | Versión | Rol |
|-----------|---------|-----|
| Express.js | 5.2.1 | Framework REST |
| MySQL2 | 3.17.2 | Driver de base de datos |
| AWS SDK v2 | 2.1693.0 | Integración S3 |
| Multer | 2.0.2 | Upload de archivos |
| dotenv | 17.3.1 | Variables de entorno |

### Backend Python
| Tecnología | Versión | Rol |
|-----------|---------|-----|
| Flask | 3.1.3 | Framework REST |
| Flask-CORS | 6.0.2 | CORS |
| Boto3 | 1.42.52 | SDK AWS Python |
| PyMySQL | 1.1.2 | Driver de base de datos |
| python-dotenv | 1.2.1 | Variables de entorno |

---

## Estructura del proyecto

```
Cloud cinema/
├── backend-nodejs/          # API REST con Node.js + Express
│   ├── config/
│   │   └── database.js      # Pool de conexiones MySQL
│   ├── controllers/         # Lógica de negocio
│   │   ├── authController.js
│   │   ├── movieController.js
│   │   ├── playlistController.js
│   │   └── userController.js
│   ├── routes/              # Definición de rutas
│   ├── utils/
│   │   └── encryption.js    # Hash MD5
│   ├── server.js
│   └── .env.example
│
├── backend-python/          # API REST con Python + Flask
│   ├── config/
│   │   ├── database.py      # Conexión PyMySQL
│   │   └── s3.py            # Cliente Boto3
│   ├── controllers/         # Lógica de negocio
│   ├── utils/
│   │   └── encryption.py    # Hash MD5
│   ├── app.py
│   ├── requirements.txt
│   └── .env.example
│
├── clcinemaapp/             # Frontend React + TypeScript
│   ├── src/
│   │   ├── components/
│   │   ├── services/
│   │   │   └── authService.ts
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── vite.config.ts
│   └── .env.example
│
├── frontend/                # Frontend vanilla HTML/CSS/JS
│   ├── js/
│   │   ├── config.js        # URL del backend
│   │   ├── index.js
│   │   ├── login.js
│   │   ├── register.js
│   │   ├── perfil.js
│   │   └── mi_lista.js
│   ├── css/styles.css
│   └── *.html
│
└── docs/
    └── sql/schema/schema.sql
```

---

## API REST — Endpoints

Ambos backends exponen los mismos endpoints.

### Autenticación `/api/auth`
| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/auth/register` | Registrar nuevo usuario |
| `POST` | `/api/auth/login` | Iniciar sesión |

### Películas `/api/movies`
| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/movies` | Obtener catálogo completo |
| `GET` | `/api/movies/:id` | Obtener película por ID |

### Playlist `/api/playlist`
| Método | Ruta | Descripción |
|--------|------|-------------|
| `POST` | `/api/playlist` | Agregar película a lista |
| `GET` | `/api/playlist/:id_usuario` | Obtener lista del usuario |
| `DELETE` | `/api/playlist/:id_usuario/:id_pelicula` | Eliminar de la lista |

### Usuario `/api/user`
| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/api/user/:id_usuario` | Obtener datos del usuario |
| `PATCH` | `/api/user/:id_usuario` | Actualizar perfil |

### Health Check
| Método | Ruta | Descripción |
|--------|------|-------------|
| `GET` | `/health` | Estado del servidor y BD |

---

## Base de datos

```sql
usuarios (
  id_usuario    INT PK AUTO_INCREMENT,
  nombre_completo VARCHAR(255) NOT NULL,
  correo        VARCHAR(255) UNIQUE NOT NULL,
  contrasena    VARCHAR(32) NOT NULL,    -- MD5
  foto_perfil   VARCHAR(500),            -- URL S3
  fecha_registro TIMESTAMP
)

peliculas (
  id_pelicula   INT PK AUTO_INCREMENT,
  titulo        VARCHAR(255) NOT NULL,
  director      VARCHAR(255) NOT NULL,
  anio_estreno  INT NOT NULL,
  poster_url    VARCHAR(500) NOT NULL,   -- URL S3
  contenido_url VARCHAR(500) NOT NULL,   -- URL S3
  estado        ENUM('Disponible', 'Proximo estreno'),
  fecha_agregada TIMESTAMP
)

lista_reproduccion (
  id_lista      INT PK AUTO_INCREMENT,
  id_usuario    INT FK → usuarios,
  id_pelicula   INT FK → peliculas,
  fecha_agregada TIMESTAMP,
  UNIQUE(id_usuario, id_pelicula)
)
```

Importar el esquema completo desde `docs/sql/schema/schema.sql`.

---

## Configuración local

### Requisitos previos
- Node.js v18+
- Python 3.8+
- MySQL 5.7+
- Cuenta AWS con usuario IAM (permisos S3)

### 1. Base de datos
```bash
mysql -u root -p < docs/sql/schema/schema.sql
```

### 2. Backend Node.js
```bash
cd backend-nodejs
cp .env.example .env
# Editar .env con tus credenciales
npm install
npm start
# Servidor en http://localhost:3000
```

### 3. Backend Python
```bash
cd backend-python
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Editar .env con tus credenciales
python app.py
# Servidor en http://localhost:5000
```

### 4. Frontend React
```bash
cd clcinemaapp
cp .env.example .env
# Editar VITE_API_URL con la URL del backend
npm install
npm run dev
# App en http://localhost:5173
```

### 5. Frontend Vanilla
```bash
cd frontend
# Editar js/config.js con la URL del backend
npx http-server -p 8000
# App en http://localhost:8000
```

### Variables de entorno

Copia cada `.env.example` a `.env` y completa los valores:

```env
# Backend (Node.js y Python)
PORT=3000
DB_HOST=your-rds-endpoint.region.rds.amazonaws.com
DB_USER=your_db_user
DB_PASSWORD=your_db_password
DB_NAME=cloudcinema
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=your_access_key_id
AWS_SECRET_ACCESS_KEY=your_secret_access_key
S3_BUCKET_IMAGES=your-s3-bucket-name

# Frontend React
VITE_API_URL=http://your-alb-dns-or-backend-url
```

---

## Balanceo de carga — AWS ALB

El Application Load Balancer enruta el tráfico según la ruta:

| Regla | Destino | Puerto |
|-------|---------|--------|
| `/api/auth/*` | Backend Node.js | 3000 |
| `/api/movies/*` | Backend Python | 5000 |
| `/health` | Ambos backends | — |

**Health checks** cada 30 segundos — si una instancia falla, el ALB la excluye automáticamente del balanceo.

---

## Documentación adicional

- [Manual Técnico](Manual_tecnico.md) — Arquitectura detallada, configuración de infraestructura y componentes
- [Manual de Usuario](Manual_usuario.md) — Guía de uso de la plataforma
