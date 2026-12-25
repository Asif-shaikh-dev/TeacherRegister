import { useState } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "react-toastify";
import API, { errorMessage } from "../api";
import { startSession, useLoggedIn } from "../session";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const loggedIn = useLoggedIn();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await API.post("/login", { email, password });
      startSession(data.token);
    } catch (err) {
      toast.error(errorMessage(err));
      setLoading(false);
    }
  };

  if (loggedIn) return <Navigate to="/register" replace />;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <form className="bg-white p-6 rounded-lg shadow-md w-96" onSubmit={handleLogin}>
        <h2 className="text-xl font-bold mb-4">Admin Login</h2>
        <input
          type="email"
          placeholder="Email"
          className="w-full p-2 border mb-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Password"
          className="w-full p-2 border mb-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button disabled={loading} className="bg-blue-600 text-white px-4 py-2 w-full rounded disabled:opacity-50">
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}
