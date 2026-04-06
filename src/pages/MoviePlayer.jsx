import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { apiGet, apiPost, getAuthHeaders } from "../api/client";

const API_BASE = "http://localhost:5000/api";

export default function MoviePlayer() {
  const { id } = useParams();
  const videoRef = useRef(null);
  const [movie, setMovie] = useState(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    apiGet(`/movies/${id}`).then(setMovie);
    apiGet(`/movies/${id}/progress`).then((p) =>
      setProgress(p?.lastPositionSeconds || 0)
    );
  }, [id]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.onloadedmetadata = () => {
      if (progress > 0 && progress < video.duration)
        video.currentTime = progress;
    };

    video.ontimeupdate = () => {
      apiPost(`/movies/${id}/progress`, {
        lastPositionSeconds: Math.floor(video.currentTime),
      }).catch(() => {});
    };
  }, [progress, id]);

  if (!movie) return <p>Loading...</p>;

  const token = localStorage.getItem("token");
  const streamUrl = `${API_BASE}/movies/${id}/stream?token=${token}`;

  return (
    <div style={{ padding: "20px" }}>
      <h2>{movie.title}</h2>
      <video
        ref={videoRef}
        controls
        style={{ width: "90%", height: "auto" }}
        src={streamUrl}
      />
    </div>
  );
}
