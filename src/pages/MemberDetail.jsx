import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getMembers, getVisits } from "../firebase/firestore";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine
} from "recharts";
import {
  ArrowLeft, Plus, Droplets, Activity, Weight, Pill,
  CalendarDays, TrendingUp, TrendingDown, Minus, Loader2, HeartPulse
} from "lucide-react";

function TrendIcon({ values }) {
  if (values.length < 2) return <Minus className="w-4 h-4 text-gray-400" />;
  const diff = values[values.length - 1] - values[values.length - 2];
  if (Math.abs(diff) < 2) return <Minus className="w-4 h-4 text-gray-400" />;
  return diff > 0
    ? <TrendingUp className="w-4 h-4 text-red-500" />
    : <TrendingDown className="w-4 h-4 text-primary-500" />;
}

function MetricChart({ data, dataKey, label, color, refLine }) {
  if (!data.length) return null;
  return (
    <div className="card p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold text-gray-700">{label}</p>
        <TrendIcon values={data.map(d => d[dataKey]).filter(Boolean)} />
      </div>
      <ResponsiveContainer width="100%" height={100}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="date" tick={{ fontSize: 10 }} />
          <YAxis tick={{ fontSize: 10 }} width={35} />
          <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, border: "1px solid #e2e8f0" }} />
          {refLine && <ReferenceLine y={refLine} stroke="#fbbf24" strokeDasharray="3 3" />}
          <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function MemberDetail() {
  const { familyId, memberId } = useParams();
  const { user } = useAuth();
  const [member, setMember] = useState(null);
  const [visits, setVisits] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    Promise.all([getMembers(familyId), getVisits(memberId)]).then(([mems, vis]) => {
      setMember(mems.find(m => m.id === memberId) || null);
      setVisits(vis);
      setLoading(false);
    });
  }, [familyId, memberId, user]);

  if (loading) return <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 animate-spin text-primary-500" /></div>;
  if (!member) return (
    <div className="text-center py-20">
      <p className="text-gray-500">Member not found.</p>
      <Link to={`/families/${familyId}`} className="btn-primary mt-4 inline-flex">Back to Family</Link>
    </div>
  );

  const chartData = [...visits].reverse().slice(-6).map(v => ({
    date: v.visitDate?.toDate?.()
      ? v.visitDate.toDate().toLocaleDateString("en-IN", { day: "2-digit", month: "short" })
      : "—",
    sugar: v.sugarLevel || null,
    systolic: v.bpSystolic || null,
    diastolic: v.bpDiastolic || null,
    cholesterol: v.cholesterol || null,
    weight: v.weight || null,
  }));

  const latest = visits[0];

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to={`/families/${familyId}`} className="p-2 rounded-xl hover:bg-gray-100 shrink-0">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-900">{member.name}</h1>
          <p className="text-sm text-gray-500">
            {member.age} yrs · {member.gender} · {member.relation || "—"}
            {member.isPregnant && " · 🤰 Pregnant"}
          </p>
        </div>
        <Link
          to={`/families/${familyId}/members/${memberId}/visit`}
          className="btn-primary flex items-center gap-2 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Log Visit</span>
        </Link>
      </div>

      {/* Latest vitals */}
      {latest && (
        <div className="card p-5">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Latest Vitals</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { icon: Droplets, label: "Sugar", value: latest.sugarLevel ? `${latest.sugarLevel} mg/dL` : "—", warn: latest.sugarLevel > 140 },
              { icon: HeartPulse, label: "BP", value: latest.bpSystolic ? `${latest.bpSystolic}/${latest.bpDiastolic}` : "—", warn: latest.bpSystolic > 140 },
              { icon: Activity, label: "Cholesterol", value: latest.cholesterol ? `${latest.cholesterol} mg/dL` : "—", warn: latest.cholesterol > 200 },
              { icon: Weight, label: "Weight", value: latest.weight ? `${latest.weight} kg` : "—" },
            ].map(({ icon: Icon, label, value, warn }) => (
              <div key={label} className={`p-3 rounded-xl ${warn ? "bg-red-50" : "bg-gray-50"}`}>
                <div className="flex items-center gap-1.5 mb-1.5">
                  <Icon className={`w-3.5 h-3.5 ${warn ? "text-red-500" : "text-gray-500"}`} />
                  <span className="text-xs text-gray-500">{label}</span>
                </div>
                <p className={`text-lg font-bold ${warn ? "text-red-600" : "text-gray-900"}`}>{value}</p>
              </div>
            ))}
          </div>
          {latest.medicines && (
            <div className="mt-4 flex items-start gap-2">
              <Pill className="w-4 h-4 text-primary-500 mt-0.5 shrink-0" />
              <p className="text-sm text-gray-700"><span className="font-medium">Medicines: </span>{latest.medicines}</p>
            </div>
          )}
          {latest.notes && (
            <p className="text-sm text-gray-600 mt-2 bg-gray-50 rounded-xl p-3">{latest.notes}</p>
          )}
        </div>
      )}

      {/* Charts */}
      {chartData.length > 1 && (
        <div className="space-y-3">
          <p className="text-sm font-semibold text-gray-700 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-600" /> Health Trends (last 6 visits)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <MetricChart data={chartData} dataKey="sugar" label="Blood Sugar (mg/dL)" color="#22c55e" refLine={140} />
            <MetricChart data={chartData} dataKey="systolic" label="BP Systolic (mmHg)" color="#3b82f6" refLine={140} />
            <MetricChart data={chartData} dataKey="cholesterol" label="Cholesterol (mg/dL)" color="#f97316" refLine={200} />
            <MetricChart data={chartData} dataKey="weight" label="Weight (kg)" color="#8b5cf6" />
          </div>
        </div>
      )}

      {/* Visit history */}
      <div className="card">
        <div className="flex items-center gap-2 p-5 border-b border-gray-100">
          <CalendarDays className="w-4 h-4 text-primary-600" />
          <h2 className="font-semibold text-gray-900">Visit History</h2>
          <span className="text-xs text-gray-400 ml-auto">{visits.length} visits</span>
        </div>

        {visits.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm text-gray-400">No visits recorded yet.</p>
            <Link to={`/families/${familyId}/members/${memberId}/visit`} className="btn-primary mt-3 inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Log first visit
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {visits.map((v, i) => (
              <div key={v.id} className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <p className="text-sm font-semibold text-gray-900">
                    {v.visitDate?.toDate?.()
                      ? v.visitDate.toDate().toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
                      : "Unknown date"}
                  </p>
                  {i === 0 && <span className="badge-green text-xs">Latest</span>}
                </div>
                <div className="flex flex-wrap gap-2 text-xs text-gray-600">
                  {v.sugarLevel && <span className="bg-gray-100 rounded-lg px-2 py-1">Sugar: {v.sugarLevel}</span>}
                  {v.bpSystolic && <span className="bg-gray-100 rounded-lg px-2 py-1">BP: {v.bpSystolic}/{v.bpDiastolic}</span>}
                  {v.cholesterol && <span className="bg-gray-100 rounded-lg px-2 py-1">Chol: {v.cholesterol}</span>}
                  {v.weight && <span className="bg-gray-100 rounded-lg px-2 py-1">Wt: {v.weight}kg</span>}
                </div>
                {v.symptoms?.length > 0 && (
                  <p className="text-xs text-amber-700 mt-1">Symptoms: {v.symptoms.join(", ")}</p>
                )}
                {v.notes && <p className="text-xs text-gray-500 mt-1 italic">{v.notes}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
