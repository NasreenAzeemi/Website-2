// patients.js – Complete Patient Data Management & CRUD Engine
// -----------------------------------------------------------------
// Scoped to the authenticated doctor's session.
// Uses localStorage under key "careSyncPatients" for demo persistence.

const STORAGE_KEY = "careSyncPatients";
const SESSION_KEY = "careSyncSession";
const LOGIN_PAGE = "auth.html#login";
const DEFAULT_DOCTOR_ID = "DOC-001"; // owner of the seed data / legacy records

// ---------------------------------------------------------------
// Authentication Guard
// ---------------------------------------------------------------
// Returns the logged-in doctor (from the session written by auth.js) or null.
window.getCurrentDoctor = function() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw).user;
    return user && user.id ? user : null;
  } catch (e) {
    return null;
  }
};

window.signOutDoctor = function() {
  localStorage.removeItem(SESSION_KEY);
};

// Runs as soon as this script loads: logged-out visitors are sent to the login page
// and the page is hidden so no patient data is ever shown.
(function authGuard() {
  if (!window.getCurrentDoctor()) {
    document.documentElement.style.display = "none";
    window.location.replace(LOGIN_PAGE);
  }
})();

// Seed data if storage is empty
const INITIAL_DEMO_PATIENTS = [
  {
    id: "P001",
    doctorId: DEFAULT_DOCTOR_ID,
    firstName: "John",
    lastName: "Doe",
    gender: "Male",
    dob: "1985-04-12",
    heightCm: 180,
    weightKg: 82,
    bloodGroup: "A+",
    allergies: ["Penicillin"],
    medications: ["Lisinopril 10mg daily"],
    medicalHistory: "Essential hypertension diagnosed in 2018. Well-controlled with ACE inhibitors.",
    immunizations: ["2023-10-15"],
    labResults: "CBC: Normal. Fasting glucose: 95 mg/dL. Lipid panel: LDL 110, HDL 52.",
    radiologyImages: [],
    vitals: "BP: 128/82 mmHg, HR: 72 bpm, SpO2: 98%, Temp: 36.8 C",
    billing: { amount: 150, status: "Paid" },
    avatar: "images/default-avatar.svg"
  },
  {
    id: "P002",
    doctorId: DEFAULT_DOCTOR_ID,
    firstName: "Emily",
    lastName: "Smith",
    gender: "Female",
    dob: "1992-11-23",
    heightCm: 165,
    weightKg: 58,
    bloodGroup: "O-",
    allergies: ["Peanuts", "Latex"],
    medications: ["Albuterol inhaler PRN"],
    medicalHistory: "Mild persistent asthma. Seasonal allergic rhinitis.",
    immunizations: ["2023-09-01"],
    labResults: "Spirometry: FEV1/FVC 82%. Eosinophils mildly elevated.",
    radiologyImages: [],
    vitals: "BP: 116/74 mmHg, HR: 68 bpm, SpO2: 99%, Temp: 36.6 C",
    billing: { amount: 85, status: "Pending" },
    avatar: "images/default-avatar.svg"
  },
  {
    id: "P003",
    doctorId: DEFAULT_DOCTOR_ID,
    firstName: "Robert",
    lastName: "Chen",
    gender: "Male",
    dob: "1978-08-05",
    heightCm: 175,
    weightKg: 76,
    bloodGroup: "B+",
    allergies: [],
    medications: ["Metformin 500mg BID"],
    medicalHistory: "Type 2 Diabetes Mellitus managed with lifestyle and oral hypoglycemics.",
    immunizations: ["2023-11-10"],
    labResults: "HbA1c: 6.8%. Serum creatinine: 0.9 mg/dL. eGFR > 90.",
    radiologyImages: [],
    vitals: "BP: 130/84 mmHg, HR: 75 bpm, SpO2: 97%, Temp: 37.0 C",
    billing: { amount: 210, status: "Paid" },
    avatar: "images/default-avatar.svg"
  },
  {
    id: "P004",
    doctorId: DEFAULT_DOCTOR_ID,
    firstName: "Sarah",
    lastName: "Jenkins",
    gender: "Female",
    dob: "2000-03-18",
    heightCm: 170,
    weightKg: 64,
    bloodGroup: "AB+",
    allergies: ["Penicillin"],
    medications: [],
    medicalHistory: "Annual routine health maintenance. No chronic medical conditions.",
    immunizations: ["2024-01-20"],
    labResults: "Comprehensive metabolic panel: All values within normal limits.",
    radiologyImages: [],
    vitals: "BP: 112/70 mmHg, HR: 64 bpm, SpO2: 100%, Temp: 36.7 C",
    billing: { amount: 60, status: "Paid" },
    avatar: "images/default-avatar.svg"
  }
];

// Loads EVERY stored record (all doctors). Internal use only – never expose directly.
function _loadAllPatients() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        // Records saved before doctor-scoping existed belong to the default doctor
        let migrated = false;
        parsed.forEach(p => {
          if (!p.doctorId) { p.doctorId = DEFAULT_DOCTOR_ID; migrated = true; }
        });
        if (migrated) localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
        return parsed;
      }
    } catch (e) {
      console.warn("Storage corrupted, re-initializing demo data:", e);
    }
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DEMO_PATIENTS));
  return JSON.parse(JSON.stringify(INITIAL_DEMO_PATIENTS));
}

function _savePatients(patients) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(patients));
}

// Only the records that belong to the logged-in doctor
function _loadPatients() {
  const doctor = window.getCurrentDoctor();
  if (!doctor) return [];
  return _loadAllPatients().filter(p => p.doctorId === doctor.id);
}

// Global CRUD API (every function is limited to the logged-in doctor's patients)
window.getAllPatients = function() {
  return _loadPatients();
};

window.getPatientById = function(id) {
  return _loadPatients().find(p => p.id === id) || null;
};

window.createPatient = function(patientData) {
  const doctor = window.getCurrentDoctor();
  if (!doctor) return null;
  const patients = _loadAllPatients();
  let maxNum = 0;
  patients.forEach(p => {
    const num = parseInt(p.id.replace(/\D/g, ''), 10);
    if (!isNaN(num) && num > maxNum) maxNum = num;
  });
  const newId = "P" + String(maxNum + 1).padStart(3, "0");
  const newPatient = {
    ...patientData,
    id: newId,
    doctorId: doctor.id,
    createdAt: new Date().toISOString()
  };
  patients.push(newPatient);
  _savePatients(patients);
  return newPatient;
};

window.updatePatient = function(id, updatedData) {
  const doctor = window.getCurrentDoctor();
  if (!doctor) return false;
  const patients = _loadAllPatients();
  const index = patients.findIndex(p => p.id === id && p.doctorId === doctor.id);
  if (index === -1) return false;
  patients[index] = {
    ...patients[index],
    ...updatedData,
    id: id,
    doctorId: patients[index].doctorId,
    updatedAt: new Date().toISOString()
  };
  _savePatients(patients);
  return true;
};

window.deletePatient = function(id) {
  const doctor = window.getCurrentDoctor();
  if (!doctor) return false;
  const patients = _loadAllPatients();
  const remaining = patients.filter(p => !(p.id === id && p.doctorId === doctor.id));
  if (remaining.length === patients.length) return false;
  _savePatients(remaining);
  return true;
};

window.searchPatients = function(query) {
  const q = (query || "").trim().toLowerCase();
  const patients = _loadPatients();
  if (!q) return patients;
  return patients.filter(p => {
    const fullName = `${p.firstName || ''} ${p.lastName || ''}`.toLowerCase();
    const id = (p.id || '').toLowerCase();
    return fullName.includes(q) || id.includes(q);
  });
};

window.calculateAge = function(dob) {
  if (!dob) return "";
  const birth = new Date(dob);
  const now = new Date();
  if (isNaN(birth.getTime())) return "";
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return age >= 0 ? age : 0;
};

window.calculateBMI = function(weightKg, heightCm) {
  const w = parseFloat(weightKg);
  const h = parseFloat(heightCm) / 100;
  if (!w || !h || h <= 0) return "";
  return (w / (h * h)).toFixed(1);
};

// ---------------------------------------------------------------
// Shared page behaviour: doctor details in the header + Sign Out
// ---------------------------------------------------------------
document.addEventListener('DOMContentLoaded', () => {
  const doctor = window.getCurrentDoctor();
  if (doctor) {
    const shortName = (doctor.fullName || doctor.username || '').replace(/,.*$/, '');
    document.querySelectorAll('[data-doctor-name]').forEach(el => { el.textContent = shortName; });
    document.querySelectorAll('[data-doctor-greeting]').forEach(el => { el.textContent = doctor.fullName || shortName; });
    document.querySelectorAll('[data-doctor-meta]').forEach(el => {
      el.textContent = [doctor.specialty, 'ID: ' + doctor.id].filter(Boolean).join(' \u2022 ');
    });
  }
  document.querySelectorAll('[data-signout]').forEach(el => {
    el.addEventListener('click', () => window.signOutDoctor());
  });
});
