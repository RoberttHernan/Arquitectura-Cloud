import React, { useRef, useState } from "react";
import { registerUser } from "./services/authService";

const Register: React.FC = () => {
     const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
   const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileImage, setProfileImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
const [cameraActive, setCameraActive] = useState(false);
  const [error, setError] = useState(""); 


const startCamera = async () => {
    
    setCameraActive(true);
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: true,
    });

    if (videoRef.current) {
      videoRef.current.srcObject = stream;
      await videoRef.current.play(); // 👈 IMPORTANTE
    }

  } catch (error) {
    console.error(error);
    alert("No se pudo acceder a la cámara");
  }
    };

   const takePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (video && canvas) {
      const context = canvas.getContext("2d");

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      context?.drawImage(video, 0, 0);

      const imageData = canvas.toDataURL("image/png");
      setPreview(imageData);

      // Convertir base64 a File
      fetch(imageData)
        .then(res => res.blob())
        .then(blob => {
          const file = new File([blob], "profile.png", { type: "image/png" });
          setProfileImage(file);
        });

      stopCamera();
    }
  };

    const stopCamera = () => {
    const stream = videoRef.current?.srcObject as MediaStream;
    stream?.getTracks().forEach(track => track.stop());
    setCameraActive(false);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (file) {
      setProfileImage(file);

      // Crear preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      setError("Las contraseñas no coinciden");
      return;
    }

    try {
      await registerUser({
        fullName: fullName,
        password: password,
        profileImage: profileImage,
      });

      alert("Usuario registrado correctamente");

    } catch (err) {
      setError("Error al registrar usuario");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="register-form">
      <input
          type="text"
          placeholder="Nombre completo"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
        />

        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <input
          type="password"
          placeholder="Confirmar contraseña"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />


      <input
        type="file"
        name="profileImage"
        accept="image/*"
        capture="environment"
        onChange={handleImageChange}
      />

       {!cameraActive && (
          <button type="button" onClick={startCamera}>
            Abrir cámara
          </button>
        )}

        {cameraActive && (
          <>
            <video ref={videoRef} autoPlay className="video-preview" />
            <button type="button" onClick={takePhoto}>
              Tomar foto
            </button>
          </>
        )}

        {preview && (
          <img src={preview} alt="Preview" className="image-preview" />
        )}

        <canvas ref={canvasRef} style={{ display: "none" }} />

      {error && <p>{error}</p>}

      <button type="submit">Registrarse</button>
    </form>
  );
};

export default Register;