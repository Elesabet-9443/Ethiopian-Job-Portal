
document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "ethioJobApplications";

    function getApplications() {
        try {
            return JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
        } catch (error) {
            console.error("Unable to read applications:", error);
            return [];
        }
    }

    function saveApplications(applications) {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(applications)
        );
    }

    function updateStatistics(applications) {
        document.getElementById("totalApplications").textContent =
            applications.length;

        document.getElementById("pendingApplications").textContent =
            applications.filter(app => app.status === "Pending").length;

        document.getElementById("shortlistedApplications").textContent =
            applications.filter(app => app.status === "Shortlisted").length;

        document.getElementById("acceptedApplications").textContent =
            applications.filter(app => app.status === "Accepted").length;
    }

    function renderApplications() {
        const applications = getApplications();

        const search = document
            .getElementById("searchApplicant")
            .value.toLowerCase().trim();

        const statusFilter = document.getElementById("statusFilter").value;

        const table = document.getElementById("applicationsTable");
        const emptyMessage = document.getElementById("emptyMessage");

        table.innerHTML = "";

        const filtered = applications
            .map((app, index) => ({ ...app, storageIndex: index }))
            .filter(app => {
                const matchesSearch =
                    (app.applicantName || "").toLowerCase().includes(search) ||
                    (app.jobTitle || "").toLowerCase().includes(search) ||
                    (app.applicantEmail || "").toLowerCase().includes(search);

                const matchesStatus =
                    !statusFilter || app.status === statusFilter;

                return matchesSearch && matchesStatus;
            });

        if (filtered.length === 0) {
            emptyMessage.textContent = "No matching applications found.";
        } else {
            emptyMessage.textContent = "";
        }

        filtered.forEach(app => {
            const row = document.createElement("tr");

            const values = [
                app.applicantName || "Not provided",
                app.applicantEmail || "Not provided",
                app.applicantPhone || "Not provided",
                app.jobTitle || "Not provided",
                app.dateApplied || "Not provided",
                app.cvFileName || "Not provided"
            ];

            values.forEach(value => {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

            const statusCell = document.createElement("td");
            const statusSelect = document.createElement("select");

            statusSelect.className = "status-select";

            ["Pending", "Shortlisted", "Accepted", "Rejected"].forEach(status => {
                const option = document.createElement("option");
                option.value = status;
                option.textContent = status;

                if ((app.status || "Pending") === status) {
                    option.selected = true;
                }

                statusSelect.appendChild(option);
            });

            statusSelect.addEventListener("change", function () {
                const updatedApplications = getApplications();

                updatedApplications[app.storageIndex].status = this.value;

                saveApplications(updatedApplications);
                renderApplications();
            });

            statusCell.appendChild(statusSelect);
            row.appendChild(statusCell);

            const actionCell = document.createElement("td");
            const deleteButton = document.createElement("button");

            deleteButton.textContent = "Delete";
            deleteButton.style.background = "#c93636";
            deleteButton.style.color = "white";
            deleteButton.style.border = "none";
            deleteButton.style.padding = "8px 12px";
            deleteButton.style.borderRadius = "5px";
            deleteButton.style.cursor = "pointer";

            deleteButton.addEventListener("click", function () {
                if (!confirm("Delete this application record?")) {
                    return;
                }

                const updatedApplications = getApplications();

                updatedApplications.splice(app.storageIndex, 1);

                saveApplications(updatedApplications);
                renderApplications();
            });

            actionCell.appendChild(deleteButton);
            row.appendChild(actionCell);

            table.appendChild(row);
        });

        updateStatistics(applications);
    }

    document.getElementById("searchApplicant")
        .addEventListener("input", renderApplications);

    document.getElementById("statusFilter")
        .addEventListener("change", renderApplications);

    renderApplications();
});
