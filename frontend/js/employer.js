
// LOAD EMPLOYER PROFILE

const employer = JSON.parse(
    localStorage.getItem("ethioJobUser") || "null"
);

if (employer) {
    document.getElementById("employerName").textContent =
        employer.fullName || "Employer";

    document.getElementById("companyName").textContent =
        employer.companyName || employer.fullName || "Your Company";

    document.getElementById("companyEmail").textContent =
        employer.email || "Email not provided";

    document.getElementById("companyPhone").textContent =
        employer.phone || "Phone not provided";
}


// LOAD POSTED JOBS

const postedJobs = JSON.parse(
    localStorage.getItem("ethioJobPostedJobs") || "[]"
);

const jobContainer =
    document.getElementById("employerJobList");

jobContainer.innerHTML = "";

let activeCount = 0;

if (postedJobs.length === 0) {

    jobContainer.innerHTML = `
        <p class="empty-message">
            You have not posted any jobs yet.
        </p>
    `;

} else {

    postedJobs.forEach(function(job) {

        if (job.status === "Active") {
            activeCount++;
        }

        const card = document.createElement("div");
        card.className = "employer-job";

        const title = document.createElement("h3");
        title.textContent = job.title;

        const company = document.createElement("p");
        company.textContent = "Company: " + job.company;

        const location = document.createElement("p");
        location.textContent = "Location: " + job.location;

        const category = document.createElement("p");
        category.textContent = "Category: " + job.category;

        const status = document.createElement("p");
        status.textContent = "Status: " + job.status;

        const actions = document.createElement("div");
        actions.className = "job-actions";

        const editLink = document.createElement("a");
        editLink.href =
            "post-job.html?edit=" + encodeURIComponent(job.id);
        editLink.textContent = "Edit Job";

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteJob(job.id);
        });

        actions.append(editLink, deleteButton);

        card.append(
            title,
            company,
            location,
            category,
            status,
            actions
        );

        jobContainer.appendChild(card);

    });

}


// UPDATE JOB STATISTICS

document.getElementById("totalJobs").textContent =
    postedJobs.length;

document.getElementById("activeJobs").textContent =
    activeCount;


// LOAD APPLICANTS

const applications = JSON.parse(
    localStorage.getItem("ethioJobApplications") || "[]"
);

const applicantTable =
    document.getElementById("applicantsTable");

applicantTable.innerHTML = "";

let shortlistedCount = 0;

if (applications.length === 0) {

    applicantTable.innerHTML = `
        <tr>
            <td colspan="4">No applicants yet.</td>
        </tr>
    `;

} else {

    applications.forEach(function(application) {

        if (
            (application.status || "").toLowerCase() === "shortlisted"
        ) {
            shortlistedCount++;
        }

        const row = document.createElement("tr");

        const nameCell = document.createElement("td");
        nameCell.textContent =
            application.applicantName || "Applicant";

        const jobCell = document.createElement("td");
        jobCell.textContent = application.jobTitle || "Job";

        const emailCell = document.createElement("td");
        emailCell.textContent =
            application.applicantEmail || "Not provided";

        const statusCell = document.createElement("td");

        const label = document.createElement("span");
        const status = (application.status || "Pending").toLowerCase();

        label.className = "status " + status;
        label.textContent = application.status || "Pending";

        statusCell.appendChild(label);

        row.append(
            nameCell,
            jobCell,
            emailCell,
            statusCell
        );

        applicantTable.appendChild(row);

    });

}

document.getElementById("logoutButton").addEventListener("click", function () {
    localStorage.removeItem("ethioJobCurrentUser");
    localStorage.removeItem("ethioJobUser");
    window.location.href = "login.html";
});


// DELETE JOB

function deleteJob(jobId) {

    const confirmed = confirm(
        "Are you sure you want to delete this job?"
    );

    if (!confirmed) {
        return;
    }

    const updatedJobs = postedJobs.filter(function(job) {
        return job.id !== jobId;
    });

    localStorage.setItem(
        "ethioJobPostedJobs",
        JSON.stringify(updatedJobs)
    );

    location.reload();
}
