from flask import jsonify
from config.database import get_connection


# Retorna todas la peliculas
def get_all_movies():
    try:
        conn = get_connection()
        with conn.cursor() as cursor:
            cursor.execute("SELECT * FROM peliculas ORDER BY fecha_agregada DESC")
            movies = cursor.fetchall()
        conn.close()

        return jsonify(movies)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# retorna una pelicula por su id
def get_movie_by_id(id):
    try:
        conn = get_connection()
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT * FROM peliculas WHERE id_pelicula = %s",
                (id,)
            )
            movie = cursor.fetchone()
        conn.close()

        if not movie:
            return jsonify({"message": "Película no encontrada"}), 404

        return jsonify(movie)

    except Exception as e:
        return jsonify({"error": str(e)}), 500
