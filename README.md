# MedPulse Hospital Management System (HMS) 🏥

A complete, enterprise-grade Full Stack Web Application engineered with **FastAPI**, **MongoDB (Motor Async)**, **React 18**, and **Tailwind CSS**.

---

## 📌 Problem Statement
Modern healthcare facilities require a unified, highly scalable, and reliable management portal to streamline patient record keeping, specialist scheduling, appointment bookings, pharmacy inventory tracking, billing/invoicing, and clinical report management. MedPulse HMS addresses this by offering a responsive, multi-role clinical operating web platform equipped with real-time statistics analytics, PDF invoice exports, and robust security.

---

## ✨ Features & Functional Modules

### 1. 🔐 User Authentication & Security (RBAC)
- **Roles Supported**: Admin, Doctor, Patient, Pharmacist/Staff.
- **Authentication**: JWT Bearer Token auth with bcrypt password encryption.
- **Protected Routes**: Role-gated frontend routes and API dependency guards.
- **User Profile Dashboard**: Change credentials, contact information, and role view.

### 2. 📊 Interactive Executive Dashboard
- **Real-Time Analytics**: Live cards for Total Patients, Active Doctors, Scheduled Appointments, Hospital Revenue, and Low-Stock Medicine Alerts.
- **Data Visualizations**: Recharts Bar chart showing Doctors distribution by Medical Department.
- **Recent Activity Feed**: Quick lookup of latest appointment bookings and status.

### 3. 👥 Patient Records Management (CRUD)
- Complete CRUD operations for patient records (MRN, Age, Gender, Blood Group, Medical History, Allergies, Emergency Contacts).
- Instant multi-attribute search and filtering (by gender & admission status).
- Server-side pagination.

### 4. 🩺 Doctor Directory & Availability
- Directory listing of specialist physicians with qualification, experience, department, shift hours, and consultation fees.
- Department filter tabs (Cardiology, Neurology, Orthopedics, Pediatrics, General Medicine, Dermatology).

### 5. 📅 Appointment Scheduling
- Interactive booking wizard resolving patient MRN and attending doctor details.
- Status workflow: `Scheduled` ➔ `In-Progress` ➔ `Completed` / `Cancelled`.

### 6. 💊 Pharmacy Inventory Management
- Stock level monitoring with automatic status computation (`In Stock`, `Low Stock`, `Out of Stock`).
- Barcode / QR Code visual code tracking.
- Stock replenishment and medicine category filtering.

### 7. 🧾 Billing & Invoice System
- Line-item bill builder calculating subtotal, tax (6%), and grand total.
- **PDF Export**: Generates printable PDF invoices directly via API endpoint.
- Payment status tracking (`Paid`, `Pending`, `Partial`).

### 8. 📝 Medical Reports & Prescriptions
- Clinical diagnosis entry with symptoms, lab test requests, and detailed medicine prescriptions.

### 9. 🎨 Modern UI & UX Excellence
- **Dark / Light Mode**: Dynamic theme switcher with persistent preference.
- Glassmorphism panels, toast notifications, dialog modals, loading spinners & skeletons.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Backend Framework** | FastAPI (Python 3.12/3.14) |
| **Database** | MongoDB (Motor Async Client) |
| **Authentication** | JWT (PyJWT) & Passlib (Bcrypt) |
| **PDF Engine** | ReportLab |
| **Frontend Framework** | React 18 (Vite Scaffolding) |
| **Styling & Icons** | Tailwind CSS v4 & Lucide Icons |
| **Charts** | Recharts |
| **HTTP Client** | Axios |

---

## 📁 Repository Folder Structure

```
hospital-management-system/
├── backend/
│   ├── app/
│   │   ├── config/          # Environment & settings configuration
│   │   ├── database/        # Async MongoDB Motor connection & seed script
│   │   ├── models/          # Data document representations
│   │   ├── schemas/         # Pydantic validation DTOs
│   │   ├── routes/          # REST API endpoints (auth, patients, doctors, etc.)
│   │   ├── services/        # Business logic layer
│   │   └── utils/           # Security, auth dependencies & PDF generator
│   ├── .env
│   ├── requirements.txt
│   ├── run.py
│   └── main.py
├── frontend/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/      # Common UI, Navbar & Sidebar
│   │   ├── context/         # AuthContext & ThemeContext
│   │   ├── layouts/         # MainLayout & AuthLayout
│   │   ├── pages/           # View pages (Dashboard, Patients, Doctors, etc.)
│   │   └── services/        # Axios API client modules
│   ├── package.json
│   ├── vite.config.js
│   └── index.html
└── README.md
```

---

## ⚡ Quick Start & Installation Guide

### Prerequisites
- Python 3.10+
- Node.js v18+ & npm
- MongoDB running locally on `localhost:27017`

### 1. Backend Setup & Data Seeding
```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# Seed realistic sample data (Users, Doctors, Patients, Pharmacy items)
python -m app.database.seed_data

# Start FastAPI dev server
python run.py
```
- **Backend API**: `http://127.0.0.1:8000`
- **Swagger Interactive API Docs**: `http://127.0.0.1:8000/docs`

### 2. Frontend Setup & Run
```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start Vite dev server
npm run dev
```
- **Frontend Web App**: `http://localhost:5173`

---

## 🔑 Demo Login Presets

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@medpulse.org` | `admin123` |
| **Doctor** | `doctor@medpulse.org` | `doctor123` |
| **Pharmacist** | `pharmacist@medpulse.org` | `pharmacy123` |
| **Patient** | `patient@medpulse.org` | `patient123` |

---

## 🚀 Future Scope & Enhancements
1. **Telemedicine Video Calls**: WebRTC integration for remote doctor consultations.
2. **Email & SMS Reminders**: Twilio / SendGrid notifications for appointment reminders.
3. **Insurance API Integration**: Direct claim processing with insurance providers.
4. **HL7 / FHIR Standards Compliance**: Interoperability for electronic health data exchange.
