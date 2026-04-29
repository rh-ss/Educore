export const getUser = () => {
  if (typeof window === "undefined") return null;
  const u = localStorage.getItem("user");
  return u ? JSON.parse(u) : null;
};

export const getToken = () => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("accessToken");
};

export const setAuth = (user: any, accessToken: string, refreshToken: string) => {
  localStorage.setItem("user", JSON.stringify(user));
  localStorage.setItem("accessToken", accessToken);
  localStorage.setItem("refreshToken", refreshToken);
};

export const clearAuth = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("refreshToken");
};

export const isLoggedIn = () => !!getToken();

export const redirectByRole = (role: string) => {
  const routes: Record<string, string> = {
    super_admin: "/admin",
    institute_admin: "/dashboard",
    teacher: "/teacher",
    student: "/learn",
  };
  return routes[role] || "/login";
};