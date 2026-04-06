import { useState } from "react";
import { apiPost } from "../api/client";
import { useNavigate } from "react-router-dom";
import { CaptchaBox } from "../components/CaptchaBox";

export default function Signup({ onSignup }) {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [captchaToken, setCaptchaToken] = useState("");
  const [showCaptcha, setShowCaptcha] = useState(false);

  const handleCaptchaVerified = (token) => {
    setCaptchaToken(token);
    setShowCaptcha(false);
  };

  async function handleSignup(e) {
    e.preventDefault();

    // Show captcha if not verified
    if (!captchaToken) {
      setShowCaptcha(true);
      return;
    }

    try {
      await apiPost("/auth/register", {
        email,
        password,
        captchaToken
      });

      alert("Account created! You can now log in.");
      if (onSignup) onSignup();
      navigate("/login");

    } catch (err) {
      console.error("Signup error:", err);
      const message = err.response?.data?.message || "Signup failed. Email may already be used.";
      alert(message);

      // Reset captcha if it was captcha related error
      if (message.includes("captcha") || message.includes("Captcha")) {
        setCaptchaToken("");
        setShowCaptcha(true);
      }
    }
  }

  return (
    <div style={{
      display: "flex",
      justifyContent: "center",
      marginTop: "80px",
      flexDirection: "column",
      alignItems: "center",
      gap: "20px"
    }}>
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
          onSubmit={handleSignup}
          style={{
            display: "flex",
            flexDirection: "column",
            width: "300px",
            gap: "10px",
            padding: "20px",
            border: "1px solid #ccc",
            borderRadius: "8px"
          }}
        >
          <h2>Sign Up</h2>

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
            {captchaToken ? "Create Account" : "Verify Captcha"}
          </button>

          <p style={{ marginTop: "10px", textAlign: "center" }}>
            Already have an account? <a href="/login" style={{ color: "#007bff", textDecoration: "none" }}>Login</a>
          </p>
        </form>
      )}
    </div>
  );
}
