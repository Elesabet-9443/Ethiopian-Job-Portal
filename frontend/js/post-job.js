
const jobForm = document.getElementById("jobForm");

const params = new URLSearchParams(window.location.search);
const editId = params.get("edit");

let postedJobs = JSON.parse(
    localStorage.getItem("ethioJobPostedJobs") || "[]"
);

// LOAD EXISTING JOB WHEN EDITING

if (editId) {

    const existingJob = postedJobs.find(function(job) {
        return job.id === editId;
    });

    if (existingJob) {

        document.getElementById("formHeading").textContent =
            "Edit Job Vacancy";

        document.getElementById("submitButton").textContent =
            "Update Job";

        document.getElementById("jobTitle").value =
            existingJob.title;

        document.getElementById("companyName").value =
            existingJob.company;

        document.getElementById("jobLocation").value =
            existingJob.location;

        document.getElementById("jobCategory").value =
            existingJob.category;

        document.getElementById("jobType").value =
            existingJob.type;

        document.getElementById("jobSalary").value =
            existingJob.salary;

        document.getElementById("jobDeadline").value =
            existingJob.deadline;

        document.getElementById("jobDescription").value =
            existingJob.description;

        document.getElementById("jobResponsibilities").value =
            existingJob.responsibilities.join("\n");

        document.getElementById("jobQualifications").value =
            existingJob.qualifications.join("\n");

    }

}


// SUBMIT OR UPDATE JOB

jobForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const job = {

        id: editId || "job-" + Date.now(),

        title: document.getElementById("jobTitle").value.trim(),

        company: document.getElementById("companyName").value.trim(),

        location: document.getElementById("jobLocation").value,

        category: document.getElementById("jobCategory").value,

        type: document.getElementById("jobType").value,

        salary: document.getElementById("jobSalary").value.trim(),

        deadline: document.getElementById("jobDeadline").value,

        description: document.getElementById("jobDescription").value.trim(),

        responsibilities: document
            .getElementById("jobResponsibilities")
            .value.split("\n")
            .map(item => item.trim())
            .filter(Boolean),

        qualifications: document
            .getElementById("jobQualifications")
            .value.split("\n")
            .map(item => item.trim())
            .filter(Boolean),

        status: "Active"

    };

    if (new Date(job.deadline + "T23:59:59") < new Date()) {

        document.getElementById("jobMessage").textContent =
            "Please select a future application deadline.";

        document.getElementById("jobMessage").style.color = "red";

        return;
    }

    if (editId) {

        const index = postedJobs.findIndex(function(item) {
            return item.id === editId;
        });

        if (index !== -1) {
            postedJobs[index] = job;
        }

    } else {

        postedJobs.push(job);

    }

    localStorage.setItem(
        "ethioJobPostedJobs",
        JSON.stringify(postedJobs)
    );

    document.getElementById("jobMessage").textContent =
        editId
            ? "Job updated successfully!"
            : "Job published successfully!";

    document.getElementById("jobMessage").style.color = "green";

    setTimeout(function() {
        window.location.href = "employer.html";
    }, 1000);

});
