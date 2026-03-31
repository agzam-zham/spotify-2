import { createContext, useState, useEffect, useContext } from "react";
import { AuthContext } from "./AuthContext";

export const AlbumContext = createContext();

export function AlbumProvider({ children }) {
  const { token } = useContext(AuthContext);
  const [ratings, setRatings] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("ratings")) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem("ratings", JSON.stringify(ratings));
  }, [ratings]);

  useEffect(() => {
    if (!token) return;

    fetch("/api/ratings", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then((res) => res.ok ? res.json() : null)
      .then((data) => {
        if (data?.ratings) {
          setRatings(data.ratings);
        }
      })
      .catch(() => {
        // keep local ratings if backend is unavailable
      });
  }, [token]);

  const rateAlbum = async (id, value) => {
    setRatings(prev => ({ ...prev, [id]: value }));

    if (!token) return;

    try {
      await fetch("/api/ratings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ albumId: id, value }),
      });
    } catch (error) {
      console.error("Не удалось сохранить оценку", error);
    }
  };

  return (
    <AlbumContext.Provider value={{ ratings, rateAlbum }}>
      {children}
    </AlbumContext.Provider>
  );
}
