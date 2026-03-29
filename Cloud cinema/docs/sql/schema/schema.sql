
create database if not exists cloudcinema ;
use cloudcinema ;



CREATE TABLE usuarios (
    id_usuario INT AUTO_INCREMENT PRIMARY KEY,
    nombre_completo VARCHAR(255) NOT NULL,
    correo VARCHAR(255) NOT NULL UNIQUE,
    contrasena VARCHAR(32) NOT NULL,
    foto_perfil VARCHAR(500),
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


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

show tables ;