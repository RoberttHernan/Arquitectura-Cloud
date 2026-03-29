export interface LoginResponse {
  token: string;
}

export interface RegisterRequest {
  fullName: string;
  password: string;
  profileImage: File | null;
}


const API_URL = import.meta.env.VITE_API_URL;

export async function login(correo: string, contrasena: string): Promise<LoginResponse> {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ correo, contrasena }),
  });

  if (!response.ok) {
    throw new Error("Credenciales inválidas");
  }

  return response.json();
}



export const registerUser = async (data: RegisterRequest) => {
  const formData = new FormData();
  formData.append("fullName", data.fullName);
  formData.append("password", data.password);

  if (data.profileImage) {
    formData.append("profileImage", data.profileImage);
  }

  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Error en el registro");
  }

  return response.json();
};