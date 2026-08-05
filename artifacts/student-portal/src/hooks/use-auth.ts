import { useState, useEffect } from "react";

export function useAuth() {
  const [userId, setUserId] = useState<number | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const savedId = localStorage.getItem("careerpath_userId");
    if (savedId) {
      setUserId(parseInt(savedId, 10));
    }
    setIsLoaded(true);
  }, []);

  const login = (id: number) => {
    localStorage.setItem("careerpath_userId", id.toString());
    setUserId(id);
  };

  const logout = () => {
    localStorage.removeItem("careerpath_userId");
    setUserId(null);
  };

  return { userId, isLoaded, login, logout };
}