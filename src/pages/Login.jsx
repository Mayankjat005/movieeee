import { useState } from "react";
import { apiPost } from "../api/client";
import { useNavigate } from "react-router-dom";
import { CaptchaBox } from "../components/CaptchaBox";

export default function Login({ onLogin }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [showCaptcha, setShowCaptcha] = useState(false);

  const handleCaptchaVerified = (token) => {
    setCaptchaToken(token);
    setShowCaptcha(false);
  };

  async function handleLogin(e) {
    e.preventDefault();

    // Show captcha if not verified
    if (!captchaToken) {
      setShowCaptcha(true);
      return;
    }

    try {
      const data = await apiPost("/auth/login", {
        email,
        password,
        captchaToken
      });

      if (!data.token) {
        alert("Invalid email or password");
        return;
      }

      localStorage.setItem("token", data.token);
      if (onLogin) onLogin();
      navigate("/");
    } catch (err) {
      console.error("Login error:", err);
      const message = err.response?.data?.message || "Login failed.";
      alert(message);
      
      // Reset captcha if it was captcha related error
      if (message.includes("captcha") || message.includes("Captcha")) {
        setCaptchaToken("");
        setShowCaptcha(true);
      }
    }
  }

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        marginTop: "80px",
        flexDirection: "column",
        alignItems: "center",
        gap: "20px"
      }}
    >
      {showCaptcha ? (
        <div>
          <CaptchaBox onVerified={handleCaptchaVerified} />
          <div style={{ textAlign: "center", marginTop: "10px" }}>
            <button 
              onClick={() => setShowCaptcha(false)}
              style={{
                padding: "8px 16px",
                background: "#666",
                color: "white",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer"
              }}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleLogin}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "12px",
            width: "300px",
            padding: "20px",
            border: "1px solid #ccc",
            borderRadius: "8px"
          }}
        >
          <h2>Login</h2>

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {captchaToken && (
            <div style={{ 
              padding: "8px", 
              background: "#d4edda", 
              color: "#155724", 
              borderRadius: "4px",
              fontSize: "14px",
              textAlign: "center"
            }}>
              ✓ Captcha verified
            </div>
          )}

          <button type="submit">
            {captchaToken ? "Login" : "Verify Captcha"}
          </button>

          <p style={{ marginTop: "10px", textAlign: "center" }}>
            Don't have an account? <a href="/signup" style={{ color: "#007bff", textDecoration: "none" }}>Sign Up</a>
          </p>
        </form>
      )}
    </div>
  );
}
