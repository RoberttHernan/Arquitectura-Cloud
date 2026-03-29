from flask import Flask, jsonify
from flask_cors import CORS
import os
from dotenv import load_dotenv


print("APP INICIANDO...")

# Cargar variables de entorno
load_dotenv()

# Crear aplicación Flask
app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# Importar controladores (DESPUÉS de crear app)
from controllers.auth_controller import register, login
from controllers.movie_controller import get_all_movies, get_movie_by_id
from controllers.playlist_controller import (
    add_to_playlist,
    get_playlist,
    remove_from_playlist
)

from controllers.user_controller import update_profile, get_user_by_id


# ==========================
# Health Check
# ==========================    

@app.route("/health", methods=["GET"])
def health():
    return jsonify({
        "status": "OK",
        "server": "Python"
    })


# ==========================
# AUTH ROUTES
# ==========================

@app.route("/api/auth/register", methods=["POST"])
def register_route():
    return register()


@app.route("/api/auth/login", methods=["POST"])
def login_route():
    return login()


@app.route("/api/movies", methods=["GET"])
def movies_route():
    return get_all_movies()

@app.route("/api/movies/<int:id>", methods=["GET"])
def movie_by_id_route(id):
    return get_movie_by_id(id)


@app.route("/api/playlist", methods=["POST"])
def add_playlist_route():
    return add_to_playlist()

@app.route("/api/playlist/<int:id_usuario>", methods=["GET"])
def get_playlist_route(id_usuario):
    return get_playlist(id_usuario)

@app.route("/api/playlist/<int:id_usuario>/<int:id_pelicula>", methods=["DELETE"])
def delete_playlist_route(id_usuario, id_pelicula):
    return remove_from_playlist(id_usuario, id_pelicula)


@app.route("/api/user/<int:id_usuario>", methods=["PATCH"])
def update_profile_route(id_usuario):
    return update_profile(id_usuario)


@app.route("/api/user/<int:id_usuario>", methods=["GET"])
def get_user_route(id_usuario):
    return get_user_by_id(id_usuario)


if __name__ == "__main__":
    port = int(os.getenv("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)


# ==========================
# MAIN
# ============
