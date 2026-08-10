import os
import datetime
from database import engine, SessionLocal, Base
import models

def seed_database():
    try:
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()
        # Test query to verify schema columns
        rv_check = db.query(models.RepairVerification).first()
        if rv_check:
            _ = rv_check.same_issue
    except Exception as e:
        print(f"[RECOVERING] Schema mismatch detected: {e}. Recreating database tables...")
        db.close()
        Base.metadata.drop_all(bind=engine)
        Base.metadata.create_all(bind=engine)
        db = SessionLocal()

    try:
        # 1. Seed Departments if missing
        if db.query(models.Department).count() == 0:
            departments = [
                models.Department(name="Public Works", code="DPW", description="Road repairs, potholes, surface structural maintenance."),
                models.Department(name="Sanitation", code="SAN", description="Waste management, garbage clearing, public cleanliness."),
                models.Department(name="Electrical", code="ELE", description="Streetlights, exposed power lines, electrical grid maintenance."),
                models.Department(name="Water Department", code="WTR", description="Water pipe leaks, main bursts, clean water supply."),
                models.Department(name="Drainage", code="DRN", description="Storm drains, sewer blockages, urban flood mitigation.")
            ]
            db.add_all(departments)
            db.commit()
            print("[OK] Seeded municipal departments.")

        dept_map = {d.name: d.id for d in db.query(models.Department).all()}

        # 2. Seed Users if missing
        if db.query(models.User).count() == 0:
            users = [
                models.User(name="Jane Citizen", email="citizen@citynova.gov", role="citizen", password_hash="password123"),
                models.User(name="Municipal Officer", email="admin@citynova.gov", role="municipal_officer", password_hash="password123")
            ]
            db.add_all(users)
            db.commit()
            print("[OK] Seeded users.")

        # 3. Seed Realistic Demo Complaints if empty
        if db.query(models.Report).count() == 0:
            user = db.query(models.User).filter_by(role="citizen").first()
            
            # Real city coordinates (Centered on Palani, Tamil Nadu ~ 10.4500° N, 77.5200° E)
            demo_reports_data = [
                {
                    "lat": 10.4512, "lon": 77.5201, "location": "Bus Stand Road, Palani, Tamil Nadu 624601", "ward": "Palani Town Ward",
                    "desc": "Dangerous exposed electrical wires dangling low near bus stop next to deep street pothole.",
                    "ai_provider": "Smart AI Vision",
                    "auth_status": "Genuine", "auth_conf": 97, "auth_reason": "Verified EXIF camera metadata and high resolution capture.",
                    "issues": [
                        {
                            "type": "Exposed Electrical Wires", "desc": "Live electrical conduit exposed near public transport stop.",
                            "severity": 10, "priority": "Emergency", "dept": "Electrical", "conf": 96,
                            "reason": "Emergency priority assigned due to immediate high-voltage electrocution hazard.",
                            "ticket_num": "TCK-EMG-901", "status": "In Progress"
                        },
                        {
                            "type": "Pothole", "desc": "Large asphalt cavity causing transit disruption.",
                            "severity": 8, "priority": "High", "dept": "Public Works", "conf": 91,
                            "reason": "High priority assigned due to road surface impact on major bus route.",
                            "ticket_num": "TCK-PUB-902", "status": "AI Verified"
                        }
                    ]
                },
                {
                    "lat": 10.4480, "lon": 77.5230, "location": "Adivaram Road near Temple Gate, Palani, Tamil Nadu 624601", "ward": "Adivaram Ward",
                    "desc": "Severe water main burst flooding sidewalk and blocking storm drain.",
                    "ai_provider": "Smart AI Vision",
                    "auth_status": "Genuine", "auth_conf": 95, "auth_reason": "Authentic mobile capture parameters verified.",
                    "issues": [
                        {
                            "type": "Water Leakage", "desc": "High pressure potable water line break causing road inundation.",
                            "severity": 9, "priority": "Emergency", "dept": "Water Department", "conf": 94,
                            "reason": "Emergency priority assigned due to active pressurized municipal pipe burst.",
                            "ticket_num": "TCK-WTR-801", "status": "Assigned"
                        },
                        {
                            "type": "Drainage Problem", "desc": "Storm drain clogged with silt preventing flood runoff.",
                            "severity": 7, "priority": "High", "dept": "Drainage", "conf": 89,
                            "reason": "High priority assigned because blockage accelerates surface flooding.",
                            "ticket_num": "TCK-DRN-802", "status": "Received"
                        }
                    ]
                },
                {
                    "lat": 10.4550, "lon": 77.5180, "location": "Subramaniapuram Street, Palani, Tamil Nadu 624601", "ward": "Subramaniapuram Ward",
                    "desc": "Overflowing waste dumpsters and uncollected commercial trash sacks.",
                    "ai_provider": "Local Demo Fallback",
                    "auth_status": "Genuine", "auth_conf": 92, "auth_reason": "Standard capture parameters.",
                    "issues": [
                        {
                            "type": "Garbage Accumulation", "desc": "Unattended municipal solid waste overflowing onto walkway.",
                            "severity": 5, "priority": "Standard", "dept": "Sanitation", "conf": 88,
                            "reason": "Standard priority assigned for routine sanitation collection dispatch.",
                            "ticket_num": "TCK-SAN-701", "status": "In Progress"
                        }
                    ]
                },
                {
                    "lat": 10.4590, "lon": 77.5250, "location": "Railway Station Main Road, Palani, Tamil Nadu 624601", "ward": "Railway Ward",
                    "desc": "Broken street lamp fixture hanging dangerously after storm.",
                    "ai_provider": "Smart AI Vision",
                    "auth_status": "Genuine", "auth_conf": 94, "auth_reason": "Authentic single image verification.",
                    "issues": [
                        {
                            "type": "Broken Streetlight", "desc": "Non-functional overhead LED street luminaire.",
                            "severity": 7, "priority": "High", "dept": "Electrical", "conf": 90,
                            "reason": "High priority assigned due to total night illumination failure on intersection.",
                            "ticket_num": "TCK-ELE-601", "status": "In Progress"
                        }
                    ]
                }
            ]

            for rep_data in demo_reports_data:
                report = models.Report(
                    user_id=user.id,
                    image_url="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
                    image_hash="demo_hash_" + str(rep_data["lat"]),
                    text_description=rep_data["desc"],
                    latitude=rep_data["lat"],
                    longitude=rep_data["lon"],
                    location_name=rep_data["location"],
                    ward=rep_data["ward"],
                    authenticity_status=rep_data["auth_status"],
                    authenticity_confidence=rep_data["auth_conf"],
                    authenticity_reason=rep_data["auth_reason"],
                    ai_provider=rep_data["ai_provider"]
                )
                db.add(report)
                db.flush()

                for iss_data in rep_data["issues"]:
                    dept_id = dept_map.get(iss_data["dept"], 1)
                    issue = models.Issue(
                        report_id=report.id,
                        issue_type=iss_data["type"],
                        description=iss_data["desc"],
                        severity=iss_data["severity"],
                        priority=iss_data["priority"],
                        department_id=dept_id,
                        confidence=iss_data["conf"],
                        reason=iss_data["reason"]
                    )
                    db.add(issue)
                    db.flush()

                    ticket = models.Ticket(
                        issue_id=issue.id,
                        ticket_number=iss_data["ticket_num"],
                        status=iss_data["status"],
                        department_id=dept_id,
                        assigned_to="Duty Dispatcher",
                        is_duplicate=False,
                        confirmations_count=1
                    )
                    db.add(ticket)
                    db.flush()

                    # Add verification for seeded tickets
                    if iss_data["ticket_num"] == "TCK-ELE-601":
                        verification = models.RepairVerification(
                            ticket_id=ticket.id,
                            before_image_url="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
                            after_image_url="https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800&auto=format&fit=crop&q=80",
                            verification_status="REJECTED",
                            match_score=12.5,
                            same_issue=False,
                            same_location_context=False,
                            repair_evidence=False,
                            confidence=98.0,
                            ai_provider="Gemini Multimodal AI",
                            notes="After-repair image shows a medical mask/stethoscope which is visually unrelated to the reported civic issue and does not show repair evidence."
                        )
                        db.add(verification)
                    elif iss_data["status"] == "Resolved":
                        verification = models.RepairVerification(
                            ticket_id=ticket.id,
                            before_image_url="https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?w=800&auto=format&fit=crop&q=80",
                            after_image_url="https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&auto=format&fit=crop&q=80",
                            verification_status="VERIFIED",
                            match_score=94.2,
                            same_issue=True,
                            same_location_context=True,
                            repair_evidence=True,
                            confidence=95.0,
                            ai_provider="Gemini Multimodal AI",
                            notes="Field inspection verified complete repair and pavement resurfacing."
                        )
                        db.add(verification)

            db.commit()
            print("[OK] Seeded realistic civic complaint reports, multi-issues, tickets, and repair proofs.")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {str(e)}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
