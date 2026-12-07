
// LOAD JOB SEEKER PROFILE

const user = JSON.parse(
    localStorage.getItem("ethioJobUser") || "null"
);

if (user) {

    document.getElementById("userName").textContent =
        user.fullName || "Job Seeker";

    document.getElementById("profileName").textContent =
        user.fullName || "Job Seeker";

    document.getElementById("profileEmail").textContent =
        user.email || "Email not provided";

    document.getElementById("profilePhone").textContent =
        user.phone || "Phone number not provided";

    document.getElementById("profileInitial").textContent =
        (user.fullName || "J").charAt(0).toUpperCase();

}


// LOAD APPLICATIONS

const applications = JSON.parse(
    localStorage.getItem("ethioJobApplications") || "[]"
);

const applicationTable =
    document.getElementById("applicationsTable");

applicationTable.innerHTML = "";

let pending = 0;
let shortlisted = 0;
let accepted = 0;

if (applications.length === 0) {

    applicationTable.innerHTML = `
        <tr>
            <td colspan="4">
                No applications submitted yet.
            </td>
        </tr>
    `;

} else {

    applications.forEach(function(application) {

        const status = (
            application.status || "Pending"
        ).toLowerCase();

        if (status === "pending") pending++;
        if (status === "shortlisted") shortlisted++;
        if (status === "accepted") accepted++;

        const row = document.createElement("tr");

        const titleCell = document.createElement("td");
        titleCell.textContent = application.jobTitle;

        const companyCell = document.createElement("td");
        companyCell.textContent = application.company;

        const dateCell = document.createElement("td");
        dateCell.textContent = application.dateApplied;

        const statusCell = document.createElement("td");

        const statusLabel = document.createElement("span");
        statusLabel.className = "status " + status;
        statusLabel.textContent = application.status || "Pending";

        statusCell.appendChild(statusLabel);

        row.append(
            titleCell,
            companyCell,
            dateCell,
            statusCell
        );

        applicationTable.appendChild(row);

    });

}


// UPDATE STATISTICS

document.getElementById("totalApplications").textContent =
    applications.length;

document.getElementById("pendingApplications").textContent =
    pending;

document.getElementById("shortlistedApplications").textContent =
    shortlisted;

document.getElementById("acceptedApplications").textContent =
    accepted;


// LOAD SAVED JOBS

const savedJobs = JSON.parse(
    localStorage.getItem("ethioJobSavedJobs") || "[]"
);

const savedJobsContainer =
    document.getElementById("savedJobs");

savedJobsContainer.innerHTML = "";

if (savedJobs.length === 0) {

    savedJobsContainer.innerHTML = `
        <p class="empty-message">
            You have not saved any jobs yet.
        </p>
    `;

} else {

    savedJobs.forEach(function(job) {

        const card = document.createElement("div");
        card.className = "saved-job";

        const title = document.createElement("h3");
        title.textContent = job.title;

        const company = document.createElement("p");
        company.textContent = job.company;

        const link = document.createElement("a");
        link.href = "job-details.html?job=" +
            encodeURIComponent(job.id);

        link.textContent = "View Job Details";

        card.append(title, company, link);

        savedJobsContainer.appendChild(card);

    });

}
