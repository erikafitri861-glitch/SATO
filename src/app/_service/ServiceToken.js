class TokenService {
  getLocalRefreshToken() {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("refresh") || null;
    }
    return null;
  }

  getLocalAccessToken() {
    if (typeof window !== "undefined") {
      return sessionStorage.getItem("token") || null;
    }
    return null;
  }

  updateLocalAccessToken(token) {
    if (typeof window !== "undefined") {
      sessionStorage.setItem("token", token);
    }
  }

  getUser() {
    if (typeof window !== "undefined") {
      const user = sessionStorage.getItem("user");
      return user ? JSON.parse(user) : null;
    }
    return null;
  }

  removeUser() {
    if (typeof window !== "undefined") {
      sessionStorage.clear();
    }
  }

  getMenu() {
    if (typeof window !== "undefined") {
      const menu = sessionStorage.getItem("menu");
      return menu ? JSON.parse(menu) : null;
    }
    return null;
  }
}

export default new TokenService();
