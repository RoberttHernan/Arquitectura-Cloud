from flask import request, jsonify
from utils.encryption import encrypt_md5
from config.database import get_connection


# REGISTER
def register():
    try:
        data = request.get_json()

        nombre_completo = data.get("nombre_completo")
        correo = data.get("correo")
        contrasena = data.get("contrasena")

        if not nombre_completo or not correo or not contrasena:
            return jsonify({"message": "Todos los campos son obligatorios"}), 400

        conn = get_connection()
        with conn.cursor() as cursor:
            
            # Verificar correo existente
            cursor.execute("SELECT * FROM usuarios WHERE correo = %s", (correo,))
            existing = cursor.fetchall()

            if len(existing) > 0:
                conn.close()
                return jsonify({"message": "El correo ya está registrado"}), 400

            encrypted_password = encrypt_md5(contrasena)

            cursor.execute(
                "INSERT INTO usuarios (nombre_completo, correo, contrasena) VALUES (%s, %s, %s)",
                (nombre_completo, correo, encrypted_password)
            )

            conn.commit()
        conn.close()

        return jsonify({"message": "Usuario registrado correctamente"}), 201

    except Exception as e:
        return jsonify({"error": str(e)}), 500


# LOGIN
def login():
    try:
        data = request.get_json()

        correo = data.get("correo")
        contrasena = data.get("contrasena")

        encrypted_password = encrypt_md5(contrasena)

        conn = get_connection()
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT id_usuario, nombre_completo, correo FROM usuarios WHERE correo = %s AND contrasena = %s",
                (correo, encrypted_password)
            )
            user = cursor.fetchone()

        conn.close()

        if not user:
            return jsonify({"message": "Credenciales incorrectas"}), 401

        return jsonify({
            "message": "Login exitoso",
            "user": user
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500
