
const API_URL = "http://127.0.0.1:8000";
const token = localStorage.getItem("token");

async function loadApplications() {
    const container = document.getElementById("applications");

    if (!token) {
        container.textContent = "Please login first.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/my-applications`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!response.ok) {
            throw new Error("Unable to load applications.");
        }

        const applications = await response.json();

        if (!applications.length) {
            container.textContent = "No applications found.";
            return;
        }

        container.innerHTML = applications.map(app => `
            <div class="job-card">
                <h3>${escapeHTML(app.job_title || "Job application")}</h3>
                <p>Application ID: ${app.id}</p>
                <p>Status: ${escapeHTML(app.status)}</p>
                <p>Applied: ${app.applied_at || "N/A"}</p>
                <label>Upload CV:</label>
                <input type="file" id="cv-${app.id}" accept=".pdf,.doc,.docx">
                <button onclick="uploadCV(${app.id})">Upload CV</button>
                <button onclick="downloadCV(${app.id})">Download CV</button>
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

async function uploadCV(id) {
    const fileInput = document.getElementById(`cv-${id}`);
    const file = fileInput.files[0];

    if (!file) {
        alert("Choose a CV first.");
        return;
    }

    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(
        `${API_URL}/applications/${id}/cv`,
        {
            method: "POST",
            headers: { "Authorization": `Bearer ${token}` },
            body: formData
        }
    );

    const result = await response.json();
    alert(response.ok ? "CV uploaded successfully!" : JSON.stringify(result));
}

async function downloadCV(id) {
    const response = await fetch(
        `${API_URL}/applications/${id}/cv`,
        { headers: { "Authorization": `Bearer ${token}` } }
    );

    if (!response.ok) {
        alert("CV could not be downloaded.");
        return;
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "my-cv";
    link.click();
    URL.revokeObjectURL(url);
}

loadApplications();
