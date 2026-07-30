# Indian Localisation - Task List

## ✅ Step 1: Update Seed Data (backend/app/database/seed_data.py)
- [✅] Change hospital name references (MedPulse → Aarogya Hospital)
- [✅] Change all user names to Indian names
- [✅] Change all phone numbers to Indian (+91) format
- [✅] Change all doctor names to Indian names
- [✅] Change all patient names to Indian names
- [✅] Change all addresses to Indian addresses
- [✅] Change all currency amounts to INR (₹)
- [✅] Update email domains to @aarogyahospital.org
- [✅] Update emergency contacts
- [✅] Update Indian pharmaceutical manufacturers (Cipla, Sun Pharma, Dr. Reddy's, Lupin)

## ✅ Step 2: Update PDF Generator (backend/app/utils/pdf_generator.py)
- [✅] Update hospital name to "Aarogya Hospital"
- [✅] Update hospital address to Indian address
- [✅] Update hospital phone to Indian number
- [✅] Change all $ to ₹
- [✅] Update footer email to @aarogyahospital.org

## ✅ Step 3: Update Frontend Pages
- [✅] **Dashboard.jsx**: Update "MedPulse Hospital" text, $ → ₹ in revenue
- [✅] **Billing.jsx**: All $ → ₹, payment methods
- [✅] **Pharmacy.jsx**: All $ → ₹, label "Unit Price ($)" → "Unit Price (₹)"
- [✅] **Doctors.jsx**: All $ → ₹, label "Fee ($)" → "Fee (₹)"
- [✅] **Patients.jsx**: Phone placeholders +1 → +91, name placeholder to Indian name

