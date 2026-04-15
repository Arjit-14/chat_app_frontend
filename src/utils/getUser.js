import { jwtDecode } from "jwt-decode";

export const getUserFromToken = () => {
  const token = localStorage.getItem("token");
  if (!token) return null;

  try {
    const decoded = jwtDecode(token);
    return { 
      id: decoded.id, 
      email: decoded.email, 
      username: decoded.username, 
      avatarColor: decoded.avatarColor 
    };
  } catch {
    return null;
  }
};