
from sqlalchemy import (
    Column, Integer, String, Text, Date, DateTime,
    ForeignKey
)
from sqlalchemy.orm import relationship
from datetime import datetime

from backend.database import Base


# 1. Users table
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String(150), nullable=False)
    email = Column(String(150), unique=True, nullable=False, index=True)
    phone = Column(String(30))
    password_hash = Column(String(255), nullable=False)
    role = Column(String(30), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    employer_profile = relationship(
        "EmployerProfile",
        back_populates="user",
        uselist=False
    )

    jobs = relationship("Job", back_populates="employer")
    applications = relationship(
        "Application",
        back_populates="applicant"
    )


# 2. Employer profiles table
class EmployerProfile(Base):
    __tablename__ = "employer_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        unique=True,
        nullable=False
    )
    company_name = Column(String(180), nullable=False)
    company_description = Column(Text)
    company_website = Column(String(255))

    user = relationship(
        "User",
        back_populates="employer_profile"
    )


# 3. Jobs table
class Job(Base):
    __tablename__ = "jobs"

    id = Column(Integer, primary_key=True, index=True)
    employer_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )
    title = Column(String(180), nullable=False)
    location = Column(String(120), nullable=False)
    category = Column(String(100), nullable=False)
    job_type = Column(String(80), nullable=False)
    salary = Column(String(100))
    description = Column(Text, nullable=False)
    responsibilities = Column(Text)
    qualifications = Column(Text)
    deadline = Column(Date)
    status = Column(String(30), default="Pending")
    created_at = Column(DateTime, default=datetime.utcnow)

    employer = relationship("User", back_populates="jobs")
    applications = relationship(
        "Application",
        back_populates="job"
    )


# 4. Applications table
class Application(Base):
    __tablename__ = "applications"

    id = Column(Integer, primary_key=True, index=True)
    job_id = Column(
        Integer,
        ForeignKey("jobs.id"),
        nullable=False
    )
    applicant_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )
    cv_filename = Column(String(255))
    cover_letter = Column(Text)
    status = Column(String(30), default="Pending")
    applied_at = Column(DateTime, default=datetime.utcnow)

    applicant = relationship(
        "User",
        back_populates="applications"
    )
    job = relationship("Job", back_populates="applications")
