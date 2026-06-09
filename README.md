# 🏥 ASHA Health Tracker

A full-stack web app for ASHA workers to digitise family health records across Kerala villages.

**Live demo-ready. Firebase backend. React + Vite + Tailwind frontend.**

---

## 🚀 Quick Setup (5 minutes)

### 1. Clone & install

```bash
git clone https://github.com/YOUR_USERNAME/asha-health-tracker.git
cd asha-health-tracker
npm install
```

### 2. Create a Firebase project

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → name it `asha-health-tracker`
3. Enable **Authentication** → Sign-in method → **Email/Password** → Enable
4. Enable **Firestore Database** → Start in **test mode** (for dev), then apply rules
5. Go to **Project Settings** → Your Apps → **Add app** (Web) → copy config

### 3. Add your Firebase config

Open `src/firebase/config.js` and replace the placeholder values:

```js
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};
```

### 4. Apply Firestore security rules

In Firebase Console → Firestore → Rules, paste the contents of `firestore.rules`.

### 5. Run locally

```bash
npm run dev
```

---

## 📦 Deploy to Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
npm run build
firebase deploy
```

---

## 🗂️ Project Structure

```
src/
  firebase/
    config.js          ← Firebase credentials
    firestore.js       ← All DB ops
  contexts/
    AuthContext.jsx    ← Auth state
  components/
    Layout.jsx         ← Sidebar nav
  pages/
    Login.jsx          ← Sign-in
    Register.jsx       ← ASHA registration
    Dashboard.jsx      ← Stats & alerts
    Families.jsx       ← Family list
    FamilyDetail.jsx   ← Family + members
    MemberDetail.jsx   ← Health charts
    AddVisit.jsx       ← Visit form
    Reports.jsx        ← Village analytics
```

---

## ✨ Features

- ASHA Worker auth (email/password)
- Family & member management
- Visit logging: sugar, BP, cholesterol, weight, symptoms, vaccines
- Trend charts (last 6 visits)
- Auto green/amber/red health status
- 90-day overdue alerts
- Village-level analytics & reports
- Mobile-first responsive UI

---

## 🏆 Pitch

> *"Every ASHA worker in Kerala carries a paper register. We digitised it — so no family's health history is ever lost, and the government can see disease trends across entire villages in real time."*

MIT License
