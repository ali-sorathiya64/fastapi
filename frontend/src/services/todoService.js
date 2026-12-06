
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
      Array.isArray(message) ? message.map((item) => item.msg).join(", ") : message
    );
  }

  return data;
}

export async function getTodos(token) {
  const response = await fetch(`${API_URL}/todo/`, {
    headers: {
      Authorization: token,
    },
  });

  return handleResponse(response);
}

export async function createTodo(todoData, token) {
  const response = await fetch(`${API_URL}/todo/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
    body: JSON.stringify(todoData),
  });

  return handleResponse(response);
}

export async function updateTodo(id, todoData, token) {
  const response = await fetch(`${API_URL}/todo/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: token,
    },
    body: JSON.stringify(todoData),
  });

  return handleResponse(response);
}

export async function deleteTodo(id, token) {
  const response = await fetch(`${API_URL}/todo/${id}`, {
    method: "DELETE",
    headers: {
      Authorization: token,
    },
  });

  return handleResponse(response);
}
