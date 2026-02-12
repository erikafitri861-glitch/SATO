import axios from "axios";
import Request from "../_service/Request";
import ServiceToken from "../_service/ServiceToken";

const instance = axios.create({
  //baseURL: 'http://192.168.1.38:203/',
  //baseURL: "http://localhost:220/",
  // Menggunakan environment variable dengan fallback ke IP lokal
  //baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:220",
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || "http://192.168.1.225:220",
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let failedRequestsQueue = [];

const processQueue = (error, token = null) => {
  failedRequestsQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedRequestsQueue = [];
};

// Fungsi untuk memperbarui token
const refreshToken = async () => {
  try {
    const response = await Request.refreshToken();
    const accessToken = response.data.accessToken;
    ServiceToken.updateLocalAccessToken(accessToken);
    processQueue(null, accessToken);
  } catch (error) {
    processQueue(error, null);
    ServiceToken.removeUser();
    window.location.reload();
  } finally {
    isRefreshing = false;
  }
};

// Set interval untuk memperbarui token setiap 1 menit
setInterval(() => {
  const token = ServiceToken.getLocalAccessToken();

  if (token && !isRefreshing) {
    isRefreshing = true;
    refreshToken();
  }
}, 1 * 60 * 1000); // 1 menit dalam milidetik

instance.interceptors.request.use(
  (config) => {
    const token = ServiceToken.getLocalAccessToken();
    const user = ServiceToken.getUser();
    if (token) {
      config.headers["authorization"] = token;
      config.headers["iduser"] = user.idUser;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (res) => res,
  async (err) => {
    const originalConfig = err.config;
    if (originalConfig.url !== "/auth/signin" && err.response) {
      if (
        err.response.data.message === "Token expired or invalid" &&
        !originalConfig.headers._retry
      ) {
        if (!isRefreshing) {
          isRefreshing = true;
          try {
            await refreshToken();
            originalConfig.headers.authorization =
              ServiceToken.getLocalAccessToken();
            return instance(originalConfig);
          } catch (error) {
            return Promise.reject(error);
          }
        } else {
          return new Promise((resolve, reject) => {
            failedRequestsQueue.push({ resolve, reject });
          })
            .then((token) => {
              originalConfig.headers.authorization = token;
              return instance(originalConfig);
            })
            .catch((queueError) => Promise.reject(queueError));
        }
      }
    }
    return Promise.reject(err);
  }
);

export default instance;
