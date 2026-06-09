import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getMembers, addVisit, updateFamily } from "../firebase/firestore";
import { ArrowLeft, Save, Loader2, CheckSquare, Square } from "lucide-react";

const SYMPTOMS = ["Fever", "Cough", "Fatigue", "Headache", "Body pain", "Breathlessness", "Vomiting", "Diarrhoea", "Chest pain", "Swelling"];
const VACCINES = ["BCG", "DPT", "Polio", "MMR", "Hepatitis B", "Typhoid", "COVID-19 (Dose 1)", "COVID-19 (Dose 2)"];

export default function AddVisit() {
  const { familyId, memberId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    sugarLevel: "", bpSystolic: "", bpDiastolic: "", cholesterol: "",
    weight: "", medicines: "", notes: "", symptoms: [], vaccines: [],
    isPregnant: false, pregnancyWeeks: ""
  });

  useEffect(() => {
    if (user) getMembers(familyId).then(m => setMember(m.find(x => x.id === memberId)));
  }, [familyId, memberId, user]);

  const set = f => e => setForm(v => ({ ...v, [f]: e.target.value }));

  const toggleSymptom = s => setForm(v => ({
    ...v,
    symptoms: v.symptoms.includes(s) ? v.symptoms.filter(x => x !== s) : [...v.symptoms, s]
  }));

  const toggleVaccine = s => setForm(v => ({
    ...v,
    vaccines: v.vaccines.includes(s) ? v.vaccines.filter(x => x !== s) : [...v.vaccines, s]
  }));

  // Auto-determine family status based on readings
  const getStatus = () => {
    const sugar = parseFloat(form.sugarLevel);
    const bp = parseFloat(form.bpSystolic);
    const chol = parseFloat(form.cholesterol);
    if ((sugar && sugar > 200) || (bp && bp > 160) || (chol && chol > 240)) return "red";
    if ((sugar && sugar > 140) || (bp && bp > 140) || (chol && chol > 200)) return "amber";
    return "green";
  };

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await addVisit({
        memberId, familyId, workerId: user.uid,
        sugarLevel: parseFloat(form.sugarLevel) || null,
        bpSystolic: parseFloat(form.bpSystolic) || null,
        bpDiastolic: parseFloat(form.bpDiastolic) || null,
        cholesterol: parseFloat(form.cholesterol) || null,
        weight: parseFloat(form.weight) || null,
        medicines: form.medicines,
        notes: form.notes,
        symptoms: form.symptoms,
        vaccines: form.vaccines,
        isPregnant: form.isPregnant,
        pregnancyWeeks: parseInt(form.pregnancyWeeks) || null,
      });
      // update family lastVisit & status
      await updateFamily(familyId, { lastVisit: new Date(), status: getStatus() });
      navigate(`/families/${familyId}/members/${memberId}`);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-lg mx-auto space-y-5">
      <div className="flex items-center gap-3">
        <Link to={`/families/${familyId}/members/${memberId}`} className="p-2 rounded-xl hover:bg-gray-100">
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-gray-900">Log Visit</h1>
          <p className="text-sm text-gray-500">{member?.name || "—"} · {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long" })}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Vitals */}
        <div className="card p-5">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Vital Signs</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Blood Sugar (mg/dL)</label>
              <input className="input" type="number" value={form.sugarLevel} onChange={set("sugarLevel")} placeholder="120" min="0" max="600" />
            </div>
            <div>
              <label className="label">Weight (kg)</label>
              <input className="input" type="number" value={form.weight} onChange={set("weight")} placeholder="60" min="0" max="300" />
            </div>
            <div>
              <label className="label">BP Systolic (mmHg)</label>
              <input className="input" type="number" value={form.bpSystolic} onChange={set("bpSystolic")} placeholder="120" min="0" max="300" />
            </div>
            <div>
              <label className="label">BP Diastolic (mmHg)</label>
              <input className="input" type="number" value={form.bpDiastolic} onChange={set("bpDiastolic")} placeholder="80" min="0" max="200" />
            </div>
            <div className="col-span-2">
              <label className="label">Cholesterol (mg/dL)</label>
              <input className="input" type="number" value={form.cholesterol} onChange={set("cholesterol")} placeholder="180" min="0" max="600" />
            </div>
          </div>
        </div>

        {/* Symptoms */}
        <div className="card p-5">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Symptoms Today</p>
          <div className="grid grid-cols-2 gap-2">
            {SYMPTOMS.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => toggleSymptom(s)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-left transition-all ${
                  form.symptoms.includes(s)
                    ? "bg-amber-100 text-amber-800 border border-amber-300"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-transparent"
                }`}
              >
                {form.symptoms.includes(s)
                  ? <CheckSquare className="w-3.5 h-3.5 shrink-0" />
                  : <Square className="w-3.5 h-3.5 shrink-0" />}
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Medicines & notes */}
        <div className="card p-5 space-y-4">
          <div>
            <label className="label">Current Medicines</label>
            <input className="input" value={form.medicines} onChange={set("medicines")} placeholder="Metformin 500mg, Amlodipine 5mg..." />
          </div>
          <div>
            <label className="label">Visit Notes</label>
            <textarea className="input resize-none" rows="3" value={form.notes} onChange={set("notes")} placeholder="Any observations, referrals, or notes..." />
          </div>
        </div>

        {/* Vaccines */}
        <div className="card p-5">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-4">Vaccination Status (mark completed)</p>
          <div className="grid grid-cols-2 gap-2">
            {VACCINES.map(v => (
              <button
                key={v}
                type="button"
                onClick={() => toggleVaccine(v)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-left transition-all ${
                  form.vaccines.includes(v)
                    ? "bg-primary-100 text-primary-800 border border-primary-300"
                    : "bg-gray-50 text-gray-600 hover:bg-gray-100 border border-transparent"
                }`}
              >
                {form.vaccines.includes(v)
                  ? <CheckSquare className="w-3.5 h-3.5 shrink-0 text-primary-600" />
                  : <Square className="w-3.5 h-3.5 shrink-0" />}
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Pregnancy */}
        {member?.gender === "female" && (
          <div className="card p-5">
            <label className="flex items-center gap-3 cursor-pointer mb-3">
              <input
                type="checkbox"
                checked={form.isPregnant}
                onChange={e => setForm(v => ({ ...v, isPregnant: e.target.checked }))}
                className="rounded w-4 h-4"
              />
              <span className="font-medium text-gray-900 text-sm">Currently pregnant</span>
            </label>
            {form.isPregnant && (
              <div>
                <label className="label">Weeks of pregnancy</label>
                <input className="input" type="number" value={form.pregnancyWeeks} onChange={set("pregnancyWeeks")} placeholder="24" min="1" max="42" />
              </div>
            )}
          </div>
        )}

        <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3">
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Save className="w-4 h-4" /> Save Visit Record</>}
        </button>
      </form>
    </div>
  );
}
