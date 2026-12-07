
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Literal
from datetime import date


# USER SCHEMAS

class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: Optional[str] = None
    password: str = Field(min_length=8)
    role: Literal["job-seeker", "employer"]


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    phone: Optional[str] = None
    role: str

    model_config = {"from_attributes": True}


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


# EMPLOYER PROFILE SCHEMAS

class EmployerProfileCreate(BaseModel):
    company_name: str = Field(min_length=2, max_length=180)
    company_description: Optional[str] = None
    company_website: Optional[str] = None


class EmployerProfileResponse(BaseModel):
    id: int
    user_id: int
    company_name: str
    company_description: Optional[str] = None
    company_website: Optional[str] = None

    model_config = {"from_attributes": True}


# JOB SCHEMAS

class JobCreate(BaseModel):
    title: str = Field(min_length=2, max_length=180)
    location: str
    category: str
    job_type: str
    salary: Optional[str] = None
    description: str
    responsibilities: Optional[str] = None
    qualifications: Optional[str] = None
    deadline: Optional[date] = None


class JobUpdate(BaseModel):
    title: Optional[str] = None
    location: Optional[str] = None
    category: Optional[str] = None
    job_type: Optional[str] = None
    salary: Optional[str] = None
    description: Optional[str] = None
    responsibilities: Optional[str] = None
    qualifications: Optional[str] = None
    deadline: Optional[date] = None


class JobResponse(BaseModel):
    id: int
    employer_id: int
    title: str
    location: str
    category: str
    job_type: str
    salary: Optional[str] = None
    description: str
    responsibilities: Optional[str] = None
    qualifications: Optional[str] = None
    deadline: Optional[date] = None
    status: str

    model_config = {"from_attributes": True}


class AdminJobReview(BaseModel):
    status: Literal["Active", "Rejected"]


# APPLICATION SCHEMAS

class ApplicationCreate(BaseModel):
    cover_letter: Optional[str] = None


class ApplicationResponse(BaseModel):
    id: int
    job_id: int
    applicant_id: int
    cv_filename: Optional[str] = None
    cover_letter: Optional[str] = None
    status: str

    model_config = {"from_attributes": True}


class ApplicationStatusUpdate(BaseModel):
    status: Literal["Shortlisted", "Accepted", "Rejected"]
