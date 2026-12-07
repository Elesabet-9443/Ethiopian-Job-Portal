
function searchJobs() {

    const keyword = document
        .getElementById("jobSearch")
        .value.trim();

    const location = document
        .getElementById("locationSearch")
        .value.trim();

    const params = new URLSearchParams();

    if (keyword) {
        params.set("keyword", keyword);
    }

    if (location) {
        params.set("location", location);
    }

    window.location.href = "jobs.html?" + params.toString();
}
