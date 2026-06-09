import React, { useEffect, useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { getFamilies, getAllVisitsByWorker } from "../firebase/firestore";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { BarChart3, Loader2, TrendingUp, Users, AlertTriangle } from "lucide-react";

const COLORS = ["#22c55e", "#f59e0b", "#ef4444"];

export default function Reports() {
  const { user, worker } = useAuth();
  const [families, setFamilies] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getFamilies(user.uid), getAllVisitsByWorker(user.uid)]).then(([f, v]) => {
      setFamilies(f); setVisits(v); setLoading(false);
    });
  }, [user]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 animate-spin text-primary-500" /></div>;

  // Status breakdown
  const statusData = [
    { name: "Healthy", value: families.filter(f => f.status === "green" || !f.status).length },
    { name: "Attention", value: families.filter(f => f.status === "amber").length },
    { name: "Critical", value: families.filter(f => f.status === "red").length },
  ].filter(d => d.value > 0);

  // Monthly visits over last 6 months
  const monthlyData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (5 - i));
    const label = d.toLocaleDateString("en-IN", { month: "short" });
    const count = visits.filter(v => {
      const vd = v.visitDate?.toDate?.() || new Date(v.visitDate);
      return vd.getMonth() === d.getMonth() && vd.getFullYear() === d.getFullYear();
    }).length;
    return { month: label, visits: count };
  });

  // Symptom frequency
  const symptomCount = {};
  visits.forEach(v => (v.symptoms || []).forEach(s => { symptomCount[s] = (symptomCount[s] || 0) + 1; }));
  const symptomData = Object.entries(symptomCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([name, count]) => ({ name, count }));

  // Health readings stats
  const sugarReadings = visits.filter(v => v.sugarLevel).map(v => v.sugarLevel);
  const bpReadings = visits.filter(v => v.bpSystolic).map(v => v.bpSystolic);
  const avg = arr => arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : "—";
  const high = (arr, threshold) => arr.filter(x => x > threshold).length;

  const coverage = families.length > 0
    ? Math.round((visits.filter(v => {
        const d = v.visitDate?.toDate?.() || new Date(v.visitDate);
        const now = new Date();
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      }).length / families.length) * 100)
    : 0;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Village Health Report</h1>
        <p className="text-sm text-gray-500 mt-1">{worker?.panchayat || "Your panchayat"} · {worker?.district || "Kerala"}</p>
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Families", value: families.length, color: "text-primary-700", bg: "bg-primary-50" },
          { label: "Total Visits", value: visits.length, color: "text-blue-700", bg: "bg-blue-50" },
          { label: "Avg Sugar (mg/dL)", value: avg(sugarReadings), color: "text-amber-700", bg: "bg-amber-50" },
          { label: "Monthly Coverage", value: `${coverage}%`, color: "text-emerald-700", bg: "bg-emerald-50" },
        ].map(s => (
          <div key={s.label} className="card p-4">
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* High readings alerts */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: "High Sugar (>140)", count: high(sugarReadings, 140), total: sugarReadings.length, icon: "🩸" },
          { label: "High BP (>140)", count: high(bpReadings, 140), total: bpReadings.length, icon: "❤️" },
          { label: "Critical Families", count: families.filter(f => f.status === "red").length, total: families.length, icon: "⚠️" },
        ].map(a => (
          <div key={a.label} className={`card p-4 ${a.count > 0 ? "border-red-100" : ""}`}>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs text-gray-500 font-semibold">{a.label}</p>
              <span className="text-lg">{a.icon}</span>
            </div>
            <p className={`text-2xl font-bold ${a.count > 0 ? "text-red-600" : "text-gray-900"}`}>
              {a.count}
              <span className="text-sm font-normal text-gray-400"> / {a.total}</span>
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Monthly visits chart */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-600" /> Monthly Visit Trend
          </h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="month" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }} />
              <Bar dataKey="visits" fill="#22c55e" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Family health status pie */}
        <div className="card p-5">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Users className="w-4 h-4 text-primary-600" /> Family Health Status
          </h2>
          {statusData.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <PieChart>
                <Pie data={statusData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[180px]">
              <p className="text-sm text-gray-400">No family data yet</p>
            </div>
          )}
        </div>

        {/* Symptom frequency */}
        {symptomData.length > 0 && (
          <div className="card p-5 lg:col-span-2">
            <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" /> Most Common Symptoms
            </h2>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={symptomData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11 }} allowDecimals={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 11 }} width={90} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }} />
                <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Panchayat info footer */}
      <div className="card p-5 bg-primary-50 border-primary-100">
        <p className="text-sm font-semibold text-primary-900 mb-1">Worker Performance Summary</p>
        <div className="grid grid-cols-3 gap-4 mt-3">
          {[
            { label: "Families Covered", value: `${families.length}` },
            { label: "Total Records", value: `${visits.length}` },
            { label: "This Month", value: `${monthlyData[5]?.visits || 0} visits` },
          ].map(s => (
            <div key={s.label}>
              <p className="text-lg font-bold text-primary-800">{s.value}</p>
              <p className="text-xs text-primary-600">{s.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
