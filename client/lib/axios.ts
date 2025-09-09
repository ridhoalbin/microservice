// lib/axios.ts
import axios, { AxiosInstance } from "axios";

const createApiClient = (baseURL: string): AxiosInstance => {
  const client = axios.create({ baseURL });

  // Interceptor token
  client.interceptors.request.use(
    (config) => {
      if (typeof window !== "undefined") {
        const token = localStorage.getItem("token");
        if (token) {
          config.headers["Authorization"] = `Bearer ${token}`;
        }
      }
      return config;
    },
    (error) => Promise.reject(error)
  );

  return client;
};

// mapping microservice ke env
const services: Record<string, string | undefined> = {
  auth: process.env.NEXT_PUBLIC_AUTH_SERVICE,
  user: process.env.NEXT_PUBLIC_USER_SERVICE,
  product: process.env.NEXT_PUBLIC_PRODUCT_SERVICE,
  payment: process.env.NEXT_PUBLIC_PAYMENT_SERVICE,
};

// 🔹 extend AxiosInstance agar punya method `.service()`
interface CustomAxiosInstance extends AxiosInstance {
  service: (name: keyof typeof services) => AxiosInstance;
}

// ✅ default client (pakai NEXT_PUBLIC_API_URL)
const apiClient = createApiClient(
  process.env.NEXT_PUBLIC_API_URL as string
) as CustomAxiosInstance;

// ✅ tambahkan method `.service()`
apiClient.service = (name) => {
  const baseURL = services[name];
  if (!baseURL) {
    throw new Error(`Service "${name}" not found in .env`);
  }
  return createApiClient(baseURL);
};

export default apiClient;
