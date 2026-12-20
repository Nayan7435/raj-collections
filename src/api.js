const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

async function request(path, { method = "GET", body, token } = {}) {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      headers: {
        ...(body && { "Content-Type": "application/json" }),
        ...(token && { Authorization: `Bearer ${token}` }),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Server se connect nahi ho paya. Thodi der baad try karo.");
  }

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const err = new Error(data.message || "Kuch gadbad ho gayi");
    err.status = res.status;
    throw err;
  }
  return data;
}

export const getProducts = () => request("/api/products");

export async function getProduct(id) {
  try {
    return await request(`/api/products/${id}`);
  } catch (err) {
    if (err.status === 404 || err.status === 400) return null;
    throw err;
  }
}

export const registerUser = (data) =>
  request("/api/auth/register", { method: "POST", body: data });

export const loginUser = (data) =>
  request("/api/auth/login", { method: "POST", body: data });

export const getMe = (token) => request("/api/auth/me", { token });

export const createOrder = (data, token) =>
  request("/api/orders", { method: "POST", body: data, token });

export const getMyOrders = (token) => request("/api/orders/mine", { token });

export const getOrder = (id, token) => request(`/api/orders/${id}`, { token });

export const cancelOrder = (id, token) =>
  request(`/api/orders/${id}/cancel`, { method: "PATCH", token });

export const getAdminOrders = (status, token) =>
  request(`/api/admin/orders${status ? `?status=${status}` : ""}`, { token });

export const updateOrderStatus = (id, status, token) =>
  request(`/api/admin/orders/${id}/status`, {
    method: "PATCH",
    body: { status },
    token,
  });

export const getPaymentSession = (orderId, token) =>
  request(`/api/payments/${orderId}/session`, { method: "POST", token });

export const verifyPayment = (data, token) =>
  request("/api/payments/verify", { method: "POST", body: data, token });
