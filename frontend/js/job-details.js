
const jobData = {

    "frontend-developer": {
        title: "Frontend Developer",
        company: "Ethio Telecom",
        location: "Addis Ababa",
        category: "Information Technology",
        type: "Full Time",
        salary: "Negotiable",
        deadline: "December 20, 2026",

        description:
            "Ethio Telecom is seeking a motivated Frontend Developer to help design, develop and maintain modern web applications.",

        responsibilities: [
            "Develop responsive websites and web applications.",
            "Write clean HTML, CSS and JavaScript code.",
            "Work with backend developers.",
            "Improve website performance and usability.",
            "Test and maintain web applications."
        ],

        qualifications: [
            "Bachelor's degree in Computer Science or related field.",
            "Knowledge of HTML, CSS and JavaScript.",
            "Understanding of responsive web design.",
            "Problem-solving and communication skills.",
            "Experience with frontend projects is an advantage."
        ]
    },

    "accountant": {
        title: "Accountant",
        company: "Commercial Bank of Ethiopia",
        location: "Addis Ababa",
        category: "Finance",
        type: "Full Time",
        salary: "Negotiable",
        deadline: "December 20, 2026",

        description:
            "The organization is seeking an Accountant to support financial reporting, bookkeeping and financial management activities.",

        responsibilities: [
            "Prepare financial records and reports.",
            "Maintain accurate accounting documents.",
            "Monitor financial transactions.",
            "Assist with budgeting activities.",
            "Support financial audits."
        ],

        qualifications: [
            "Bachelor's degree in Accounting or Finance.",
            "Knowledge of accounting principles.",
            "Computer and spreadsheet skills.",
            "Attention to detail.",
            "Good communication skills."
        ]
    },

    "civil-engineer": {
        title: "Civil Engineer",
        company: "Ethiopian Construction Works Corporation",
        location: "Hawassa",
        category: "Engineering",
        type: "Full Time",
        salary: "Negotiable",
        deadline: "December 20, 2026",

        description:
            "The organization is looking for a Civil Engineer to support construction projects, engineering design and site supervision.",

        responsibilities: [
            "Supervise construction activities.",
            "Review engineering drawings and plans.",
            "Monitor project quality and progress.",
            "Coordinate with construction teams.",
            "Prepare engineering reports."
        ],

        qualifications: [
            "Bachelor's degree in Civil Engineering.",
            "Knowledge of construction principles.",
            "Ability to read engineering drawings.",
            "Problem-solving skills.",
            "Good teamwork and communication."
        ]
    },

    "marketing-officer": {
        title: "Marketing Officer",
        company: "Safaricom Ethiopia",
        location: "Adama",
        category: "Marketing",
        type: "Full Time",
        salary: "Negotiable",
        deadline: "December 20, 2026",

        description:
            "The organization is seeking a Marketing Officer to support marketing campaigns, customer engagement and brand awareness.",

        responsibilities: [
            "Plan and support marketing campaigns.",
            "Research customer needs and market trends.",
            "Promote company products and services.",
            "Prepare marketing reports.",
            "Support customer engagement activities."
        ],

        qualifications: [
            "Bachelor's degree in Marketing or Business.",
            "Knowledge of marketing principles.",
            "Communication and presentation skills.",
            "Basic computer skills.",
            "Creativity and teamwork."
        ]
    }

};


// LOAD SELECTED JOB

const params = new URLSearchParams(window.location.search);
const jobId = params.get("job");

const selectedJob = jobData[jobId];

if (selectedJob) {

    document.getElementById("jobTitle").textContent =
        selectedJob.title;

    document.getElementById("companyName").textContent =
        selectedJob.company;

    document.getElementById("jobLocation").textContent =
        selectedJob.location;

    document.getElementById("jobCategory").textContent =
        selectedJob.category;

    document.getElementById("jobType").textContent =
        selectedJob.type;

    document.getElementById("jobSalary").textContent =
        selectedJob.salary;

    document.getElementById("jobDeadline").textContent =
        selectedJob.deadline;

    document.getElementById("jobDescription").textContent =
        selectedJob.description;

    const responsibilityList =
        document.getElementById("responsibilities");

    selectedJob.responsibilities.forEach(function(item) {

        const li = document.createElement("li");
        li.textContent = item;
        responsibilityList.appendChild(li);

    });

    const qualificationList =
        document.getElementById("qualifications");

    selectedJob.qualifications.forEach(function(item) {

        const li = document.createElement("li");
        li.textContent = item;
        qualificationList.appendChild(li);

    });

} else {

    document.getElementById("jobTitle").textContent =
        "Job Not Found";

    document.getElementById("companyName").textContent =
        "This job listing could not be found.";

    document.getElementById("applyButton").disabled = true;

}


// SHOW APPLICATION FORM

function showApplicationForm() {

    if (!selectedJob) {
        return;
    }

    const applicationSection =
        document.getElementById("applicationSection");

    applicationSection.hidden = false;

    applicationSection.scrollIntoView({
        behavior: "smooth"
    });

}


// HANDLE APPLICATION FORM

document.getElementById("applicationForm")
    
    // LOAD EMPLOYER-POSTED JOB DETAILS

    const pageParams = new URLSearchParams(window.location.search);
    const requestedJob = pageParams.get("job");

    if (requestedJob && requestedJob.startsWith("posted-")) {

        const postedJobId = requestedJob.substring(7);

        let postedJobs = [];

        try {
            postedJobs = JSON.parse(
                localStorage.getItem("ethioJobPostedJobs") || "[]"
            );
        } catch (error) {
            console.error("Unable to load employer jobs:", error);
        }

        const selectedPostedJob = postedJobs.find(
            job => String(job.id) === postedJobId &&
                   String(job.status).toLowerCase() === "active"
        );

        if (selectedPostedJob) {

            const job = selectedPostedJob;

            const setText = (id, value) => {
                const element = document.getElementById(id);
                if (element) element.textContent = value || "Not provided";
            };

            setText("jobTitle", job.title);
            setText("companyName", job.company);
            setText("jobLocation", job.location);
            setText("jobCategory", job.category);
            setText("jobType", job.type);
            setText("jobSalary", job.salary);
            setText("jobDeadline", job.deadline);
            setText("jobDescription", job.description);

            const responsibilities = document.getElementById("responsibilities");
            if (responsibilities) {
                responsibilities.innerHTML = "";
                (job.responsibilities || []).forEach(item => {
                    const li = document.createElement("li");
                    li.textContent = item;
                    responsibilities.appendChild(li);
                });
            }

            const qualifications = document.getElementById("qualifications");
            if (qualifications) {
                qualifications.innerHTML = "";
                (job.qualifications || []).forEach(item => {
                    const li = document.createElement("li");
                    li.textContent = item;
                    qualifications.appendChild(li);
                });
            }

            // Store the selected job for the application form.
            window.selectedEmployerJob = job;

        } else {
            alert("This job is unavailable or has not been approved.");
        }
    }


        event.preventDefault();

        const name =
            document.getElementById("applicantName").value.trim();

        const email =
            document.getElementById("applicantEmail").value.trim();

        const phone =
            document.getElementById("applicantPhone").value.trim();

        const cv =
            document.getElementById("applicantCV").files[0];

        const message =
            document.getElementById("applicationMessage");

        if (!name || !email || !phone || !cv) {
            message.textContent =
                "Please complete all required fields.";

            return;
        }

        if (cv.type !== "application/pdf") {
            message.textContent =
                "Please upload your CV as a PDF file.";

            return;
        }

        
const activeJob = window.selectedEmployerJob || selectedJob;

const newApplication = {
    applicantName: name,
    applicantEmail: email,
    applicantPhone: phone,
    jobTitle: activeJob.title,
    company: activeJob.company,
    dateApplied: new Date().toLocaleDateString(),
    status: "Pending",
    cvFileName: cv.name
};

const existingApplications = JSON.parse(
    localStorage.getItem("ethioJobApplications") || "[]"
);

existingApplications.push(newApplication);

localStorage.setItem(
    "ethioJobApplications",
    JSON.stringify(existingApplications)
);

message.textContent =
    "Your application has been saved in this browser!";

message.style.color = "green";

document.getElementById("applicationForm").reset();


        message.style.color = "green";

        console.log("Application details:", {
            applicantName: name,
            applicantEmail: email,
            applicantPhone: phone,
            jobTitle: selectedJob.title,
            company: selectedJob.company,
            cvFileName: cv.name
        });

    });
