from flask import request, jsonify
from config.database import get_connection
import pymysql


# aniadir a playlist
def add_to_playlist():
    try:
        data = request.get_json()
        id_usuario = data.get("id_usuario")
        id_pelicula = data.get("id_pelicula")

        conn = get_connection()
        with conn.cursor() as cursor:

            # Verificar que película exista
            cursor.execute(
                "SELECT estado FROM peliculas WHERE id_pelicula = %s",
                (id_pelicula,)
            )
            movie = cursor.fetchone()

            if not movie:
                conn.close()
                return jsonify({"message": "Película no encontrada"}), 404

            if movie["estado"] != "Disponible":
                conn.close()
                return jsonify({"message": "Película no disponible"}), 400

            try:
                cursor.execute(
                    "INSERT INTO lista_reproduccion (id_usuario, id_pelicula) VALUES (%s, %s)",
                    (id_usuario, id_pelicula)
                )
                conn.commit()
            except pymysql.err.IntegrityError:
                conn.close()
                return jsonify({"message": "Película ya está en la lista"}), 400

        conn.close()

        return jsonify({"message": "Película agregada a la lista"}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# retornar PLAYLIST
def get_playlist(id_usuario):
    try:
        conn = get_connection()
        with conn.cursor() as cursor:
            cursor.execute("""
                SELECT p.*
                FROM lista_reproduccion l
                JOIN peliculas p ON l.id_pelicula = p.id_pelicula
                WHERE l.id_usuario = %s
                ORDER BY l.fecha_agregada DESC
            """, (id_usuario,))
            playlist = cursor.fetchall()

        conn.close()
        return jsonify(playlist)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# borrar de  playlist
def remove_from_playlist(id_usuario, id_pelicula):
    try:
        conn = get_connection()
        with conn.cursor() as cursor:
            cursor.execute(
                "DELETE FROM lista_reproduccion WHERE id_usuario = %s AND id_pelicula = %s",
                (id_usuario, id_pelicula)
            )
            conn.commit()

        conn.close()
        return jsonify({"message": "Película eliminada de la lista"})

    except Exception as e:
        return jsonify({"error": str(e)}), 500
