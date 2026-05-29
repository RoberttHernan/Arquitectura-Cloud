# SaludPlus 360 — Sistema de Gestión Médica

> **Demo en vivo:** [https://saludplus360.tech](https://saludplus360.tech)

Sistema web full-stack para la gestión de citas médicas, diseñado para conectar pacientes con médicos de forma sencilla y segura. Desarrollado como proyecto universitario para el curso **Análisis y Diseño 1** — USAC 2026.

---

## Tabla de Contenidos

- [Descripción General](#descripción-general)
- [Tech Stack](#tech-stack)
- [Arquitectura](#arquitectura)
- [Funcionalidades](#funcionalidades)
- [Esquema de Base de Datos](#esquema-de-base-de-datos)
- [API Endpoints](#api-endpoints)
- [Instalación y Configuración](#instalación-y-configuración)
- [Variables de Entorno](#variables-de-entorno)
- [Ejecución con Docker](#ejecución-con-docker)
- [Pruebas](#pruebas)
- [Estructura del Proyecto](#estructura-del-proyecto)

---

## Descripción General

**SaludPlus 360** es una plataforma de salud digital que permite:

- A los **pacientes** registrarse, buscar médicos disponibles y agendar citas.
- A los **médicos** gestionar su perfil, configurar horarios y llevar historial de consultas.
- A los **administradores** aprobar médicos, gestionar usuarios y revisar reportes.

---

## Tech Stack

| Capa | Tecnología |
|------|-----------|
| Frontend | React 19 + Vite 7 + React Router 7 |
| Backend | Node.js + Express 5 |
| Base de datos | PostgreSQL 15 |
| Autenticación | JWT (jsonwebtoken) + bcryptjs |
| Email | Nodemailer (Gmail) |
| Uploads | Multer |
| Visualización | Chart.js |
| Contenedores | Docker + Docker Compose |
| Testing Backend | Jest + Supertest |
| Testing E2E | Cypress 15 |

---

## Arquitectura

```
┌─────────────────┐     HTTP/REST      ┌─────────────────┐     SQL      ┌──────────────┐
│   React + Vite  │ ──────────────────▶│  Express API    │ ────────────▶│  PostgreSQL  │
│   (port 5173)   │◀──────────────────  │  (port 5000)    │◀────────────  │  (port 5432) │
└─────────────────┘    JSON responses   └─────────────────┘              └──────────────┘
                                               │
                                               │ Nodemailer
                                               ▼
                                         Gmail SMTP
                                      (notificaciones)
```

Los tres servicios se orquestan con **Docker Compose** y se comunican en una red interna. El frontend solo necesita conocer la URL pública del backend.

---

## Funcionalidades

### Paciente
- Registro con validación de datos personales
- Inicio de sesión con JWT
- Búsqueda y visualización de médicos aprobados
- Visualización de horario y disponibilidad en tiempo real (slots por hora)
- Agendamiento y cancelación de citas
- Historial de citas con diagnóstico y medicamentos
- Perfil editable con foto

### Médico
- Registro con foto y número de colegiado (requiere aprobación del admin)
- Inicio de sesión — solo disponible para médicos en estado `aprobado`
- Configuración de horario semanal (días + rango horario)
- Actualización de horario con validación de citas activas conflictivas
- Dashboard con citas del día y próximas
- Registro de diagnóstico y medicamentos por cita
- Perfil editable

### Administrador
- Autenticación con doble factor (2FA vía correo electrónico)
- Panel de control con estadísticas generales
- Aprobación / rechazo de médicos
- Gestión de usuarios (pacientes y médicos)
- Reportes y gráficas de actividad (Chart.js)

---

## Esquema de Base de Datos

El sistema cuenta con **8 tablas principales**:

```
pacientes          médicos           administradores
    │                  │
    └──────────────────┘
           │
         citas
           │
    ┌──────┴──────┐
    │             │
diagnósticos  medicamentos
    
horario_medico   calificaciones   reportes
```

| Tabla | Descripción |
|-------|-------------|
| `pacientes` | Datos personales del paciente, credenciales |
| `medicos` | Datos del médico, especialidad, estado (pendiente/aprobado/rechazado) |
| `administradores` | Usuarios admin con hash de contraseña |
| `citas` | Relación paciente-médico con fecha, hora y estado |
| `horario_medico` | Días y rango horario de atención por médico (1:1) |
| `diagnosticos` | Diagnóstico registrado por el médico en cada cita |
| `medicamentos` | Medicamentos asignados por diagnóstico |
| `calificaciones` | Valoración del paciente al médico tras la cita |

El script completo de inicialización se encuentra en [database/init.sql](database/init.sql).

---

## API Endpoints

### Auth / Paciente — `/api/paciente`
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/registro` | Registrar nuevo paciente |
| POST | `/login` | Iniciar sesión |
| GET | `/perfil` | Obtener perfil (auth) |
| PUT | `/perfil` | Actualizar perfil (auth) |
| GET | `/medicos` | Listar médicos aprobados |
| GET | `/medicos/:id/horario` | Horario + slots disponibles |
| POST | `/citas` | Agendar cita |
| GET | `/citas` | Listar citas propias |
| DELETE | `/citas/:id` | Cancelar cita |

### Médico — `/api/medico`
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/registro` | Registrar médico |
| POST | `/login` | Iniciar sesión |
| GET | `/perfil` | Obtener perfil (auth) |
| PUT | `/perfil` | Actualizar perfil + foto (auth) |
| GET | `/horarios` | Obtener horario configurado |
| POST | `/horarios` | Crear horario |
| PUT | `/horarios` | Actualizar horario |
| GET | `/citas` | Ver citas propias |
| PUT | `/citas/:id/diagnostico` | Registrar diagnóstico |

### Admin — `/api/auth` / `/api/admin`
| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/auth/login` | Login admin |
| POST | `/auth/verify-2fa` | Verificar código 2FA |
| GET | `/admin/medicos/pendientes` | Médicos en espera |
| PUT | `/admin/medicos/:id/aprobar` | Aprobar médico |
| PUT | `/admin/medicos/:id/rechazar` | Rechazar médico |
| GET | `/admin/reportes` | Estadísticas generales |

---

## Instalación y Configuración

### Prerrequisitos

- [Docker](https://www.docker.com/) y Docker Compose
- Node.js 20+ (solo para desarrollo local sin Docker)
- PostgreSQL 15+ (solo para desarrollo local sin Docker)

### Configuración rápida con Docker

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/salud-plus.git
cd salud-plus

# 2. Crear el archivo de variables de entorno
cp .env.example .env
# Editar .env con tus valores reales

# 3. Levantar todos los servicios
docker compose up --build

# La aplicación estará disponible en:
# Frontend → http://localhost:5173
# Backend  → http://localhost:5000
# DB       → localhost:5432
```

### Desarrollo local (sin Docker)

```bash
# Backend
cd backend
npm install
# Crear un .env en la raíz del proyecto con las variables requeridas
npm run dev

# Frontend (en otra terminal)
cd frontend
npm install
npm run dev
```

---

## Variables de Entorno

Copia `.env.example` a `.env` y completa los valores:

```env
# Base de datos PostgreSQL
DB_USER=postgres
DB_PASSWORD=your_secure_password
DB_NAME=saludplus_db

# Firma de tokens JWT (mínimo 32 caracteres)
JWT_SECRET=your_super_secret_jwt_key_min_32_chars

# Cuenta Gmail para envío de notificaciones y 2FA
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password   # Gmail App Password, no la contraseña normal
```

> Para obtener un **Gmail App Password**: Cuenta de Google → Seguridad → Verificación en dos pasos → Contraseñas de aplicaciones.

---

## Ejecución con Docker

```bash
# Levantar en primer plano
docker compose up --build

# Levantar en segundo plano
docker compose up -d --build

# Ver logs del backend
docker compose logs -f backend

# Detener y eliminar contenedores
docker compose down

# Eliminar también los volúmenes (resetea la base de datos)
docker compose down -v
```

---

## Pruebas

### Tests unitarios e integración (Jest + Supertest)

```bash
cd backend
npm test
```

Los tests cubren:
- Registro y login de pacientes
- Registro y login de médicos
- Flujo de autenticación de administrador
- Endpoints protegidos con JWT

### Tests E2E (Cypress)

```bash
cd frontend
# Con interfaz gráfica
npx cypress open

# En modo headless
npx cypress run
```

---

## Estructura del Proyecto

```
salud-plus/
├── .env.example              # Plantilla de variables de entorno
├── .gitignore
├── docker-compose.yml        # Orquestación de servicios
├── database/
│   ├── init.sql              # Esquema inicial de la base de datos
│   └── migrate_hu203.sql     # Migraciones adicionales
├── backend/
│   ├── Dockerfile
│   ├── app.js                # Configuración de Express
│   ├── index.js              # Punto de entrada
│   ├── package.json
│   └── src/
│       ├── config/
│       │   ├── db.js         # Conexión a PostgreSQL
│       │   └── multer.js     # Configuración de uploads
│       ├── controllers/      # Lógica de negocio
│       ├── middlewares/      # Validación de JWT
│       └── routes/           # Definición de endpoints
├── frontend/
│   ├── Dockerfile
│   ├── vite.config.js
│   ├── package.json
│   └── src/
│       ├── App.jsx           # Router principal
│       ├── main.jsx          # Punto de entrada React
│       ├── pages/            # Vistas de la aplicación
│       └── styles/           # Estilos CSS
└── Documentacion/
    ├── ManualTecnico.md
    ├── Manual_Usuario.md
    ├── Historias_de_Usuario.md
    ├── DiagramaER.png
    └── ...
```

---

## Demo

La aplicación está desplegada y disponible en:

**[https://saludplus360.tech](https://saludplus360.tech)**

---

*Proyecto desarrollado para el curso Análisis y Diseño 1 — USAC, primer semestre 2026.*
