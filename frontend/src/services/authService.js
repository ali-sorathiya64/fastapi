
const API_URL = "http://127.0.0.1:8000/api";

async function handleResponse(response) {
  const data = await response.json();

  if (!response.ok) {
    const message =
      data.message ||
      data.detail ||
      (data.errors && Object.values(data.errors).join(", ")) ||
      "Something went wrong";

    throw new Error(
      Array.isArray(message)
        ? message.map((item) => item.msg).join(", ")
        : message
    );
  }

  return data;
}

export async function registerUser(userData) {
  const response = await fetch(`${API_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  });

  return handleResponse(response);
}

export async function loginUser(credentials) {
  const response = await fetch(`${API_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });

  return handleResponse(response);
}
