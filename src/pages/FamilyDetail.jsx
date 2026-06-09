import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getFamilies, getMembers, addMember, updateFamily, deleteFamily } from "../firebase/firestore";
import {
  ArrowLeft, Plus, User2, ChevronRight, X, Loader2,
  Baby, UserCheck, Heart, Trash2, Edit2
} from "lucide-react";

function AddMemberModal({ familyId, onClose, onAdded }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: "", age: "", gender: "female", relation: "",
    isPregnant: false, isElderly: false
  });
  const [loading, setLoading] = useState(false);
  const set = f => e => setForm(v => ({ ...v, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await addMember({
        ...form, age: parseInt(form.age) || 0,
        familyId, workerId: user.uid, isElderly: parseInt(form.age) >= 60
      });
      onAdded();
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900">Add Family Member</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="label">Full Name</label>
              <input className="input" value={form.name} onChange={set("name")} placeholder="Member name" required />
            </div>
            <div>
              <label className="label">Age</label>
              <input className="input" type="number" value={form.age} onChange={set("age")} placeholder="35" min="0" max="120" />
            </div>
            <div>
              <label className="label">Gender</label>
              <select className="input cursor-pointer" value={form.gender} onChange={set("gender")}>
                <option value="female">Female</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="label">Relation to head</label>
              <input className="input" value={form.relation} onChange={set("relation")} placeholder="Wife, Son, Mother..." />
            </div>
          </div>
          <div className="flex gap-4">
            {form.gender === "female" && (
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={form.isPregnant} onChange={e => setForm(v => ({ ...v, isPregnant: e.target.checked }))} className="rounded" />
                <span className="text-sm text-gray-700">Pregnant</span>
              </label>
            )}
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Member"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function FamilyDetail() {
  const { familyId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [family, setFamily] = useState(null);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  const load = async () => {
    const [fams, mems] = await Promise.all([
      getFamilies(user.uid),
      getMembers(familyId)
    ]);
    setFamily(fams.find(f => f.id === familyId) || null);
    setMembers(mems);
    setLoading(false);
  };

  useEffect(() => { if (user) load(); }, [familyId, user]);

  const handleDelete = async () => {
    if (!confirm("Delete this family? This cannot be undone.")) return;
    await deleteFamily(familyId);
    navigate("/families");
  };

  if (loading) return (
    <div className="flex justify-center py-20"><Loader2 className="w-7 h-7 animate-spin text-primary-500" /></div>
  );

  if (!family) return (
    <div className="text-center py-20">
      <p className="text-gray-500">Family not found.</p>
      <Link to="/families" className="btn-primary mt-4 inline-flex">Back to Families</Link>
    </div>
  );

  const genderIcon = (g) => g === "male" ? "👨" : g === "female" ? "👩" : "🧑";
  const ageLabel = (age) => age >= 60 ? "🧓 Senior" : age < 18 ? "👧 Child" : "";

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {showAdd && (
        <AddMemberModal
          familyId={familyId}
          onClose={() => setShowAdd(false)}
          onAdded={() => { setShowAdd(false); load(); }}
        />
      )}

      {/* Header */}
      <div className="flex items-start gap-3">
        <Link to="/families" className="p-2 rounded-xl hover:bg-gray-100 mt-0.5 shrink-0">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-xl font-bold text-gray-900 truncate">{family.houseName}</h1>
          <p className="text-sm text-gray-500">{family.address || "No address"} · Ward {family.wardNo || "—"}</p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={
            family.status === "red" ? "badge-red" :
            family.status === "amber" ? "badge-amber" : "badge-green"
          }>
            {family.status === "red" ? "Critical" : family.status === "amber" ? "Attention" : "Healthy"}
          </span>
          <button onClick={handleDelete} className="p-2 rounded-xl text-red-400 hover:bg-red-50 hover:text-red-600 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Family summary card */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Members", value: members.length },
          { label: "Children", value: members.filter(m => m.age < 18).length },
          { label: "Seniors (60+)", value: members.filter(m => m.age >= 60).length },
        ].map(s => (
          <div key={s.label} className="card p-4 text-center">
            <p className="text-2xl font-bold text-gray-900">{s.value}</p>
            <p className="text-xs text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Members */}
      <div className="card">
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-900">Family Members</h2>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-1.5 text-xs py-2 px-3">
            <Plus className="w-3.5 h-3.5" /> Add Member
          </button>
        </div>

        {members.length === 0 ? (
          <div className="p-10 text-center">
            <User2 className="w-8 h-8 text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400">No members yet. Add the first member.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {members.map(m => (
              <Link
                key={m.id}
                to={`/families/${familyId}/members/${m.id}`}
                className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center text-xl">
                    {genderIcon(m.gender)}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-gray-900 text-sm">{m.name}</p>
                      {m.isPregnant && <span className="badge-amber text-xs">Pregnant</span>}
                      {m.age >= 60 && <span className="text-xs text-blue-500 font-medium">Senior</span>}
                    </div>
                    <p className="text-xs text-gray-500">
                      {m.age} yrs · {m.relation || m.gender}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-primary-600 transition-colors" />
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
