import { useState } from "react";
import { useNavigate, Navigate } from "react-router";
import { useAuth } from "../context/AuthContext";
import "../App.css";

const API_URL = "http://localhost:3000";

export default function Login() {
  const { user, isLoading, login, register, logout } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [protectedData, setProtectedData] = useState(null);

  const handleLocalSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (isRegister) {
        await register(formData.name, formData.email, formData.password);
      } else {
        await login(formData.email, formData.password);
      }

      setFormData({ name: "", email: "", password: "" });
      // Optional: uncomment below if you want to jump straight to your chat home page after login
      // navigate("/");
    } catch (err) {
      setError(err.message || "Authentication failed");
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/auth/google`;
  };

  const fetchProtectedData = async () => {
    const res = await fetch(`${API_URL}/api/protected`, {
      credentials: "include",
    });
    const data = await res.json();
    setProtectedData(data);
  };

  const handleLogout = async () => {
    await logout();
    setProtectedData(null);
  };

  if (isLoading) {
    return <p className="auth-subtitle">Checking session...</p>;
  }

  return (
    <main className="login-main">
      <div className="auth-container">
        <div className="auth-card">
          {!user ? (
            <>
              <h2 className="auth-title">
                {isRegister ? "Create an Account" : "Welcome Back"}
              </h2>
              <p className="auth-subtitle">
                {isRegister
                  ? "Sign up with your email or Google account"
                  : "Sign in to continue to your dashboard"}
              </p>

              <form onSubmit={handleLocalSubmit} className="auth-form">
                {isRegister && (
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      className="form-input"
                      type="text"
                      placeholder="Abdella Mohammed"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                    />
                  </div>
                )}

                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    className="form-input"
                    type="email"
                    placeholder="name@example.com"
                    required
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="••••••••"
                    required
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                  />
                </div>

                <button type="submit" className="btn btn-primary">
                  {isRegister ? "Create Account" : "Sign In"}
                </button>
              </form>

              {error && <div className="error-banner">{error}</div>}

              <p className="toggle-text">
                {isRegister
                  ? "Already have an account?"
                  : "Don't have an account?"}{" "}
                <button
                  type="button"
                  className="toggle-link"
                  onClick={() => {
                    setIsRegister(!isRegister);
                    setError("");
                  }}
                >
                  {isRegister ? "Sign In" : "Register"}
                </button>
              </p>

              <div className="divider">
                <span>OR</span>
              </div>

              <button
                type="button"
                onClick={handleGoogleLogin}
                className="btn btn-google"
              >
                <svg width="18" height="18" viewBox="0 0 48 48">
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                  />
                </svg>
                Continue with Google
              </button>
            </>
          ) : (
            <Navigate to="/" />
            // <div>
            //   <div className="profile-header">
            //     {user.thumbnail && (
            //       <img
            //         src={user.thumbnail}
            //         alt="Profile"
            //         className="profile-avatar"
            //       />
            //     )}
            //     <h2 className="auth-title">{user.name || "User"}</h2>
            //     <p className="auth-subtitle" style={{ marginBottom: 0 }}>
            //       {user.email}
            //     </p>
            //     <span className="badge">{user.authProvider}</span>
            //   </div>

            //   <div className="action-row">
            //     <button
            //       onClick={fetchProtectedData}
            //       className="btn btn-primary"
            //     >
            //       Test API
            //     </button>
            //     <button onClick={handleLogout} className="btn btn-danger">
            //       Logout
            //     </button>
            //   </div>

            //   {protectedData && (
            //     <pre className="json-box">
            //       {JSON.stringify(protectedData, null, 2)}
            //     </pre>
            //   )}
            // </div>
          )}
        </div>
      </div>
    </main>
  );
}
