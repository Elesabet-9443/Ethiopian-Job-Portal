
document.addEventListener("DOMContentLoaded", () => {
    const jobsKey = "ethioJobPostedJobs";
    const currentUserKey = "ethioJobUser";
    const usersKey = "ethioJobUsers";

    function getData(key) {
        try {
            return JSON.parse(localStorage.getItem(key) || "[]");
        } catch {
            return [];
        }
    }

    function getUsers() {
        const savedUsers = getData(usersKey);

        // Include the single demo profile used by the current registration code.
        const currentUser = JSON.parse(
            localStorage.getItem(currentUserKey) || "null"
        );

        if (savedUsers.length > 0) {
            return savedUsers;
        }

        return currentUser ? [currentUser] : [];
    }

    function displayStatistics() {
        const users = getUsers();
        const jobs = getData(jobsKey);

        document.getElementById("totalUsers").textContent = users.length;

        document.getElementById("jobSeekers").textContent =
            users.filter(user => user.role === "job-seeker").length;

        document.getElementById("employers").textContent =
            users.filter(user => user.role === "employer").length;

        document.getElementById("totalJobs").textContent = jobs.length;
    }

    function displayUsers() {
        const users = getUsers();
        const table = document.getElementById("usersTable");
        const noUsers = document.getElementById("noUsers");

        table.innerHTML = "";

        if (users.length === 0) {
            noUsers.textContent = "No registered users found.";
            return;
        }

        noUsers.textContent = "";

        users.forEach(user => {
            const row = document.createElement("tr");

            [
                user.fullName || "Not provided",
                user.email || "Not provided",
                user.phone || "Not provided",
                user.role || "Not provided"
            ].forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            table.appendChild(row);
        });
    }

    function displayJobs() {
        const jobs = getData(jobsKey);
        const container = document.getElementById("adminJobList");

        container.innerHTML = "";

        if (jobs.length === 0) {
            container.textContent = "No job listings have been posted yet.";
            return;
        }

        jobs.forEach(job => {
            const card = document.createElement("article");
            card.className = "job-card";

            const title = document.createElement("h3");
            title.textContent = job.title || "Untitled job";

            const company = document.createElement("p");
            company.textContent = "Company: " + (job.company || "Not provided");

            const location = document.createElement("p");
            location.textContent = "Location: " + (job.location || "Not provided");

            const status = document.createElement("span");
            const currentStatus = job.status || "Pending";
            status.className = "status";

            if (currentStatus.toLowerCase() === "active") {
                status.classList.add("active");
            }

            if (currentStatus.toLowerCase() === "rejected") {
                status.classList.add("rejected");
            }

            status.textContent = "Status: " + currentStatus;

            const actions = document.createElement("div");
            actions.className = "actions";

            const approveButton = document.createElement("button");
            approveButton.className = "approve";
            approveButton.textContent = "Approve";

            approveButton.addEventListener("click", () => {
                updateJobStatus(job.id, "Active");
            });

            const removeButton = document.createElement("button");
            removeButton.className = "remove";
            removeButton.textContent = "Remove";

            removeButton.addEventListener("click", () => {
                removeJob(job.id);
            });

            actions.appendChild(approveButton);
            actions.appendChild(removeButton);

            card.appendChild(title);
            card.appendChild(company);
            card.appendChild(location);
            card.appendChild(status);
            card.appendChild(actions);

            container.appendChild(card);
        });
    }

    function updateJobStatus(jobId, newStatus) {
        const jobs = getData(jobsKey);

        const updatedJobs = jobs.map(job => {
            if (String(job.id) === String(jobId)) {
                return { ...job, status: newStatus };
            }
            return job;
        });

        localStorage.setItem(jobsKey, JSON.stringify(updatedJobs));

        displayJobs();
        displayStatistics();
        alert("Job status updated to " + newStatus + ".");
    }

    function removeJob(jobId) {
        const confirmed = confirm(
            "Are you sure you want to remove this job listing?"
        );

        if (!confirmed) return;

        const jobs = getData(jobsKey);
        const updatedJobs = jobs.filter(
            job => String(job.id) !== String(jobId)
        );

        localStorage.setItem(jobsKey, JSON.stringify(updatedJobs));

        displayJobs();
        displayStatistics();
        alert("Job listing removed.");
    }

    document.getElementById("logoutButton").addEventListener("click", () => {
        window.location.href = "login.html";
    });

    displayStatistics();
    displayUsers();
    displayJobs();
});
