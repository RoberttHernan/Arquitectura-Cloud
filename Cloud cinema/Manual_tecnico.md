# Manual Técnico - CloudCinema

**Proyecto:** CloudCinema - Plataforma de Streaming de Películas  
**Versión:** 1.0.0  
**Fecha de Creación:** 2026

---

## Tabla de Contenidos

1. [Descripción General del Proyecto](#descripción-general-del-proyecto)
2. [Arquitectura del Software](#arquitectura-del-software)
3. [Load Balancer - AWS ALB](#load-balancer---aws-alb)
4. [Tecnologías Utilizadas](#tecnologías-utilizadas)
5. [Estructura de Directorios](#estructura-de-directorios)
6. [Configuración del Sistema](#configuración-del-sistema)
7. [Base de Datos](#base-de-datos)
8. [Seguridad e Usuarios IAM](#seguridad-e-usuarios-iam)
9. [API REST - Endpoints](#api-rest---endpoints)
10. [Instalación y Configuración](#instalación-y-configuración)
11. [Documentación de Componentes](#documentación-de-componentes)

---

## 1. Descripción General del Proyecto

**CloudCinema** es una plataforma web de streaming de películas desarrollada con una arquitectura moderna que combina tecnologías de frontend y backend. El proyecto permite a los usuarios:

- Registrarse y autenticarse en la plataforma
- Explorar un catálogo de películas
- Crear y gestionar listas de reproducción personalizadas
- Actualizar su perfil de usuario
- Almacenar y recuperar contenido multimedia desde AWS S3

### Objetivos Principales

- Proporcionar una experiencia de usuario fluida y responsive
- Implementar arquitectura de microservicios con dos backends (Node.js y Python)
- Garantizar la seguridad de datos mediante encriptación y validación
- Escalar horizontalmente usando servicios en la nube (AWS)

---

## 2. Arquitectura del Software

### 2.1 Arquitectura General

CloudCinema implementa una arquitectura de **tres capas**:

```
┌─────────────────────────────────────────────────────────────┐
│                        FRONTEND                              │
│  React + TypeScript + Vite (clcinemaapp)                    │
│  HTML5 + CSS3 + JavaScript Vanilla (frontend)               │
└──────────┬──────────────────────────────────────────────────┘
           │ HTTP/REST
           │
┌──────────▼──────────────────────────────────────────────────┐
│                      API GATEWAY                             │
│      Node.js Express + Python Flask                          │
│                                                              │
│  ┌────────────────────┐  ┌────────────────────┐            │
│  │ Backend Node.js    │  │ Backend Python     │            │
│  │ (Express)          │  │ (Flask)            │            │
│  └────────────────────┘  └────────────────────┘            │
└──────────┬──────────────────────────────────────────────────┘
           │ Query/Connection
           │
┌──────────▼──────────────────────────────────────────────────┐
│                    BASE DE DATOS                             │
│          MySQL (cloudcinema database)                        │
│                                                              │
│  ┌─────────────┬─────────────┬──────────────────┐          │
│  │  usuarios   │  peliculas  │ lista_reproducción│          │
│  └─────────────┴─────────────┴──────────────────┘          │
└──────────┬──────────────────────────────────────────────────┘
           │
┌──────────▼──────────────────────────────────────────────────┐
│                   ALMACENAMIENTO EN LA NUBE                  │
│              AWS S3 (Posters, Contenido)                     │
└──────────────────────────────────────────────────────────────┘
```

### 2.2 Patrones de Diseño Utilizados

- **MVC (Model-View-Controller):** Separación de responsabilidades en backend
- **REST API:** Comunicación cliente-servidor mediante HTTP
- **Repository Pattern:** Abstracción de acceso a datos
- **Singleton Pattern:** Conexión única a base de datos

---

## 3. Load Balancer - AWS ALB

### 3.1 Configuración del Load Balancer

CloudCinema utiliza **AWS Application Load Balancer (ALB)** para distribuir el tráfico de manera eficiente entre múltiples instancias de backend.

#### Información General

| Propiedad | Valor |
|-----------|-------|
| **Tipo** | Application Load Balancer (ALB) |
| **Nombre** | cloudcinema-alb |
| **DNS** | your-alb-name.region.elb.amazonaws.com |
| **Región** | us-east-2 (Ohio) |
| **Protocolo** | HTTP/HTTPS |
| **Puerto** | 80 (HTTP), 443 (HTTPS) |
| **Estado** | Activo |

#### URL de Acceso

```
http://your-alb-name.region.elb.amazonaws.com
```

### 3.2 Funcionamiento del ALB

#### Diagrama de Flujo

```
                        Internet
                           |
                           ▼
        ┌──────────────────────────────────┐
        │   AWS Application Load Balancer   │
        │  (cloudcinema-alb)                │
        │  Puerto 80/443                   │
        └──────────────┬───────────────────┘
                       │
           ┌───────────┼───────────┐
           │           │           │
           ▼           ▼           ▼
      ┌─────────┐  ┌─────────┐  ┌─────────┐
      │ Backend │  │ Backend │  │ Backend │
      │ Node.js │  │ Python  │  │ Python  │
      │(3000)   │  │(5000)   │  │(5000)   │
      └────┬────┘  └────┬────┘  └────┬────┘
           │           │           │
           └───────────┼───────────┘
                       │
                       ▼
            ┌──────────────────────┐
            │   Base de Datos      │
            │   MySQL (localhost)  │
            │   Puerto 3306        │
            └──────────────────────┘
```

### 3.3 Reglas de Enrutamiento (Routing Rules)

El ALB distribuye el tráfico según las siguientes reglas:

#### Regla 1: Rutas Node.js
```
Condición: Ruta = /api/auth/*
Destino: Backend Node.js (Puerto 3000)
Tipo: Forward
```

#### Regla 2: Rutas Python
```
Condición: Ruta = /api/movies/*
Destino: Backend Python (Puerto 5000)
Tipo: Forward
```

#### Regla 3: Health Check
```
Condición: Ruta = /health
Destino: Ambos backends
Tipo: Forward
Intervalo: 30 segundos
Timeout: 5 segundos
```

### 3.4 Target Groups (Grupos de Destino)

#### Target Group 1: Backend Node.js
| Propiedad | Valor |
|-----------|-------|
| Nombre | cloudcinema-nodejs-targets |
| Protocolo | HTTP |
| Puerto | 3000 |
| Health Check Path | /health |
| Healthy Threshold | 2 |
| Unhealthy Threshold | 3 |
| Timeout | 5 segundos |

#### Target Group 2: Backend Python
| Propiedad | Valor |
|-----------|-------|
| Nombre | cloudcinema-python-targets |
| Protocolo | HTTP |
| Puerto | 5000 |
| Health Check Path | /health |
| Healthy Threshold | 2 |
| Unhealthy Threshold | 3 |
| Timeout | 5 segundos |

### 3.5 Health Checks

El ALB verifica continuamente la salud de cada instancia:

```
Petición HTTP GET /health
↓
Respuesta esperada:
{
  "status": "OK",
  "database": "Connected",
  "server": "Node.js | Python"
}
↓
Código HTTP: 200
↓
Instancia marcada como HEALTHY
```

#### Configuración
- **Intervalo:** 30 segundos
- **Timeout:** 5 segundos
- **Healthy Threshold:** 2 revisiones exitosas
- **Unhealthy Threshold:** 3 revisiones fallidas

### 3.6 Balanceo de Carga

El ALB distribuye el tráfico de las siguientes formas:

1. **Round-Robin:** Distribuye las peticiones secuencialmente entre instancias
2. **Sticky Sessions:** (Opcional) Las cookies vinculan a usuarios con instancias específicas
3. **Least Outstanding Requests:** Envía nuevas peticiones a la instancia con menos solicitudes pendientes

### 3.7 Escalabilidad Automática

Cuando la carga aumenta:
1. Las métricas de CloudWatch detectan aumento de CPU/memoria
2. Auto Scaling Group lanza nuevas instancias
3. Las nuevas instancias se registran en los Target Groups
4. El ALB automáticamente las incluye en el balanceo

### 3.8 Configuración en el Frontend

En el archivo `frontend/js/config.js`:

```javascript
window.API_CONFIG = {
    API_BASE_URL: "http://your-alb-dns-or-backend-url",
    S3_BASE_URL: "https://your-s3-bucket.s3.your-region.amazonaws.com"
};
```

En React (`clcinemaapp/services/authService.ts`):

```typescript
const API_BASE = import.meta.env.VITE_API_URL;

export const register = async (userData) => {
    const response = await fetch(`${API_BASE}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData)
    });
    return response.json();
};
```

### 3.9 Monitoreo del ALB

#### Métricas CloudWatch
- **RequestCount:** Total de solicitudes
- **TargetResponseTime:** Tiempo de respuesta promedio
- **HealthyHostCount:** Cantidad de instancias saludables
- **UnHealthyHostCount:** Cantidad de instancias defectuosas
- **HTTPCode_Target_5XX_Count:** Errores del servidor
- **HTTPCode_Target_4XX_Count:** Errores del cliente

#### Alertas Configuradas
```
Después de 5 minutos con:
- HealthyHostCount = 0 → Alerta CRÍTICA
- UnHealthyHostCount > 2 → Alerta ADVERTENCIA
- HTTPCode_Target_5XX_Count > 100 → Alerta CRÍTICA
```

### 3.10 Ventajas del ALB en CloudCinema

 **Alta Disponibilidad:** Si una instancia falla, el tráfico se redistribuye  
 **Escalabilidad:** Maneja automáticamente aumento de carga  
 **Latencia Reducida:** El ALB está en la misma región que los backends  
 **Distribución Inteligente:** Enruta según rutas y condiciones  
 **Health Checks:** Detecta instancias no saludables  
 **HTTPS/SSL:** Soporte para tráfico cifrado  
 **Logging:** Registro de todas las peticiones  
 **Bajo Costo:** Pago por capacidad utilizada  

---

## 4. Tecnologías Utilizadas

| TypeScript | 5.9.3 | Tipado estático |
| Vite | 7.3.1 | Build tool y dev server |
| React Router DOM | 7.13.0 | Enrutamiento |
| ESLint | 9.39.1 | Linting |

### Backend Node.js
| Tecnología | Versión | Propósito |
|-----------|---------|----------|
| Express.js | 5.2.1 | Framework web |
| MySQL2 | 3.17.2 | Driver MySQL |
| AWS SDK | 2.1693.0 | Integración AWS |
| CORS | 2.8.6 | Políticas CORS |
| dotenv | 17.3.1 | Variables de entorno |
| Multer | 2.0.2 | Carga de archivos |
| Crypto | 1.0.1 | Encriptación |

### Backend Python
| Tecnología | Versión | Propósito |
|-----------|---------|----------|
| Flask | 3.1.3 | Framework web |
| Flask-CORS | 6.0.2 | CORS para Flask |
| Boto3 | 1.42.52 | SDK AWS Python |
| PyMySQL | 1.1.2 | Driver MySQL |
| python-dotenv | 1.2.1 | Variables de entorno |

### Infraestructura
| Servicio | Propósito |
|---------|----------|
| AWS S3 | Almacenamiento de archivos multimedia |
| AWS IAM | Gestión de credenciales y permisos |
| MySQL | Base de datos relacional |
| Node.js | Runtime JavaScript |
| Python 3.x | Runtime Python |

---

## 5. Estructura de Directorios

```
Practica_1/
├── backend-nodejs/                     # Backend en Node.js/Express
│   ├── config/
│   │   └── database.js                # Configuración de MySQL Pool
│   ├── controllers/
│   │   ├── authController.js          # Lógica de registro y login
│   │   ├── movieController.js         # Gestión de películas
│   │   ├── playlistController.js      # Gestión de listas
│   │   └── userController.js          # Gestión de usuarios
│   ├── routes/
│   │   ├── authRoutes.js              # Rutas de autenticación
│   │   ├── movieRoutes.js             # Rutas de películas
│   │   ├── playlistRoutes.js          # Rutas de playlists
│   │   └── userRoutes.js              # Rutas de usuarios
│   ├── utils/
│   │   └── encryption.js              # Utilidades de encriptación MD5
│   ├── server.js                      # Archivo principal
│   ├── package.json                   # Dependencias Node.js
│   └── .env.example                   # Ejemplo de variables de entorno
│
├── backend-python/                    # Backend en Python/Flask
│   ├── config/
│   │   ├── database.py                # Configuración de MySQL
│   │   ├── s3.py                      # Configuración de AWS S3
│   │   └── __init__.py
│   ├── controllers/
│   │   ├── auth_controller.py         # Lógica de autenticación
│   │   ├── movie_controller.py        # Gestión de películas
│   │   ├── playlist_controller.py     # Gestión de playlists
│   │   ├── user_controller.py         # Gestión de usuarios
│   │   └── __init__.py
│   ├── routes/
│   │   ├── authRoutes.py              # Rutas de autenticación
│   │   └── __init__.py
│   ├── utils/
│   │   ├── encryption.py              # Encriptación
│   │   └── __init__.py
│   ├── app.py                         # Archivo principal Flask
│   ├── requirements.txt                # Dependencias Python
│   └── __pycache__/
│
├── clcinemaapp/                       # Frontend en React + TypeScript
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   │   └── authService.ts         # Servicio de autenticación
│   │   ├── App.tsx                    # Componente principal
│   │   ├── main.tsx                   # Entry point
│   │   ├── App.css
│   │   └── index.css
│   ├── public/                        # Archivos estáticos
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── eslint.config.js
│
├── frontend/                          # Frontend HTML5/CSS/JS Vanilla
│   ├── index.html                     # Página principal
│   ├── login.html                     # Página de login
│   ├── register.html                  # Página de registro
│   ├── perfil.html                    # Página de perfil
│   ├── mi_lista.html                  # Página de mis películas
│   ├── css/
│   │   └── styles.css                 # Estilos globales
│   └── js/
│       ├── config.js                  # Configuración
│       ├── index.js                   # JavaScript principal
│       ├── login.js                   # Lógica de login
│       ├── register.js                # Lógica de registro
│       ├── perfil.js                  # Lógica de perfil
│       └── mi_lista.js                # Lógica de playlist
│
├── docs/                              # Documentación del proyecto
│   ├── arquitectura/                  # Diagramas de arquitectura
│   ├── configuracion/                 # Guías de configuración
│   ├── capturas/                      # Screenshots del proyecto
│   └── sql/
│       └── schema/
│           └── schema.sql             # Script de base de datos
│
└── Manual_tecnico.md                  # Este archivo
```

---

## 6. Configuración del Sistema

### 5.1 Variables de Entorno

Ambos backends requieren un archivo `.env` con la siguiente estructura:

#### Backend Node.js (`.env`)
```env
# Puerto del servidor
PORT=3000

# Configuración de Base de Datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=cloudcinema

# Configuración de AWS
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key

# Configuración de S3
S3_BUCKET_NAME=cloudcinema-bucket
```

#### Backend Python (`.env`)
```env
# Puerto del servidor
PORT=5000

# Configuración de Base de Datos
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password
DB_NAME=cloudcinema

# Configuración de AWS
AWS_REGION=us-east-1
AWS_ACCESS_KEY_ID=tu_access_key
AWS_SECRET_ACCESS_KEY=tu_secret_key

# Configuración de S3
S3_BUCKET_NAME=cloudcinema-bucket
```

### 5.2 Configuración de Base de Datos

**Servidor:** MySQL 5.7 o superior  
**Base de Datos:** `cloudcinema`  
**Charset:** UTF-8

#### Credenciales por Defecto (Desarrollo)
```
Host: localhost
Usuario: root
Contraseña: (vacía o la configurada)
Puerto: 3306
```

---

## 7. Base de Datos

### 6.1 Esquema Relacional

```sql
-- Base de datos
CREATE DATABASE IF NOT EXISTS cloudcinema;
USE cloudcinema;

-- Tabla de Usuarios
CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(255) NOT NULL,
    correo VARCHAR(255) NOT NULL UNIQUE,
    contrasena VARCHAR(32) NOT NULL,
    foto_perfil VARCHAR(500),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Películas
CREATE TABLE peliculas (
    id_pelicula INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    director VARCHAR(255) NOT NULL,
    anio_estreno INT NOT NULL,
    poster_url VARCHAR(500) NOT NULL,
    contenido_url VARCHAR(500) NOT NULL,
    estado ENUM('Disponible', 'Proximo estreno') NOT NULL,
    fecha_agregada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de Lista de Reproducción
CREATE TABLE lista_reproduccion (
    id_lista INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT NOT NULL,
    id_pelicula INT NOT NULL,
    fecha_agregada TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE (id_usuario, id_pelicula),
    
    FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON DELETE CASCADE,
    
    FOREIGN KEY (id_pelicula)
        REFERENCES peliculas(id_pelicula)
        ON DELETE CASCADE
);
```

### 6.2 Relaciones Entre Tablas

```
usuarios (1) ──────< lista_reproduccion >────── (1) peliculas
    ↓
 id_usuario Foreign Key                    id_pelicula Foreign Key
```

### 6.3 Descripción de Tablas

#### Tabla: `usuarios`
| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id_usuario | INT | PRIMARY KEY, AUTO_INCREMENT | Identificador único del usuario |
| nombre_completo | VARCHAR(255) | NOT NULL | Nombre completo del usuario |
| correo | VARCHAR(255) | NOT NULL, UNIQUE | Email único para login |
| contrasena | VARCHAR(32) | NOT NULL | Contraseña encriptada (MD5) |
| foto_perfil | VARCHAR(500) | NULL | URL de foto en S3 |
| fecha_registro | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Fecha de registro |

#### Tabla: `peliculas`
| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id_pelicula | INT | PRIMARY KEY, AUTO_INCREMENT | Identificador único de película |
| titulo | VARCHAR(255) | NOT NULL | Título de la película |
| director | VARCHAR(255) | NOT NULL | Nombre del director |
| anio_estreno | INT | NOT NULL | Año de estreno |
| poster_url | VARCHAR(500) | NOT NULL | URL del póster en S3 |
| contenido_url | VARCHAR(500) | NOT NULL | URL del video en S3 |
| estado | ENUM | NOT NULL | Disponible o Próximo estreno |
| fecha_agregada | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Fecha de adición al catálogo |

#### Tabla: `lista_reproduccion`
| Campo | Tipo | Restricciones | Descripción |
|-------|------|---------------|-------------|
| id_lista | INT | PRIMARY KEY, AUTO_INCREMENT | Identificador único |
| id_usuario | INT | NOT NULL, FOREIGN KEY | Referencia al usuario |
| id_pelicula | INT | NOT NULL, FOREIGN KEY | Referencia a la película |
| fecha_agregada | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP | Cuándo se agregó |

---

## 8. Seguridad e Usuarios IAM

### 7.1 Estrategia de Seguridad

CloudCinema implementa múltiples capas de seguridad:

1. **Encriptación de Contraseñas:** MD5 (Nota: En producción se recomienda bcrypt o Argon2)
2. **Validación de Entrada:** Consultas parametrizadas para prevenir inyección SQL
3. **CORS:** Configurado para controlar acceso entre dominios
4. **Variables de Entorno:** Credenciales no versionadas en el código

### 7.2 Usuarios y Permisos AWS IAM

Para la integración con AWS S3, se requiere crear un usuario IAM con los siguientes permisos:

#### Política de IAM Recomendada

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "S3ReadWrite",
      "Effect": "Allow",
      "Action": [
        "s3:GetObject",
        "s3:PutObject",
        "s3:DeleteObject",
        "s3:ListBucket"
      ],
      "Resource": [
        "arn:aws:s3:::cloudcinema-bucket",
        "arn:aws:s3:::cloudcinema-bucket/*"
      ]
    }
  ]
}
```

#### Creación del Usuario IAM

**Pasos:**

1. Acceder a AWS Console → IAM → Usuarios
2. Crear nuevo usuario: `cloudcinema-app`
3. Seleccionar tipo de acceso: **Solo acceso programático**
4. Adjuntar política personalizada (ver arriba)
5. Guardar **Access Key ID** y **Secret Access Key**

#### Credenciales por Usuario IAM

```yaml
Usuario: cloudcinema-app
Tipo: Acceso Programático
Permisos:
  - s3:GetObject (Lectura)
  - s3:PutObject (Escritura)
  - s3:DeleteObject (Eliminación)
  - s3:ListBucket (Listar bucket)
Región: us-east-1
Bucket: cloudcinema-bucket
```

### 7.3 Tokens y Sesiones

- **Tipo de Autenticación:** Basada en sesión (almacenamiento local en cliente)
- **Datos de Sesión:** id_usuario, nombre, correo
- **Almacenamiento:** localStorage (frontend)

---

## 9. API REST - Endpoints

### 8.1 Endpoints de Autenticación (`/api/auth`)

#### Registro de Usuario
```http
POST /api/auth/register
Content-Type: application/json

{
  "nombre_completo": "Juan Pérez",
  "correo": "juan@example.com",
  "contrasena": "password123"
}

Respuesta (201 Created):
{
  "message": "Usuario registrado correctamente"
}
```

#### Login de Usuario
```http
POST /api/auth/login
Content-Type: application/json

{
  "correo": "juan@example.com",
  "contrasena": "password123"
}

Respuesta (200 OK):
{
  "message": "Login exitoso",
  "user": {
    "id_usuario": 1,
    "nombre_completo": "Juan Pérez",
    "correo": "juan@example.com"
  }
}
```

### 8.2 Endpoints de Películas (`/api/movies`)

#### Obtener Todas las Películas
```http
GET /api/movies

Respuesta (200 OK):
[
  {
    "id_pelicula": 1,
    "titulo": "Interestelar",
    "director": "Christopher Nolan",
    "anio_estreno": 2014,
    "poster_url": "https://s3.amazonaws.com/...",
    "contenido_url": "https://s3.amazonaws.com/...",
    "estado": "Disponible",
    "fecha_agregada": "2026-02-25T10:30:00"
  },
  ...
]
```

#### Obtener Película por ID
```http
GET /api/movies/:id

Respuesta (200 OK):
{
  "id_pelicula": 1,
  "titulo": "Interestelar",
  "director": "Christopher Nolan",
  "anio_estreno": 2014,
  "poster_url": "https://s3.amazonaws.com/...",
  "contenido_url": "https://s3.amazonaws.com/...",
  "estado": "Disponible",
  "fecha_agregada": "2026-02-25T10:30:00"
}
```

### 8.3 Endpoints de Playlist (`/api/playlist`)

#### Agregar Película a Playlist
```http
POST /api/playlist
Content-Type: application/json

{
  "id_usuario": 1,
  "id_pelicula": 5
}

Respuesta (201 Created):
{
  "message": "Película agregada a la playlist"
}
```

#### Obtener Playlist del Usuario
```http
GET /api/playlist/:id_usuario

Respuesta (200 OK):
[
  {
    "id_lista": 1,
    "id_usuario": 1,
    "id_pelicula": 5,
    "fecha_agregada": "2026-02-25T12:00:00",
    "titulo": "Inception",
    "director": "Christopher Nolan"
  },
  ...
]
```

#### Remover Película de Playlist
```http
DELETE /api/playlist/:id_usuario/:id_pelicula

Respuesta (200 OK):
{
  "message": "Película removida de la playlist"
}
```

### 8.4 Endpoints de Usuario (`/api/user`)

#### Obtener Datos del Usuario
```http
GET /api/user/:id_usuario

Respuesta (200 OK):
{
  "id_usuario": 1,
  "nombre_completo": "Juan Pérez",
  "correo": "juan@example.com",
  "foto_perfil": "https://s3.amazonaws.com/...",
  "fecha_registro": "2026-01-15T08:45:00"
}
```

#### Actualizar Perfil
```http
PATCH /api/user/:id_usuario
Content-Type: application/json

{
  "nombre_completo": "Juan Carlos Pérez",
  "foto_perfil": "https://s3.amazonaws.com/foto.jpg"
}

Respuesta (200 OK):
{
  "message": "Perfil actualizado correctamente"
}
```

### 8.5 Health Check

```http
GET /health

Respuesta (200 OK):
{
  "status": "OK",
  "database": "Connected",
  "server": "Node.js | Python"
}
```

---

## 10. Instalación y Configuración

### 9.1 Requisitos Previos

- **Node.js:** v18+ (para backend Node.js)
- **Python:** 3.8+ (para backend Python)
- **MySQL:** 5.7+ (o MariaDB equivalente)
- **npm:** v9+ (gestor de paquetes Node.js)
- **pip:** versión actual (gestor de paquetes Python)
- **Git:** para control de versiones
- **Cuenta AWS:** para S3 e IAM

### 9.2 Instalación Paso a Paso

#### Paso 1: Clonar el Repositorio
```bash
cd /ruta/del/proyecto
git clone <repositorio-url>
cd Practica_1
```

#### Paso 2: Configurar Base de Datos MySQL

```bash
# Iniciar MySQL
mysql -u root -p

# Ejecutar el script SQL
source docs/sql/schema/schema.sql

# Verificar tablas creadas
USE cloudcinema;
SHOW TABLES;
```

#### Paso 3: Instalar Backend Node.js

```bash
cd backend-nodejs

# Crear archivo .env
cp .env.example .env

# Editar .env con credenciales reales
nano .env

# Instalar dependencias
npm install

# Iniciar servidor (puerto 3000)
npm start
```

#### Paso 4: Instalar Backend Python

```bash
cd ../backend-python

# Crear ambiente virtual
python -m venv venv

# Activar ambiente virtual
source venv/bin/activate  # Linux/Mac
# ó
venv\Scripts\activate  # Windows

# Instalar dependencias
pip install -r requirements.txt

# Crear archivo .env
cp .env.example .env

# Editar .env con credenciales reales
nano .env

# Iniciar servidor (puerto 5000)
python app.py
```

#### Paso 5: Instalar Frontend React

```bash
cd ../clcinemaapp

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

#### Paso 6: Instalar Frontend HTML/CSS/JS

El frontend HTML/CSS/JS no requiere instalación especial. Solo se necesita servir los archivos estáticos con un servidor HTTP simple.

```bash
cd ../frontend

# Opción 1: Usar Python SimpleHTTPServer
python -m http.server 8000

# Opción 2: Usar Node.js http-server
npx http-server -p 8000
```

### 9.3 Verificación de Instalación

Ejecutar health checks:

```bash
# Backend Node.js
curl http://localhost:3000/health

# Backend Python
curl http://localhost:5000/health

# Frontend React
# Acceder a: http://localhost:5173

# Frontend HTML
# Acceder a: http://localhost:8000
```

Respuestas esperadas:

```json
{
  "status": "OK",
  "database": "Connected",
  "server": "Node.js | Python"
}
```

---

## 11. Documentación de Componentes

### 10.1 Backend Node.js

#### Módulo: Conexión a Base de Datos (`config/database.js`)

```javascript
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    connectionLimit: 10
});

module.exports = pool.promise();
```

**Parámetros:**
- `host` - Dirección del servidor MySQL
- `user` - Usuario de base de datos
- `password` - Contraseña
- `database` - Nombre de la base de datos
- `connectionLimit` - Máximo de conexiones simultáneas

#### Módulo: Encriptación (`utils/encryption.js`)

```javascript
function encryptMD5(text) {
    return crypto.createHash('md5').update(text).digest('hex');
}
```

**Uso:** Proteger contraseñas de usuarios

**Nota:** MD5 NO es seguro para producción. Usar bcrypt en su lugar.

#### Controlador: Autenticación (`controllers/authController.js`)

```javascript
// Métodos exportados:
exports.register = async (req, res) => { ... }
exports.login = async (req, res) => { ... }
```

**Funcionalidad:**
- Validación de entrada
- Verificación de usuario duplicado
- Encriptación de contraseña
- Consultas parametrizadas

### 10.2 Backend Python

#### Módulo: Conexión a Base de Datos (`config/database.py`)

```python
def get_connection():
    return pymysql.connect(
        host=os.getenv("DB_HOST"),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("DB_NAME"),
        cursorclass=pymysql.cursors.DictCursor
    )
```

**Características:**
- Soporte para diccionarios (campos nombrados)
- Manejo automático de encoding

#### Módulo: AWS S3 (`config/s3.py`)

```python
s3 = boto3.client(
    "s3",
    region_name=os.getenv("AWS_REGION"),
    aws_access_key_id=os.getenv("AWS_ACCESS_KEY_ID"),
    aws_secret_access_key=os.getenv("AWS_SECRET_ACCESS_KEY")
)
```

**Operaciones disponibles:**
- Upload de archivos
- Download de archivos
- Listar objetos
- Eliminar objetos

### 10.3 Frontend React + TypeScript

#### Estructura de Carpetas
```
src/
├── components/      # Componentes reutilizables
├── pages/          # Páginas principales
├── services/       # Servicios de API
├── App.tsx         # Componente raíz
└── main.tsx        # Entry point
```

#### Servicio: Autenticación (`services/authService.ts`)

Maneja todas las llamadas HTTP de autenticación:
- Registro
- Login
- Logout
- Recuperación de sesión

### 10.4 Frontend HTML/CSS/JS

#### Estructura
```
frontend/
├── index.html      # Página principal
├── login.html      # Login
├── register.html   # Registro
├── perfil.html     # Perfil de usuario
├── mi_lista.html   # Playlist del usuario
├── css/
│   └── styles.css  # Estilos globales
└── js/
    ├── config.js   # URLs de API, configuración
    ├── index.js    # JavaScript principal
    ├── login.js    # Lógica de login
    ├── register.js # Lógica de registro
    ├── perfil.js   # Lógica de perfil
    └── mi_lista.js # Lógica de playlist
```

---

## Troubleshooting y Solución de Problemas

### Problema: "Connection refused" en MySQL

**Solución:**
```bash
# Verificar que MySQL está corriendo
sudo systemctl status mysql

# Iniciar MySQL si no está corriendo
sudo systemctl start mysql

# Verificar credenciales en .env
cat .env | grep DB_
```

### Problema: "Module not found" en Node.js

**Solución:**
```bash
# Reinstalar dependencias
rm -rf node_modules package-lock.json
npm install
```

### Problema: "ModuleNotFoundError" en Python

**Solución:**
```bash
# Asegurar que el ambiente virtual está activado
source venv/bin/activate

# Reinstalar dependencias
pip install -r requirements.txt
```

### Problema: CORS errors

**Solución:**
Verificar que CORS está configurado correctamente en ambos servidores:

```javascript
// Node.js
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PATCH", "DELETE"],
  allowedHeaders: ["Content-Type"]
}));

# Python
CORS(app, resources={r"/*": {"origins": "*"}})
```

### Problema: AWS S3 access denied

**Solución:**
1. Verificar que las credenciales IAM son correctas en el `.env`
2. Confirmar que la política IAM tiene permisos en el bucket
3. Verificar que el nombre del bucket es correcto

---

## Próximos Pasos y Mejoras Futuras

1. **Implementar JWT:** Reemplazar autenticación basada en sesión
2. **Mejorar seguridad:** Usar bcrypt para contraseñas y validación HTTPS
3. **Agregar pruebas unitarias:** Jest (Node.js) y pytest (Python)
4. **Implementar caché:** Redis para mejorar rendimiento
5. **Agregar logging:** Winston (Node.js) y logging (Python)
6. **Containerizar:** Docker para deployment
7. **CI/CD:** Implementar GitHub Actions o GitLab CI
8. **Monitoreo:** Implementar Application Insights o CloudWatch

---

## Licencia y Créditos

**Proyecto:** CloudCinema  
**Grupo:** SEMINARIO1_A_1S2026_G2
**Institución:** USAC  
**Año:** 2026

---

**Versión del Manual:** 1.0.0  
**Última actualización:** 25 de febrero de 2026

Para más información o soporte, contactar al grupo de desarrollo.
