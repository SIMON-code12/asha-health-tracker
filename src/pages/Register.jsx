import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Heart, AlertCircle } from "lucide-react";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "", workerId: "", panchayat: "", district: "", phone: "",
    email: "", password: "", confirmPassword: ""
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) return setError("Passwords do not match.");
    if (form.password.length < 6) return setError("Password must be at least 6 characters.");
    setError(""); setLoading(true);
    try {
      await register(form.email, form.password, {
        name: form.name, workerId: form.workerId, panchayat: form.panchayat,
        district: form.district, phone: form.phone, role: "asha"
      });
      navigate("/dashboard");
    } catch (err) {
      setError(err.message.includes("email-already-in-use")
        ? "This email is already registered."
        : "Registration failed. Please try again.");
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-emerald-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-primary-600 rounded-2xl shadow-lg mb-3">
            <Heart className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold text-gray-900">Create your account</h1>
          <p className="text-sm text-gray-500 mt-1">ASHA Worker Registration</p>
        </div>

        <div className="card p-6">
          {error && (
            <div className="flex items-start gap-2 bg-red-50 border border-red-100 text-red-700 text-sm rounded-xl p-3 mb-4">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />{error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="label">Full Name</label>
                <input className="input" value={form.name} onChange={set("name")} placeholder="Meera Krishnan" required />
              </div>
              <div>
                <label className="label">Worker ID</label>
                <input className="input" value={form.workerId} onChange={set("workerId")} placeholder="KL-2024-001" required />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={form.phone} onChange={set("phone")} placeholder="9876543210" type="tel" />
              </div>
              <div>
                <label className="label">Panchayat</label>
                <input className="input" value={form.panchayat} onChange={set("panchayat")} placeholder="Thrikkakara" required />
              </div>
              <div>
                <label className="label">District</label>
                <input className="input" value={form.district} onChange={set("district")} placeholder="Ernakulam" required />
              </div>
              <div className="col-span-2">
                <label className="label">Email</label>
                <input className="input" type="email" value={form.email} onChange={set("email")} placeholder="meera@example.com" required />
              </div>
              <div>
                <label className="label">Password</label>
                <input className="input" type="password" value={form.password} onChange={set("password")} placeholder="Min 6 chars" required />
              </div>
              <div>
                <label className="label">Confirm Password</label>
                <input className="input" type="password" value={form.confirmPassword} onChange={set("confirmPassword")} placeholder="Repeat password" required />
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 mt-2">
              {loading ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : "Create account"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{" "}
            <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
