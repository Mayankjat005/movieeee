import { useState, useEffect } from "react";
import { apiGet } from "../api/client";
import { useNavigate } from "react-router-dom";



export default function MoviesGrid() {
  const [movies, setMovies] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    apiGet("/movies").then(setMovies);
  }, []);

  return (
    <div style={{ padding: "20px" }}>

      <button
        onClick={() => {
          localStorage.removeItem("token");
          window.location.href = "/login";
        }}
        style={{
          padding: "8px 16px",
          background: "red",
          color: "white",
          border: "none",
          borderRadius: "6px",
          cursor: "pointer",
          marginBottom: "20px"
        }}
      >
        Logout
      </button>

      <h1>Your Movies</h1>

      <div
        style={{
          display: "grid",
          gap: "20px",
          gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
          marginTop: "20px",
        }}
      >
        {movies.map((movie) => (
          <div
            key={movie._id}
            style={{ cursor: "pointer" }}
            onClick={() => navigate(`/movie/${movie._id}`)}
          >
            <img
              src={movie.posterUrl}
              alt={movie.title}
              style={{
                width: "100%",
                height: "240px",
                objectFit: "cover",
                borderRadius: "8px"
              }}
            />

            <h4>{movie.title}</h4>
          </div>
        ))}
      </div>
    </div>
  );
}
