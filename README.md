# Arquitectura Cloud

Repositorio de proyectos enfocados en arquitectura cloud, infraestructura en AWS y patrones de diseño para aplicaciones modernas desplegadas en la nube. Cada proyecto dentro de este repositorio es un caso de uso real que demuestra distintos servicios, configuraciones y decisiones arquitectónicas sobre plataformas cloud.

---

## Proyectos

### [Cloud Cinema](./Cloud%20cinema/)

Plataforma web de streaming de películas construida sobre AWS. Implementa una arquitectura de tres capas con alta disponibilidad: frontend React + vanilla JS, dos backends paralelos (Node.js y Python) balanceados por un AWS ALB, base de datos MySQL en RDS y almacenamiento de medios en S3.

**Servicios AWS:** EC2 · ALB · RDS · S3 · IAM
**Stack:** React · TypeScript · Node.js · Express · Python · Flask · MySQL

---

### [Salud Plus](./Salud_Plus/)

Plataforma de salud digital para gestión de citas médicas construida con Docker Compose. Conecta pacientes, médicos y administradores en un sistema full-stack con autenticación JWT, doble factor (2FA vía email) y notificaciones automáticas.

**Servicios:** Frontend React + Vite · Backend Express · PostgreSQL 15 · Docker Compose
**Stack:** React 19 · Node.js · Express 5 · PostgreSQL · JWT · Nodemailer · Jest · Cypress
**Demo:** [saludplus360.tech](https://saludplus360.tech)

---

## Sobre este repositorio

Este repositorio reúne implementaciones prácticas de arquitecturas cloud en diversas plataformas (principalmente AWS). El objetivo es explorar y demostrar patrones comunes en el diseño de sistemas distribuidos:

- **Alta disponibilidad** mediante load balancers y múltiples instancias
- **Separación de responsabilidades** con arquitecturas multicapa
- **Backends poliglotas** que exponen la misma API en distintos lenguajes
- **Gestión de infraestructura** con servicios gestionados (RDS, S3, ALB)
- **Seguridad** mediante IAM, variables de entorno y políticas de acceso mínimo

Cada proyecto incluye documentación técnica, esquemas de arquitectura y guías de configuración para reproducir el entorno.
