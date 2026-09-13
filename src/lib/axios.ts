import axios from "axios";

const isServer = typeof window === "undefined";

const api = axios.create({
  baseURL: isServer
    ? process.env.NEXT_PUBLIC_API_URL // SSR: ยิงตรงไป API
    : "/api", // Client: ผ่าน proxy
  withCredentials: true,
});

if (typeof window !== "undefined") {
  api.interceptors.response.use(
    (response) => response,
    async (error) => {
      const originalRequest = error.config;

      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;
        try {
          await axios.get("/api/auth/refresh", {
            withCredentials: true,
          });

          return api(originalRequest);
        } catch (refreshError) {
          window.location.href = "/auth/signin";
          return Promise.reject(refreshError);
        }
      }

      const customMessage = error.response?.data?.message || "เกิดข้อผิดพลาด";
      error.message = customMessage;

      return Promise.reject(error);
    },
  );
}

export default api;
