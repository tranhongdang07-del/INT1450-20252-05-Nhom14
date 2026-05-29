import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

// Attach token automatically
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Global response error handler
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired — clear and redirect
      localStorage.removeItem('token');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth ──────────────────────────────────────────────────────────────
export const authService = {
  register: (data) => apiClient.post('/auth/register', data),
  login: (data) => apiClient.post('/auth/login', data),
  logout: () => apiClient.post('/auth/logout'),
};

// ── Users ─────────────────────────────────────────────────────────────
export const userService = {
  getProfile: () => apiClient.get('/users/me'),
  updateProfile: (data) => apiClient.put('/users/me', data),
  getAllUsers: (params) => apiClient.get('/users', { params }),
  deleteUser: (id) => apiClient.delete(`/users/${id}`),
  deactivateUser: (id) => apiClient.put(`/users/${id}/deactivate`),
};

// ── Fields ────────────────────────────────────────────────────────────
export const fieldService = {
  getAllFields: (params) => apiClient.get('/fields', { params }),
  getFieldById: (id) => apiClient.get(`/fields/${id}`),
  createField: (data) => apiClient.post('/fields', data),
  updateField: (id, data) => apiClient.put(`/fields/${id}`, data),
  deleteField: (id) => apiClient.delete(`/fields/${id}`),
  addReview: (fieldId, data) => apiClient.post(`/fields/${fieldId}/reviews`, data),
};

// ── Bookings ──────────────────────────────────────────────────────────
export const bookingService = {
  getAllBookings: (params) => apiClient.get('/bookings', { params }),
  getBookingById: (id) => apiClient.get(`/bookings/${id}`),
  createBooking: (data) => apiClient.post('/bookings', data),
  updateBooking: (id, data) => apiClient.put(`/bookings/${id}`, data),
  cancelBooking: (id, reason) => apiClient.delete(`/bookings/${id}`, { data: { reason } }),
  getFieldAvailability: (fieldId, date) =>
    apiClient.get(`/bookings/field/${fieldId}/availability`, { params: { date } }),
  acceptBooking: (id) => apiClient.put(`/bookings/${id}`, { status: 'confirmed' }),
  rejectBooking: (id, reason) => apiClient.delete(`/bookings/${id}`, { data: { reason } }),
};

// ── Payments ──────────────────────────────────────────────────────────
export const paymentService = {
  getAllPayments: (params) => apiClient.get('/payments', { params }),
  getPaymentById: (id) => apiClient.get(`/payments/${id}`),
  createPayment: (data) => apiClient.post('/payments', data),
  confirmPayment: (id, data) => apiClient.post(`/payments/${id}/confirm`, data),
  cancelPayment: (id, data) => apiClient.post(`/payments/${id}/cancel`, data),
  refundPayment: (id, data) => apiClient.post(`/payments/${id}/refund`, data),
  getPaymentStatistics: (params) => apiClient.get('/payments/statistics/report', { params }),

  /** Create payment + confirm in one call */
  payBooking: async (bookingId, amount, paymentMethod = 'card') => {
    // Step 1 — create payment record
    const paymentRes = await apiClient.post('/payments', {
      bookingId,
      amount: Number(amount),
      paymentMethod,
    });

    const paymentId = paymentRes.data.payment?._id;
    if (!paymentId) throw new Error('Không thể tạo đơn thanh toán');

    // Step 2 — confirm (simulate gateway callback)
    await apiClient.post(`/payments/${paymentId}/confirm`, {
      transactionId: `TXN_${Date.now()}_${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    });

    return paymentRes;
  },
};

export default apiClient;
