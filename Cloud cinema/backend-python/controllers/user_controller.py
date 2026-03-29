from flask import request, jsonify
from config.database import get_connection
from utils.encryption import encrypt_md5

from config.s3 import s3
import base64
import uuid
import os

def get_user_by_id(id_usuario):
    try:
        conn = get_connection()
        with conn.cursor() as cursor:
            cursor.execute(
                "SELECT id_usuario, nombre_completo, correo, foto_perfil FROM usuarios WHERE id_usuario = %s",
                (id_usuario,)
            )
            user = cursor.fetchone()

        conn.close()

        if not user:
            return jsonify({"message": "Usuario no encontrado"}), 404

        return jsonify(user)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


def update_profile(id_usuario):
    try:
        data = request.get_json()

        nombre_completo = data.get("nombre_completo")
        contrasena_actual = data.get("contrasena_actual")
        foto_perfil = data.get("foto_perfil")

        if not contrasena_actual:
            return jsonify({"message": "Contraseña actual requerida"}), 400

        conn = get_connection()
        with conn.cursor() as cursor:

            cursor.execute(
                "SELECT contrasena FROM usuarios WHERE id_usuario = %s",
                (id_usuario,)
            )
            user = cursor.fetchone()

            if not user:
                conn.close()
                return jsonify({"message": "Usuario no encontrado"}), 404

            if encrypt_md5(contrasena_actual) != user["contrasena"]:
                conn.close()
                return jsonify({"message": "Contraseña incorrecta"}), 401

            # Actualizar nombre
            if nombre_completo:
                cursor.execute(
                    "UPDATE usuarios SET nombre_completo = %s WHERE id_usuario = %s",
                    (nombre_completo, id_usuario)
                )

            # Actualizar foto
            if foto_perfil:
                # Limpiar prefijo base64
                image_data = base64.b64decode(
                    foto_perfil.split(",")[1]
                )

                file_name = f"Fotos_Perfil/{uuid.uuid4()}.jpg"

                s3.put_object(
                    Bucket=os.getenv("S3_BUCKET_IMAGES"),
                    Key=file_name,
                    Body=image_data,
                    ContentType="image/jpeg"
                )

                cursor.execute(
                    "UPDATE usuarios SET foto_perfil = %s WHERE id_usuario = %s",
                    (file_name, id_usuario)
                )

            conn.commit()

        conn.close()

        return jsonify({"message": "Perfil actualizado correctamente"})

    except Exception as e:
        return jsonify({"error": str(e)}), 500



