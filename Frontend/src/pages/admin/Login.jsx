import React, { useEffect, useState, useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { API } from "../../../API";
import { AuthContext } from "@/contextAPi/AuthContext";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuth, setToken, auth } = useContext(AuthContext);

  useEffect(() => {
    if (auth?.role === "admin") {
      navigate("/protected/admin", { replace: true });
    }
  }, [auth, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!email || !password) {
      toast.error("Email and password are required.");
      return;
    }

    try {
      setLoading(true);
      const response = await API.post("/users/login", { email, password });
      const userData = response?.data?.user;

      if (!response?.data?.success || !userData) {
        toast.error(response?.data?.message || "Login failed.");
        return;
      }

      if (userData.role !== "admin") {
        toast.error("Admin access only. Please use an admin account.");
        return;
      }

      localStorage.setItem("token", userData.token);
      localStorage.setItem("auth", JSON.stringify(userData));
      setToken(userData.token);
      setAuth(userData);
      toast.success("Admin login successful!");
      navigate("/protected/admin", { replace: true });
    } catch (error) {
      toast.error(error?.response?.data?.message || "Admin login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="h-screen w-full flex justify-center items-center bg-gray-200 px-2">
      <div className="bg-white w-full max-w-lg mx-auto rounded-lg shadow-lg overflow-hidden flex flex-col">
        <div className="w-full h-62">
          <img
            src="/authImage.jpg"
            alt="Admin Login illustration"
            className="object-cover w-full h-full"
          />
        </div>

        <div className="p-8 flex flex-col justify-center items-center">
          <h2 className="mb-3 text-xl md:text-2xl lg:text-3xl font-semibold text-gray-800">
            Admin Login
          </h2>
          <form onSubmit={handleSubmit} className="w-full max-w-xs flex flex-col gap-y-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-medium text-gray-700">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your admin email"
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200 border-gray-300"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-200 border-gray-300"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 mt-3 font-semibold rounded-lg text-white transition duration-300 ${
                loading ? "bg-gray-300 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"
              }`}
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
          <p className="mt-4 text-sm text-gray-500">
            Not an admin? <Link to="/login" className="text-blue-600 hover:underline">Use normal login</Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Login;

