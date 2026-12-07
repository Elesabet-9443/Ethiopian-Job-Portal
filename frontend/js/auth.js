
document.addEventListener("DOMContentLoaded", function () {

    const USERS_KEY = "ethioJobUsers";
    const SESSION_KEY = "ethioJobCurrentUser";

    function getUsers() {
        try {
            return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
        } catch {
            return [];
        }
    }

    function saveUsers(users) {
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
    }

    function showMessage(element, message, color) {
        if (element) {
            element.textContent = message;
            element.style.color = color;
        }
    }

    async function hashPassword(password, email) {
        const data = new TextEncoder().encode(
            email.toLowerCase() + ":" + password
        );

        const hash = await crypto.subtle.digest("SHA-256", data);

        return Array.from(new Uint8Array(hash))
            .map(byte => byte.toString(16).padStart(2, "0"))
            .join("");
    }

    // =========================
    // USER REGISTRATION
    // =========================

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {
        registerForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const fullName =
                document.getElementById("fullName").value.trim();

            const email =
                document.getElementById("registerEmail").value.trim().toLowerCase();

            const phone =
                document.getElementById("phone").value.trim();

            const role =
                document.getElementById("userRole").value;

            const password =
                document.getElementById("registerPassword").value;

            const confirmPassword =
                document.getElementById("confirmPassword").value;

            const message =
                document.getElementById("registerMessage");

            if (!fullName || !email || !phone || !role || !password) {
                showMessage(message, "Please complete all required fields.", "red");
                return;
            }

            if (password.length < 8) {
                showMessage(message, "Password must contain at least 8 characters.", "red");
                return;
            }

            if (password !== confirmPassword) {
                showMessage(message, "Passwords do not match.", "red");
                return;
            }

            const users = getUsers();

            const existingUser = users.find(
                user => user.email === email
            );

            if (existingUser) {
                showMessage(message, "This email is already registered.", "red");
                return;
            }

            try {
                const passwordHash = await hashPassword(password, email);

                const newUser = {
                    id: Date.now().toString(),
                    fullName: fullName,
                    email: email,
                    phone: phone,
                    role: role,
                    passwordHash: passwordHash
                };

                users.push(newUser);
                saveUsers(users);

                showMessage(
                    message,
                    "Registration successful! Redirecting to login...",
                    "green"
                );

                registerForm.reset();

                setTimeout(() => {
                    window.location.href = "login.html";
                }, 1000);

            } catch (error) {
                console.error(error);
                showMessage(
                    message,
                    "Registration failed. Please use Live Server and try again.",
                    "red"
                );
            }
        });
    }

    // =========================
    // USER LOGIN
    // =========================

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        loginForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            const email =
                document.getElementById("loginEmail").value.trim().toLowerCase();

            const password =
                document.getElementById("loginPassword").value;

            const message =
                document.getElementById("loginMessage");

            if (!email || !password) {
                showMessage(message, "Enter your email and password.", "red");
                return;
            }

            try {
                const users = getUsers();

                const user = users.find(
                    account => account.email === email
                );

                if (!user) {
                    showMessage(message, "Account not found. Please register first.", "red");
                    return;
                }

                const passwordHash = await hashPassword(password, email);

                if (passwordHash !== user.passwordHash) {
                    showMessage(message, "Incorrect email or password.", "red");
                    return;
                }

                // Save the current user's profile without the password hash.
                const currentUser = {
                    id: user.id,
                    fullName: user.fullName,
                    email: user.email,
                    phone: user.phone,
                    role: user.role
                };

                localStorage.setItem(
                    SESSION_KEY,
                    JSON.stringify(currentUser)
                );

                // Maintain compatibility with existing dashboards.
                localStorage.setItem(
                    "ethioJobUser",
                    JSON.stringify(currentUser)
                );

                showMessage(message, "Login successful! Redirecting...", "green");

                if (user.role === "employer") {
                    setTimeout(() => {
                        window.location.href = "employer.html";
                    }, 800);
                } else {
                    setTimeout(() => {
                        window.location.href = "dashboard.html";
                    }, 800);
                }

            } catch (error) {
                console.error(error);
                showMessage(
                    message,
                    "Login failed. Please try again using Live Server.",
                    "red"
                );
            }
        });
    }

});
