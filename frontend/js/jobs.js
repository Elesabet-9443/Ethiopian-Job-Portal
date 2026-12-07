
document.addEventListener("DOMContentLoaded", function () {

    const jobsKey = "ethioJobPostedJobs";

    // Find the container holding the existing sample job cards.
    const firstSampleJob = document.querySelector(".job-card");

    const jobsContainer =
        document.getElementById("jobsContainer") ||
        document.querySelector(".jobs-grid") ||
        (firstSampleJob ? firstSampleJob.parentElement : null);

    // Read employer-posted jobs safely.
    function getPostedJobs() {
        try {
            return JSON.parse(localStorage.getItem(jobsKey) || "[]");
        } catch (error) {
            console.error("Could not read posted jobs:", error);
            return [];
        }
    }

    // Create a text element safely.
    function createTextElement(tag, text, className) {
        const element = document.createElement(tag);
        element.textContent = text || "";
        if (className) element.className = className;
        return element;
    }

    // Add employer-posted jobs to the existing listings.
    function displayEmployerJobs() {
        if (!jobsContainer) {
            console.error("Job listings container was not found.");
            return;
        }

        // Remove previously generated cards before rendering again.
        jobsContainer.querySelectorAll(".employer-job").forEach(card => {
            card.remove();
        });

        const postedJobs = getPostedJobs();

        const approvedJobs = postedJobs.filter(job =>
            String(job.status || "").toLowerCase() === "active"
        );

        approvedJobs.forEach(job => {
            const card = document.createElement("article");
            card.className = "job-card employer-job";

            card.dataset.title = job.title || "";
            card.dataset.company = job.company || "";
            card.dataset.location = job.location || "";
            card.dataset.category = job.category || "";

            const title = createTextElement("h3", job.title || "Untitled Job");
            const company = createTextElement("p", job.company || "Company not provided");
            const location = createTextElement("p", "Location: " + (job.location || "Not specified"));
            const category = createTextElement("p", "Category: " + (job.category || "Other"));
            const type = createTextElement("p", "Job Type: " + (job.type || "Not specified"));
            const salary = createTextElement("p", "Salary: " + (job.salary || "Not specified"));

            const detailsLink = document.createElement("a");
            detailsLink.className = "apply-btn";
            detailsLink.textContent = "View Details";

            detailsLink.href =
                "job-details.html?job=posted-" +
                encodeURIComponent(String(job.id));

            card.appendChild(title);
            card.appendChild(company);
            card.appendChild(location);
            card.appendChild(category);
            card.appendChild(type);
            card.appendChild(salary);
            card.appendChild(detailsLink);

            jobsContainer.appendChild(card);
        });
    }

    // Filter both sample jobs and employer-posted jobs.
    function filterJobs() {
        const keywordInput = document.getElementById("keyword");
        const locationInput = document.getElementById("location");
        const categoryInput = document.getElementById("category");

        if (!keywordInput || !locationInput || !categoryInput) {
            console.error("One or more job filter fields are missing.");
            return;
        }

        const keyword = keywordInput.value.toLowerCase().trim();
        const location = locationInput.value.toLowerCase().trim();
        const category = categoryInput.value.toLowerCase().trim();

        const jobs = document.querySelectorAll(".job-card");

        let count = 0;

        jobs.forEach(function (job) {
            const title = (job.dataset.title || "").toLowerCase();
            const company = (job.dataset.company || "").toLowerCase();
            const jobLocation = (job.dataset.location || "").toLowerCase();
            const jobCategory = (job.dataset.category || "").toLowerCase();

            const matchesKeyword =
                keyword === "" ||
                title.includes(keyword) ||
                company.includes(keyword);

            const matchesLocation =
                location === "" ||
                jobLocation === location;

            const matchesCategory =
                category === "" ||
                jobCategory === category;

            if (matchesKeyword && matchesLocation && matchesCategory) {
                job.style.display = "block";
                count++;
            } else {
                job.style.display = "none";
            }
        });

        const jobCount = document.getElementById("jobCount");
        const noResults = document.getElementById("noResults");

        if (jobCount) {
            jobCount.textContent =
                count + (count === 1 ? " job found" : " jobs found");
        }

        if (noResults) {
            noResults.hidden = count !== 0;
        }
    }

    // Read search information passed from the homepage.
    const params = new URLSearchParams(window.location.search);

    const keywordInput = document.getElementById("keyword");
    const locationInput = document.getElementById("location");

    if (keywordInput) {
        keywordInput.value = params.get("keyword") || "";
    }

    const requestedLocation =
        (params.get("location") || "").toLowerCase().trim();

    if (locationInput && requestedLocation) {
        for (const option of locationInput.options) {
            if (
                option.value &&
                (
                    option.value.toLowerCase() === requestedLocation ||
                    option.value.toLowerCase().includes(requestedLocation)
                )
            ) {
                locationInput.value = option.value;
                break;
            }
        }
    }

    // Update listings whenever filters change.
    ["keyword", "location", "category"].forEach(id => {
        const field = document.getElementById(id);

        if (field) {
            field.addEventListener("input", filterJobs);
            field.addEventListener("change", filterJobs);
        }
    });

    displayEmployerJobs();
    filterJobs();
});
