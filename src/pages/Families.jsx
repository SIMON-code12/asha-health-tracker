import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getFamilies, addFamily } from "../firebase/firestore";
import { Plus, Search, Users, MapPin, ChevronRight, X, Loader2 } from "lucide-react";

function AddFamilyModal({ onClose, onAdded }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ houseName: "", address: "", wardNo: "", memberCount: "" });
  const [loading, setLoading] = useState(false);
  const set = f => e => setForm(v => ({ ...v, [f]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await addFamily({ ...form, memberCount: parseInt(form.memberCount) || 0, workerId: user.uid, status: "green" });
      onAdded();
    } finally { setLoading(false); }
  };

  return (
    <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div className="card w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-900">Add New Family</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100"><X className="w-4 h-4" /></button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="label">House / Family Name</label>
            <input className="input" value={form.houseName} onChange={set("houseName")} placeholder="e.g. Krishnan Nair House" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Ward No.</label>
              <input className="input" value={form.wardNo} onChange={set("wardNo")} placeholder="7" />
            </div>
            <div>
              <label className="label">Members</label>
              <input className="input" type="number" value={form.memberCount} onChange={set("memberCount")} placeholder="4" min="1" />
            </div>
          </div>
          <div>
            <label className="label">Address</label>
            <input className="input" value={form.address} onChange={set("address")} placeholder="Street / Colony" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost flex-1">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : "Add Family"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Families() {
  const { user } = useAuth();
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState("all");

  const load = () => getFamilies(user.uid).then(f => { setFamilies(f); setLoading(false); });
  useEffect(() => { if (user) load(); }, [user]);

  const filtered = families.filter(f => {
    const matchSearch = f.houseName?.toLowerCase().includes(search.toLowerCase()) ||
      f.address?.toLowerCase().includes(search.toLowerCase());
    const matchFilter = filter === "all" || f.status === filter;
    return matchSearch && matchFilter;
  });

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {showAdd && <AddFamilyModal onClose={() => setShowAdd(false)} onAdded={() => { setShowAdd(false); load(); }} />}

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Families</h1>
          <p className="text-sm text-gray-500 mt-0.5">{families.length} registered families</p>
        </div>
        <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center gap-2">
          <Plus className="w-4 h-4" /> Add Family
        </button>
      </div>

      {/* Search + Filter */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            className="input pl-9"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search families..."
          />
        </div>
        <select
          className="input w-auto cursor-pointer"
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="all">All</option>
          <option value="green">Healthy</option>
          <option value="amber">Attention</option>
          <option value="red">Critical</option>
        </select>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-7 h-7 animate-spin text-primary-500" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="card p-12 text-center">
          <Users className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">
            {search ? "No families match your search." : "No families added yet."}
          </p>
          {!search && (
            <button onClick={() => setShowAdd(true)} className="btn-primary mt-4 inline-flex items-center gap-2">
              <Plus className="w-4 h-4" /> Add first family
            </button>
          )}
        </div>
      ) : (
        <div className="card divide-y divide-gray-50">
          {filtered.map(f => (
            <Link
              key={f.id}
              to={`/families/${f.id}`}
              className="flex items-center justify-between p-4 hover:bg-gray-50 transition-colors group first:rounded-t-2xl last:rounded-b-2xl"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center text-primary-700 font-bold shrink-0">
                  {f.houseName?.[0] || "H"}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{f.houseName}</p>
                  <div className="flex items-center gap-3 mt-0.5">
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Users className="w-3 h-3" /> {f.memberCount || 0} members
                    </span>
                    {f.address && (
                      <span className="text-xs text-gray-400 flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {f.address}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className={
                  f.status === "red" ? "badge-red" :
                  f.status === "amber" ? "badge-amber" : "badge-green"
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
  );
}
