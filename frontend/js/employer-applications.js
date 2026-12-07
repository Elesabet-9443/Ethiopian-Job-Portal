
const API_URL = "http://127.0.0.1:8000";
const token = localStorage.getItem("token");

async function loadEmployerApplications() {
    const container = document.getElementById("applications");

    if (!token) {
        container.textContent = "Please login as an employer.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/employer/applications`, {
            headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) {
            throw new Error("Unable to load applications.");
        }

        const applications = await response.json();

        if (!applications.length) {
            container.textContent = "No applications received yet.";
            return;
        }

        container.innerHTML = applications.map(app => `
            <div class="job-card">
                <h3>${escapeHTML(app.job_title || "Job application")}</h3>
                <p>Application ID: ${app.id}</p>
                <p>Applicant: ${escapeHTML(app.applicant_name || "Applicant")}</p>
                <p>Email: ${escapeHTML(app.applicant_email || "Not provided")}</p>
                <p>Current status: <strong>${escapeHTML(app.status)}</strong></p>

                <label for="status-${app.id}">Update status:</label>
                <select id="status-${app.id}">
                    <option value="Shortlisted">Shortlisted</option>
                    <option value="Accepted">Accepted</option>
                    <option value="Rejected">Rejected</option>
                </select>

                <button onclick="updateStatus(${app.id})">Save Status</button>
            </div>
        `).join("");
    } catch (error) {
        container.textContent = error.message;
    }
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;",
        '"': "&quot;", "'": "&#39;"
    })[char]);
}

async function updateStatus(id) {
    const status = document.getElementById(`status-${id}`).value;

    try {
        const response = await fetch(
            `${API_URL}/employer/applications/${id}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ status })
            }
        );

        const result = await response.json();

        if (!response.ok) {
            alert(result.detail || "Status update failed.");
            return;
        }

        alert("Application status updated!");
        loadEmployerApplications();
    } catch {
        alert("Could not connect to the server.");
    }
}

loadEmployerApplications();
