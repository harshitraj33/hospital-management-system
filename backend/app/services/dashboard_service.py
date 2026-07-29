from app.database.mongodb import get_database

class DashboardService:
    @staticmethod
    async def get_stats():
        db = get_database()
        
        total_patients = await db.patients.count_documents({})
        total_doctors = await db.doctors.count_documents({})
        total_appointments = await db.appointments.count_documents({})
        scheduled_appointments = await db.appointments.count_documents({"status": "Scheduled"})
        completed_appointments = await db.appointments.count_documents({"status": "Completed"})
        
        # Revenue calculation from paid invoices
        revenue_pipeline = [
            {"$match": {"status": "Paid"}},
            {"$group": {"_id": None, "total_revenue": {"$sum": "$grand_total"}}}
        ]
        revenue_result = await db.billing.aggregate(revenue_pipeline).to_list(length=1)
        total_revenue = revenue_result[0]["total_revenue"] if revenue_result else 0.0
        
        low_stock_items = await db.pharmacy.count_documents({"status": {"$in": ["Low Stock", "Out of Stock"]}})
        total_pharmacy_items = await db.pharmacy.count_documents({})
        
        # Appointments by status chart data
        dept_pipeline = [
            {"$group": {"_id": "$department", "count": {"$sum": 1}}}
        ]
        doctors_by_dept = await db.doctors.aggregate(dept_pipeline).to_list(length=20)
        chart_doctors_by_dept = [{"name": item["_id"] or "General", "value": item["count"]} for item in doctors_by_dept]

        # Recent appointments
        recent_appointments_cursor = db.appointments.find().sort("created_at", -1).limit(5)
        recent_appointments = []
        async for doc in recent_appointments_cursor:
            doc["id"] = str(doc["_id"])
            del doc["_id"]
            recent_appointments.append(doc)

        return {
            "total_patients": total_patients,
            "total_doctors": total_doctors,
            "total_appointments": total_appointments,
            "scheduled_appointments": scheduled_appointments,
            "completed_appointments": completed_appointments,
            "total_revenue": round(total_revenue, 2),
            "low_stock_medicines": low_stock_items,
            "total_pharmacy_items": total_pharmacy_items,
            "doctors_by_dept": chart_doctors_by_dept,
            "recent_appointments": recent_appointments
        }
