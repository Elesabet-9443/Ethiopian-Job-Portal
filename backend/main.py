
from pathlib import Path
from uuid import uuid4
from datetime import datetime, timedelta, date
import os
import hashlib
import secrets
import hmac

from fastapi import (
    FastAPI,
    HTTPException,
    Depends,
    UploadFile,
    File,
    Body
)
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from jose import jwt, JWTError

from sqlalchemy.orm import Session

from backend.database import Base, engine, get_db

from backend.models import (
    User,
    EmployerProfile,
    Job,
    Application
)

from backend.schemas import (
    UserCreate,
    UserResponse,
    UserLogin,
    Token,
    EmployerProfileCreate,
    EmployerProfileResponse,
    JobCreate,
    JobUpdate,
    JobResponse,
    ApplicationCreate,
    ApplicationResponse,
    ApplicationStatusUpdate
)


# ==================================================
# APPLICATION CONFIGURATION
# ==================================================

app = FastAPI(
    title="Ethiopian Job Portal API",
    description="Backend API for the Ethiopian Job Portal",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:5500",
        "http://localhost:5500"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)

Base.metadata.create_all(bind=engine)


# ==================================================
# JWT CONFIGURATION
# ==================================================

SECRET_KEY = os.getenv(
    "ETHIO_JOB_SECRET_KEY",
    "development-only-change-this-secret-before-deployment"
)

ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 30

security = HTTPBearer()


# ==================================================
# PASSWORD FUNCTIONS
# ==================================================

def hash_password(password: str):

    salt = secrets.token_hex(16)

    password_hash = hashlib.pbkdf2_hmac(
        "sha256",
        password.encode("utf-8"),
        salt.encode("utf-8"),
        600000
    ).hex()

    return f"{salt}${password_hash}"


def verify_password(password: str, stored_password: str):

    try:
        salt, saved_hash = stored_password.split("$", 1)

        password_hash = hashlib.pbkdf2_hmac(
            "sha256",
            password.encode("utf-8"),
            salt.encode("utf-8"),
            600000
        ).hex()

        return hmac.compare_digest(
            password_hash,
            saved_hash
        )

    except (ValueError, AttributeError):
        return False


# ==================================================
# TOKEN FUNCTIONS
# ==================================================

def create_access_token(data: dict):

    to_encode = data.copy()

    expire = datetime.utcnow() + timedelta(
        minutes=ACCESS_TOKEN_EXPIRE_MINUTES
    )

    to_encode.update({
        "exp": expire
    })

    return jwt.encode(
        to_encode,
        SECRET_KEY,
        algorithm=ALGORITHM
    )


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
    db: Session = Depends(get_db)
):

    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            SECRET_KEY,
            algorithms=[ALGORITHM]
        )

        user_id = payload.get("sub")

        if user_id is None:
            raise HTTPException(
                status_code=401,
                detail="Invalid token"
            )

        user = db.query(User).filter(
            User.id == int(user_id)
        ).first()

        if not user:
            raise HTTPException(
                status_code=401,
                detail="User not found"
            )

        return {
            "id": user.id,
            "full_name": user.full_name,
            "email": user.email,
            "phone": user.phone,
            "role": user.role
        }

    except HTTPException:
        raise

    except (JWTError, ValueError, TypeError):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )


# ==================================================
# BASIC ENDPOINTS
# ==================================================

@app.get("/")
def home():

    return {
        "message": "Welcome to Ethiopian Job Portal API"
    }


@app.get("/health")
def health_check():

    return {
        "status": "running"
    }


@app.get("/database-check")
def database_check(
    db: Session = Depends(get_db)
):

    try:
        db.query(User).first()

        return {
            "message": "Database connected successfully"
        }

    except Exception:
        raise HTTPException(
            status_code=500,
            detail="Database connection failed"
        )


# ==================================================
# USER REGISTRATION
# ==================================================

@app.post("/register", response_model=UserResponse)
def register_user(
    user_data: UserCreate,
    db: Session = Depends(get_db)
):

    existing_user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        full_name=user_data.full_name,
        email=user_data.email,
        phone=user_data.phone,
        password_hash=hash_password(user_data.password),
        role=user_data.role
    )

    try:
        db.add(new_user)
        db.commit()
        db.refresh(new_user)

        return new_user

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Registration failed"
        )


# ==================================================
# USER LOGIN
# ==================================================

@app.post("/login", response_model=Token)
def login_user(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):

    user = db.query(User).filter(
        User.email == login_data.email
    ).first()

    if not user or not verify_password(
        login_data.password,
        user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Incorrect email or password"
        )

    access_token = create_access_token({
        "sub": str(user.id)
    })

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


# ==================================================
# CURRENT USER
# ==================================================

@app.get("/me")
def get_my_account(
    current_user: dict = Depends(get_current_user)
):

    return current_user


# ==================================================
# EMPLOYER PROFILE
# ==================================================

@app.post(
    "/employer/profile",
    response_model=EmployerProfileResponse
)
def create_employer_profile(
    profile_data: EmployerProfileCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "employer":
        raise HTTPException(
            status_code=403,
            detail="Only employers can create company profiles"
        )

    existing_profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user["id"]
    ).first()

    if existing_profile:
        raise HTTPException(
            status_code=400,
            detail="Employer profile already exists"
        )

    profile = EmployerProfile(
        user_id=current_user["id"],
        company_name=profile_data.company_name,
        company_description=profile_data.company_description,
        company_website=profile_data.company_website
    )

    try:
        db.add(profile)
        db.commit()
        db.refresh(profile)

        return profile

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not create employer profile"
        )


@app.get(
    "/employer/profile",
    response_model=EmployerProfileResponse
)
def get_employer_profile(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "employer":
        raise HTTPException(
            status_code=403,
            detail="Only employers can view this profile"
        )

    profile = db.query(EmployerProfile).filter(
        EmployerProfile.user_id == current_user["id"]
    ).first()

    if not profile:
        raise HTTPException(
            status_code=404,
            detail="Employer profile not found"
        )

    return profile


# ==================================================
# CREATE JOB
# ==================================================

@app.post("/jobs", response_model=JobResponse)
def create_job(
    job_data: JobCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "employer":
        raise HTTPException(
            status_code=403,
            detail="Only employers can post jobs"
        )

    new_job = Job(
        employer_id=current_user["id"],
        title=job_data.title,
        location=job_data.location,
        category=job_data.category,
        job_type=job_data.job_type,
        salary=job_data.salary,
        description=job_data.description,
        responsibilities=job_data.responsibilities,
        qualifications=job_data.qualifications,
        deadline=job_data.deadline,
        status="Pending"
    )

    try:
        db.add(new_job)
        db.commit()
        db.refresh(new_job)

        return new_job

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not create job"
        )


# ==================================================
# PUBLIC ACTIVE JOB LIST
# ==================================================

@app.get("/jobs", response_model=list[JobResponse])
def get_active_jobs(
    db: Session = Depends(get_db)
):

    return db.query(Job).filter(
        Job.status == "Active"
    ).order_by(Job.id.desc()).all()


# ==================================================
# GET ONE ACTIVE JOB
# ==================================================

@app.get("/jobs/{job_id}", response_model=JobResponse)
def get_job(
    job_id: int,
    db: Session = Depends(get_db)
):

    job = db.query(Job).filter(
        Job.id == job_id,
        Job.status == "Active"
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Active job not found"
        )

    return job


# ==================================================
# EMPLOYER'S JOBS
# ==================================================

@app.get("/employer/jobs", response_model=list[JobResponse])
def get_employer_jobs(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "employer":
        raise HTTPException(
            status_code=403,
            detail="Only employers can view their jobs"
        )

    return db.query(Job).filter(
        Job.employer_id == current_user["id"]
    ).order_by(Job.id.desc()).all()


# ==================================================
# UPDATE JOB
# ==================================================

@app.put("/jobs/{job_id}", response_model=JobResponse)
def update_job(
    job_id: int,
    job_data: JobUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "employer":
        raise HTTPException(
            status_code=403,
            detail="Only employers can update jobs"
        )

    job = db.query(Job).filter(
        Job.id == job_id,
        Job.employer_id == current_user["id"]
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    update_data = job_data.model_dump(
        exclude_unset=True
    )

    for key, value in update_data.items():
        setattr(job, key, value)

    try:
        db.commit()
        db.refresh(job)

        return job

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not update job"
        )


# ==================================================
# DELETE JOB
# ==================================================

@app.delete("/jobs/{job_id}")
def delete_job(
    job_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "employer":
        raise HTTPException(
            status_code=403,
            detail="Only employers can delete jobs"
        )

    job = db.query(Job).filter(
        Job.id == job_id,
        Job.employer_id == current_user["id"]
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Job not found"
        )

    try:
        db.delete(job)
        db.commit()

        return {
            "message": "Job deleted successfully"
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not delete job"
        )


# ==================================================
# ADMIN: VIEW PENDING JOBS
# ==================================================

@app.get("/admin/jobs/pending")
def get_pending_jobs(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return db.query(Job).filter(
        Job.status == "Pending"
    ).order_by(Job.id.desc()).all()


# ==================================================
# ADMIN: APPROVE OR REJECT JOB
# ==================================================

@app.patch("/admin/jobs/{job_id}/review")
def review_job(
    job_id: int,
    review_data: dict = Body(...),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    if not isinstance(review_data, dict):
        raise HTTPException(
            status_code=422,
            detail="Request body must be a JSON object"
        )

    status = review_data.get("status")

    if status not in ["Active", "Rejected"]:
        raise HTTPException(
            status_code=422,
            detail="Status must be Active or Rejected"
        )

    job = db.query(Job).filter(
        Job.id == job_id
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail=f"Job with ID {job_id} not found"
        )

    try:
        job.status = status

        db.commit()
        db.refresh(job)

        return {
            "message": "Job review completed successfully",
            "job_id": job.id,
            "title": job.title,
            "status": job.status
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not update job status"
        )


# ==================================================
# ADMIN: VIEW ALL JOBS
# ==================================================

@app.get("/admin/jobs")
def get_all_jobs(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return db.query(Job).order_by(
        Job.id.desc()
    ).all()


# ==================================================
# ADMIN: DASHBOARD STATISTICS
# ==================================================

@app.get("/admin/stats")
def get_admin_statistics(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin access required"
        )

    return {
        "total_users": db.query(User).count(),

        "total_employers": db.query(User).filter(
            User.role == "employer"
        ).count(),

        "total_job_seekers": db.query(User).filter(
            User.role == "job-seeker"
        ).count(),

        "total_jobs": db.query(Job).count(),

        "pending_jobs": db.query(Job).filter(
            Job.status == "Pending"
        ).count(),

        "active_jobs": db.query(Job).filter(
            Job.status == "Active"
        ).count(),

        "total_applications": db.query(Application).count()
    }


# ==================================================
# JOB SEEKER: APPLY FOR A JOB
# ==================================================

@app.post(
    "/jobs/{job_id}/apply",
    response_model=ApplicationResponse
)
def apply_for_job(
    job_id: int,
    application_data: ApplicationCreate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "job-seeker":
        raise HTTPException(
            status_code=403,
            detail="Only job seekers can apply"
        )

    job = db.query(Job).filter(
        Job.id == job_id,
        Job.status == "Active"
    ).first()

    if not job:
        raise HTTPException(
            status_code=404,
            detail="Active job not found"
        )

    if job.deadline and job.deadline < date.today():
        raise HTTPException(
            status_code=400,
            detail="Application deadline has passed"
        )

    existing_application = db.query(Application).filter(
        Application.job_id == job_id,
        Application.applicant_id == current_user["id"]
    ).first()

    if existing_application:
        raise HTTPException(
            status_code=400,
            detail="You have already applied for this job"
        )

    new_application = Application(
        job_id=job_id,
        applicant_id=current_user["id"],
        cover_letter=application_data.cover_letter,
        status="Pending"
    )

    try:
        db.add(new_application)
        db.commit()
        db.refresh(new_application)

        return new_application

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not submit application"
        )


# ==================================================
# JOB SEEKER: VIEW MY APPLICATIONS
# ==================================================

@app.get(
    "/my-applications",
    response_model=list[ApplicationResponse]
)
def get_my_applications(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "job-seeker":
        raise HTTPException(
            status_code=403,
            detail="Only job seekers can view their applications"
        )

    return db.query(Application).filter(
        Application.applicant_id == current_user["id"]
    ).order_by(Application.id.desc()).all()


# ==================================================
# EMPLOYER: VIEW APPLICATIONS
# ==================================================

@app.get("/employer/applications")
def get_employer_applications(
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "employer":
        raise HTTPException(
            status_code=403,
            detail="Only employers can view applicants"
        )

    applications = (
        db.query(Application)
        .join(Job, Application.job_id == Job.id)
        .filter(Job.employer_id == current_user["id"])
        .order_by(Application.id.desc())
        .all()
    )

    return [
        {
            "id": application.id,
            "job_id": application.job_id,
            "job_title": application.job.title,
            "applicant_id": application.applicant_id,
            "applicant_name": application.applicant.full_name,
            "applicant_email": application.applicant.email,
            "cover_letter": application.cover_letter,
            "cv_filename": application.cv_filename,
            "status": application.status
        }
        for application in applications
    ]


# ==================================================
# EMPLOYER: UPDATE APPLICATION STATUS
# ==================================================

@app.patch("/employer/applications/{application_id}/status")
def update_application_status(
    application_id: int,
    status_data: ApplicationStatusUpdate,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "employer":
        raise HTTPException(
            status_code=403,
            detail="Only employers can update application status"
        )

    allowed_statuses = [
        "Shortlisted",
        "Accepted",
        "Rejected"
    ]

    if status_data.status not in allowed_statuses:
        raise HTTPException(
            status_code=422,
            detail="Invalid application status"
        )

    application = (
        db.query(Application)
        .join(Job, Application.job_id == Job.id)
        .filter(
            Application.id == application_id,
            Job.employer_id == current_user["id"]
        )
        .first()
    )

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    try:
        application.status = status_data.status

        db.commit()
        db.refresh(application)

        return {
            "message": "Application status updated successfully",
            "application_id": application.id,
            "status": application.status
        }

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Could not update application status"
        )


# ==================================================
# CV UPLOAD CONFIGURATION
# ==================================================

CV_FOLDER = (
    Path(__file__).resolve().parent
    / "uploads"
    / "cvs"
)

CV_FOLDER.mkdir(
    parents=True,
    exist_ok=True
)


# ==================================================
# JOB SEEKER: UPLOAD CV
# ==================================================

@app.post("/applications/{application_id}/cv")
async def upload_cv(
    application_id: int,
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    if current_user["role"] != "job-seeker":
        raise HTTPException(
            status_code=403,
            detail="Only job seekers can upload CVs"
        )

    application = db.query(Application).filter(
        Application.id == application_id,
        Application.applicant_id == current_user["id"]
    ).first()

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    extension = Path(
        file.filename or ""
    ).suffix.lower()

    if extension not in [".pdf", ".doc", ".docx"]:
        raise HTTPException(
            status_code=400,
            detail="Only PDF, DOC, and DOCX files are allowed"
        )

    file_content = await file.read(
        5 * 1024 * 1024 + 1
    )

    if len(file_content) > 5 * 1024 * 1024:
        raise HTTPException(
            status_code=400,
            detail="CV must be 5 MB or smaller"
        )

    if not file_content:
        raise HTTPException(
            status_code=400,
            detail="The uploaded file is empty"
        )

    saved_filename = (
        f"{uuid4().hex}{extension}"
    )

    file_path = CV_FOLDER / saved_filename

    old_filename = application.cv_filename

    try:
        file_path.write_bytes(file_content)

        application.cv_filename = saved_filename

        db.commit()
        db.refresh(application)

        if old_filename:
            old_path = CV_FOLDER / Path(
                old_filename
            ).name

            if old_path.exists() and old_path != file_path:
                old_path.unlink()

        return {
            "message": "CV uploaded successfully",
            "application_id": application.id,
            "filename": saved_filename
        }

    except Exception:
        db.rollback()

        if file_path.exists():
            file_path.unlink()

        raise HTTPException(
            status_code=500,
            detail="Could not save the CV"
        )

    finally:
        await file.close()


# ==================================================
# DOWNLOAD CV
# ==================================================

@app.get("/applications/{application_id}/cv")
def download_cv(
    application_id: int,
    current_user: dict = Depends(get_current_user),
    db: Session = Depends(get_db)
):

    application = db.query(Application).filter(
        Application.id == application_id
    ).first()

    if not application:
        raise HTTPException(
            status_code=404,
            detail="Application not found"
        )

    is_applicant = (
        current_user["id"] == application.applicant_id
    )

    is_employer = (
        current_user["role"] == "employer"
        and current_user["id"] == application.job.employer_id
    )

    is_admin = (
        current_user["role"] == "admin"
    )

    if not (is_applicant or is_employer or is_admin):
        raise HTTPException(
            status_code=403,
            detail="You are not allowed to download this CV"
        )

    if not application.cv_filename:
        raise HTTPException(
            status_code=404,
            detail="No CV has been uploaded"
        )

    safe_filename = Path(
        application.cv_filename
    ).name

    file_path = CV_FOLDER / safe_filename

    if not file_path.is_file():
        raise HTTPException(
            status_code=404,
            detail="CV file not found"
        )

    extension = file_path.suffix.lower()

    media_types = {
        ".pdf": "application/pdf",
        ".doc": "application/msword",
        ".docx": (
            "application/vnd.openxmlformats-officedocument."
            "wordprocessingml.document"
        )
    }

    return FileResponse(
        path=str(file_path),
        media_type=media_types.get(
            extension,
            "application/octet-stream"
        ),
        filename=f"applicant_cv{extension}"
    )
