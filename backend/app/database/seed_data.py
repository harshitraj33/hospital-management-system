import asyncio
from datetime import datetime, timezone
from motor.motor_asyncio import AsyncIOMotorClient
from app.config.settings import settings
from app.utils.security import get_password_hash

async def seed_database():
    print(f"Connecting to MongoDB at {settings.MONGODB_URL}...")
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db = client[settings.DATABASE_NAME]

    print("Seeding Users...")
    users = [
        {
            "full_name": "Dr. Priya Sharma",
            "email": "admin@aarogyahospital.org",
            "hashed_password": get_password_hash("admin123"),
            "role": "admin",
            "phone": "+91 98765-43210",
            "department": "Administration",
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "full_name": "Dr. Arvind Patel",
            "email": "doctor@aarogyahospital.org",
            "hashed_password": get_password_hash("doctor123"),
            "role": "doctor",
            "phone": "+91 98765-43211",
            "department": "Cardiology",
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "full_name": "Ananya Gupta",
            "email": "pharmacist@aarogyahospital.org",
            "hashed_password": get_password_hash("pharmacy123"),
            "role": "pharmacist",
            "phone": "+91 98765-43212",
            "department": "Pharmacy",
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "full_name": "Rajesh Kumar",
            "email": "patient@aarogyahospital.org",
            "hashed_password": get_password_hash("patient123"),
            "role": "patient",
            "phone": "+91 98765-43213",
            "department": "Outpatient",
            "is_active": True,
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]

    for user in users:
        existing = await db.users.find_one({"email": user["email"]})
        if not existing:
            await db.users.insert_one(user)

    print("Seeding Doctors...")
    doctors = [
        {
            "doctor_id": "DOC-101",
            "full_name": "Dr. Arvind Patel",
            "email": "doctor@aarogyahospital.org",
            "phone": "+91 98765-43211",
            "department": "Cardiology",
            "specialization": "Interventional Cardiology",
            "qualification": "MD, FACC",
            "experience_years": 14,
            "consultation_fee": 1500.0,
            "available_days": ["Monday", "Wednesday", "Friday"],
            "shift_hours": "08:00 AM - 04:00 PM",
            "status": "Active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "doctor_id": "DOC-102",
            "full_name": "Dr. Meera Nair",
            "email": "meera.nair@aarogyahospital.org",
            "phone": "+91 98765-43214",
            "department": "Neurology",
            "specialization": "Neurovascular & Stroke",
            "qualification": "MD, PhD",
            "experience_years": 10,
            "consultation_fee": 2000.0,
            "available_days": ["Tuesday", "Thursday", "Saturday"],
            "shift_hours": "09:00 AM - 05:00 PM",
            "status": "Active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "doctor_id": "DOC-103",
            "full_name": "Dr. Sanjay Verma",
            "email": "sanjay.verma@aarogyahospital.org",
            "phone": "+91 98765-43215",
            "department": "Orthopedics",
            "specialization": "Joint Replacement",
            "qualification": "MS, FRCS",
            "experience_years": 18,
            "consultation_fee": 1800.0,
            "available_days": ["Monday", "Tuesday", "Thursday"],
            "shift_hours": "10:00 AM - 06:00 PM",
            "status": "Active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "doctor_id": "DOC-104",
            "full_name": "Dr. Kavita Deshmukh",
            "email": "kavita.deshmukh@aarogyahospital.org",
            "phone": "+91 98765-43216",
            "department": "Pediatrics",
            "specialization": "Pediatric Critical Care",
            "qualification": "MD, DCH",
            "experience_years": 8,
            "consultation_fee": 1200.0,
            "available_days": ["Monday", "Wednesday", "Saturday"],
            "shift_hours": "09:00 AM - 04:00 PM",
            "status": "Active",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]

    doctor_ids = {}
    for doc in doctors:
        existing = await db.doctors.find_one({"doctor_id": doc["doctor_id"]})
        if not existing:
            res = await db.doctors.insert_one(doc)
            doctor_ids[doc["doctor_id"]] = str(res.inserted_id)
        else:
            doctor_ids[doc["doctor_id"]] = str(existing["_id"])

    print("Seeding Patients...")
    patients = [
        {
            "mrn": "MRN-1001",
            "full_name": "Rajesh Kumar",
            "email": "patient@aarogyahospital.org",
            "phone": "+91 98765-43213",
            "age": 42,
            "gender": "Male",
            "blood_group": "A+",
            "address": "12 MG Road, Andheri East, Mumbai - 400069",
            "emergency_contact": "Sita Kumari (+91 98765-43220)",
            "medical_history": ["Hypertension", "Mild Asthma"],
            "allergies": ["Penicillin"],
            "status": "Active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "mrn": "MRN-1002",
            "full_name": "Pooja Sharma",
            "email": "pooja.sharma@example.com",
            "phone": "+91 98765-43217",
            "age": 29,
            "gender": "Female",
            "blood_group": "O+",
            "address": "45 Indira Nagar, Lucknow - 226016",
            "emergency_contact": "Amit Sharma (+91 98765-43218)",
            "medical_history": ["Migraine"],
            "allergies": ["Sulfa Drugs"],
            "status": "Active",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "mrn": "MRN-1003",
            "full_name": "Vikram Singh",
            "email": "vikram.singh@example.com",
            "phone": "+91 98765-43219",
            "age": 61,
            "gender": "Male",
            "blood_group": "B-",
            "address": "78 Sector 14, Rohini, Delhi - 110085",
            "emergency_contact": "Lakshmi Singh (+91 98765-43221)",
            "medical_history": ["Type 2 Diabetes", "High Cholesterol"],
            "allergies": ["Aspirin"],
            "status": "Admitted",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "mrn": "MRN-1004",
            "full_name": "Deepa Iyer",
            "email": "deepa.iyer@example.com",
            "phone": "+91 98765-43222",
            "age": 35,
            "gender": "Female",
            "blood_group": "AB+",
            "address": "23 BTM Layout, Bangalore - 560029",
            "emergency_contact": "Suresh Iyer (+91 98765-43223)",
            "medical_history": ["Seasonal Rhinitis"],
            "allergies": [],
            "status": "Discharged",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]

    patient_ids = {}
    for p in patients:
        existing = await db.patients.find_one({"mrn": p["mrn"]})
        if not existing:
            res = await db.patients.insert_one(p)
            patient_ids[p["mrn"]] = str(res.inserted_id)
        else:
            patient_ids[p["mrn"]] = str(existing["_id"])

    print("Seeding Appointments...")
    appointments = [
        {
            "appointment_code": "APT-8001",
            "patient_id": patient_ids.get("MRN-1001", ""),
            "patient_name": "Rajesh Kumar",
            "doctor_id": doctor_ids.get("DOC-101", ""),
            "doctor_name": "Dr. Arvind Patel",
            "department": "Cardiology",
            "appointment_date": "2026-07-30",
            "appointment_time": "10:00 AM",
            "reason": "Routine cardiac checkup & ECG review",
            "status": "Scheduled",
            "type": "Consultation",
            "notes": "Patient reported minor chest tightness during exercise last week.",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "appointment_code": "APT-8002",
            "patient_id": patient_ids.get("MRN-1002", ""),
            "patient_name": "Pooja Sharma",
            "doctor_id": doctor_ids.get("DOC-102", ""),
            "doctor_name": "Dr. Meera Nair",
            "department": "Neurology",
            "appointment_date": "2026-07-30",
            "appointment_time": "11:30 AM",
            "reason": "Chronic migraine consultation",
            "status": "Scheduled",
            "type": "Follow-up",
            "notes": "Review response to topiramate 50mg.",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "appointment_code": "APT-8003",
            "patient_id": patient_ids.get("MRN-1003", ""),
            "patient_name": "Vikram Singh",
            "doctor_id": doctor_ids.get("DOC-103", ""),
            "doctor_name": "Dr. Sanjay Verma",
            "department": "Orthopedics",
            "appointment_date": "2026-07-28",
            "appointment_time": "02:00 PM",
            "reason": "Knee arthritis evaluation",
            "status": "Completed",
            "type": "Consultation",
            "notes": "Recommended physical therapy 3x/week and MRI scan.",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]

    for apt in appointments:
        existing = await db.appointments.find_one({"appointment_code": apt["appointment_code"]})
        if not existing:
            await db.appointments.insert_one(apt)

    print("Seeding Pharmacy Inventory...")
    medicines = [
        {
            "item_code": "MED-101",
            "name": "Amoxicillin 500mg",
            "category": "Antibiotic",
            "manufacturer": "Cipla Ltd",
            "stock_quantity": 350,
            "unit_price": 85.50,
            "expiry_date": "2027-12-31",
            "batch_number": "BATCH-AMX-99",
            "dosage": "500mg",
            "status": "In Stock",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "item_code": "MED-102",
            "name": "Lipitor (Atorvastatin) 20mg",
            "category": "Cardiac",
            "manufacturer": "Sun Pharma",
            "stock_quantity": 18,
            "unit_price": 210.00,
            "expiry_date": "2026-11-15",
            "batch_number": "BATCH-LIP-44",
            "dosage": "20mg",
            "status": "Low Stock",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "item_code": "MED-103",
            "name": "Ibuprofen 400mg",
            "category": "Painkiller",
            "manufacturer": "Dr. Reddy's Labs",
            "stock_quantity": 500,
            "unit_price": 45.00,
            "expiry_date": "2028-05-20",
            "batch_number": "BATCH-IBU-12",
            "dosage": "400mg",
            "status": "In Stock",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "item_code": "MED-104",
            "name": "Metformin Hydrochloride 850mg",
            "category": "Antidiabetic",
            "manufacturer": "Lupin Ltd",
            "stock_quantity": 5,
            "unit_price": 95.00,
            "expiry_date": "2027-08-10",
            "batch_number": "BATCH-MET-88",
            "dosage": "850mg",
            "status": "Low Stock",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]

    for med in medicines:
        existing = await db.pharmacy.find_one({"item_code": med["item_code"]})
        if not existing:
            await db.pharmacy.insert_one(med)

    print("Seeding Billing Invoices...")
    bills = [
        {
            "invoice_number": "INV-2026-001",
            "patient_id": patient_ids.get("MRN-1001", ""),
            "patient_name": "Rajesh Kumar",
            "patient_mrn": "MRN-1001",
            "doctor_id": doctor_ids.get("DOC-101", ""),
            "doctor_name": "Dr. Arvind Patel",
            "items": [
                {"name": "Cardiology Consultation Fee", "quantity": 1, "unit_price": 1500.0, "total": 1500.0},
                {"name": "ECG Diagnostic Test", "quantity": 1, "unit_price": 850.0, "total": 850.0},
                {"name": "Amoxicillin 500mg Strip", "quantity": 2, "unit_price": 85.5, "total": 171.0}
            ],
            "total_amount": 2521.0,
            "tax": 151.26,
            "grand_total": 2672.26,
            "status": "Paid",
            "payment_method": "UPI",
            "due_date": "2026-08-10",
            "created_at": datetime.now(timezone.utc).isoformat()
        },
        {
            "invoice_number": "INV-2026-002",
            "patient_id": patient_ids.get("MRN-1003", ""),
            "patient_name": "Vikram Singh",
            "patient_mrn": "MRN-1003",
            "doctor_id": doctor_ids.get("DOC-103", ""),
            "doctor_name": "Dr. Sanjay Verma",
            "items": [
                {"name": "Orthopedic Consultation Fee", "quantity": 1, "unit_price": 1800.0, "total": 1800.0},
                {"name": "X-Ray Knee Bilateral", "quantity": 1, "unit_price": 1200.0, "total": 1200.0}
            ],
            "total_amount": 3000.0,
            "tax": 180.00,
            "grand_total": 3180.00,
            "status": "Pending",
            "payment_method": "Cash",
            "due_date": "2026-08-15",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
    ]

    for bill in bills:
        existing = await db.billing.find_one({"invoice_number": bill["invoice_number"]})
        if not existing:
            await db.billing.insert_one(bill)

    print("Seeding complete! Sample data ready.")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_database())
