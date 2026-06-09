import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getFamilies, getRecentVisits } from "../firebase/firestore";
import {
  Users, HeartPulse, Activity, AlertTriangle, Calendar,
  TrendingUp, ChevronRight, Clock, CheckCircle2
} from "lucide-react";

function StatCard({ icon: Icon, label, value, sub, color = "primary" }) {
  const colors = {
    primary: "bg-primary-50 text-primary-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
    blue: "bg-blue-50 text-blue-600",
  };
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{label}</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
          {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
        </div>
        <div className={`p-2.5 rounded-xl ${colors[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user, worker } = useAuth();
  const [families, setFamilies] = useState([]);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getFamilies(user.uid), getRecentVisits(user.uid)]).then(([f, v]) => {
      setFamilies(f); setVisits(v); setLoading(false);
    });
  }, [user]);

  const now = new Date();
  const thisMonth = visits.filter(v => {
    const d = v.visitDate?.toDate?.() || new Date(v.visitDate);
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  });

  const overdue = families.filter(f => {
    if (!f.lastVisit) return true;
    const last = f.lastVisit?.toDate?.() || new Date(f.lastVisit);
    return (now - last) / (1000 * 60 * 60 * 24) > 90;
  });

  const highRisk = families.filter(f => f.status === "red");
  const needsAttention = families.filter(f => f.status === "amber");

  const today = new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" });

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good morning, {worker?.name?.split(" ")[0] || "Worker"} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-1">{today}</p>
        </div>
        <Link to="/families" className="btn-primary flex items-center gap-2">
          <Users className="w-4 h-4" />
          <span className="hidden sm:inline">View Families</span>
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Families" value={families.length} sub={`${families.reduce((a, f) => a + (f.memberCount || 0), 0)} members`} />
        <StatCard icon={CheckCircle2} label="Visits This Month" value={thisMonth.length} sub="recorded visits" color="primary" />
        <StatCard icon={AlertTriangle} label="Overdue (90d+)" value={overdue.length} sub="need immediate visit" color="amber" />
        <StatCard icon={HeartPulse} label="High Risk" value={highRisk.length} sub="critical families" color="red" />
      </div>

      {/* Alerts */}
      {overdue.length > 0 && (
        <div className="card p-5 border-l-4 border-amber-400">
          <div className="flex items-center gap-2 mb-3">
            <Clock className="w-4 h-4 text-amber-600" />
            <h2 className="font-semibold text-gray-900">Overdue Visits</h2>
            <span className="badge-amber">{overdue.length} families</span>
          </div>
          <div className="space-y-2">
            {overdue.slice(0, 4).map(f => (
              <Link
                key={f.id}
                to={`/families/${f.id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-amber-50 transition-colors group"
              >
                <div>
                  <p className="text-sm font-semibold text-gray-900">{f.houseName}</p>
                  <p className="text-xs text-gray-500">{f.memberCount || 0} members · {f.address || "No address"}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-amber-600 transition-colors" />
              </Link>
            ))}
          </div>
          {overdue.length > 4 && (
            <Link to="/families" className="text-sm text-amber-600 font-semibold mt-2 inline-block hover:underline">
              View all {overdue.length} overdue →
            </Link>
          )}
        </div>
      )}

      {/* Recent families */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary-600" /> Recent Families
          </h2>
          <Link to="/families" className="text-sm text-primary-600 font-semibold hover:underline">
            View all
          </Link>
        </div>

        {families.length === 0 ? (
          <div className="text-center py-10">
            <Users className="w-10 h-10 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">No families added yet.</p>
            <Link to="/families" className="btn-primary mt-3 inline-flex">Add your first family</Link>
          </div>
        ) : (
          <div className="space-y-2">
            {families.slice(0, 6).map(f => (
              <Link
                key={f.id}
                to={`/families/${f.id}`}
                className="flex items-center justify-between p-3 rounded-xl hover:bg-gray-50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-primary-100 rounded-full flex items-center justify-center text-primary-700 font-bold text-sm shrink-0">
                    {f.houseName?.[0] || "H"}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{f.houseName}</p>
                    <p className="text-xs text-gray-500">{f.memberCount || 0} members</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={
                    f.status === "red" ? "badge-red" :
                    f.status === "amber" ? "badge-amber" :
                    "badge-green"
                  }>
                    {f.status === "red" ? "Critical" : f.status === "amber" ? "Attention" : "Healthy"}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-primary-600 transition-colors" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick stats footer */}
      <div className="grid grid-cols-2 gap-4">
        <div className="card p-4 flex items-center gap-4">
          <div className="p-2.5 bg-blue-50 rounded-xl">
            <TrendingUp className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Coverage</p>
            <p className="text-xl font-bold text-gray-900">
              {families.length > 0
                ? `${Math.round((thisMonth.length / Math.max(families.length, 1)) * 100)}%`
                : "0%"}
            </p>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-4">
          <div className="p-2.5 bg-primary-50 rounded-xl">
            <Calendar className="w-5 h-5 text-primary-600" />
          </div>
          <div>
            <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Needs Attention</p>
            <p className="text-xl font-bold text-gray-900">{needsAttention.length}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
