from datetime import datetime, timedelta

from app import models
from app.database import Base, SessionLocal, engine


def run():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        if db.query(models.Event).count() > 0:
            print("Events already exist, nothing was added.")
            return

        now = datetime.now().replace(minute=0, second=0, microsecond=0)

        tech_fest = models.Event(
            title="Annual Tech Fest 2026",
            description="A full day of talks, coding contests and project demos by students.",
            venue="Main Auditorium",
            start_at=now + timedelta(days=14),
            registration_deadline=now + timedelta(days=10),
            capacity=100,
            banner_url="https://picsum.photos/seed/techfest/800/400",
        )
        cultural = models.Event(
            title="Cultural Evening",
            description="Music, dance and drama performances. Open to everyone.",
            venue="Open Air Theatre",
            start_at=now + timedelta(days=21),
            banner_url=None,
        )
        career = models.Event(
            title="Career Guidance Workshop",
            description="Industry mentors share advice on internships and placements.",
            venue="Seminar Hall 2",
            start_at=now + timedelta(days=7),
            registration_deadline=now - timedelta(days=1),
            capacity=50,
            banner_url="https://picsum.photos/seed/career/800/400",
        )
        bootcamp = models.Event(
            title="Design Thinking Bootcamp",
            description="A hands-on session on solving problems the design way.",
            venue="Innovation Lab",
            start_at=now + timedelta(days=9),
            capacity=2,
            banner_url=None,
        )
        freshers = models.Event(
            title="Freshers Welcome 2025",
            description="Welcome party for the new batch.",
            venue="College Ground",
            start_at=now - timedelta(days=30),
            banner_url=None,
        )

        db.add_all([tech_fest, cultural, career, bootcamp, freshers])
        db.flush()

        db.add_all(
            [
                models.Registration(
                    event_id=bootcamp.id,
                    full_name="Asha Rao",
                    email="asha@example.com",
                    phone="9876543210",
                ),
                models.Registration(
                    event_id=bootcamp.id,
                    full_name="Karan Shetty",
                    email="karan@example.com",
                    phone="9876543211",
                ),
            ]
        )
        db.commit()
        print("Added 5 sample events (open, closed by deadline, full, past).")
    finally:
        db.close()


if __name__ == "__main__":
    run()