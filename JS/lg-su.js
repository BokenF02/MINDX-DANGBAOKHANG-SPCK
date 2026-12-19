// ================================
// LG-SU.JS — Chuyển form, đăng ký, đăng nhập (lg-su.html)
// ================================

const container = document.getElementById("container");
const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const registerMsg = document.getElementById("registerMsg");
const loginMsg = document.getElementById("loginMsg");

document.getElementById("register").addEventListener("click", function () {
    container.classList.add("active");
});
document.getElementById("login").addEventListener("click", function () {
    container.classList.remove("active");
});

function showMsg(el, text, type) {
    el.textContent = text;
    el.className = "form-msg " + type;
}

function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const error = document.getElementById(inputId + "Err");
    if (error) error.textContent = message || "";
    if (input) input.classList.toggle("invalid", Boolean(message));
}

function clearFormErrors(form, generalMsg) {
    form.querySelectorAll("input").forEach(function (input) {
        input.classList.remove("invalid");
    });
    form.querySelectorAll(".field-error").forEach(function (error) {
        error.textContent = "";
    });
    showMsg(generalMsg, "", "");
}

// Gõ lại thì xóa lỗi của ô đang nhập
container.querySelectorAll("input").forEach(function (input) {
    input.addEventListener("input", function () {
        const error = document.getElementById(input.id + "Err");
        if (error) error.textContent = "";
        input.classList.remove("invalid");
    });
});

// ---------- ĐĂNG KÝ ----------
registerForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearFormErrors(registerForm, registerMsg);

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;
    const confirm = document.getElementById("registerConfirm").value;

    let valid = true;
    if (name.length < 2) {
        setFieldError("registerName", "Vui lòng nhập họ tên (ít nhất 2 ký tự).");
        valid = false;
    }
    if (!KF.isValidEmail(email)) {
        setFieldError("registerEmail", "Email không hợp lệ (ví dụ: ten@gmail.com).");
        valid = false;
    }
    if (password.length < 6 || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        setFieldError("registerPassword", "Mật khẩu phải có ít nhất 6 ký tự, gồm chữ và số.");
        valid = false;
    }
    if (password !== confirm) {
        setFieldError("registerConfirm", "Mật khẩu nhập lại không khớp.");
        valid = false;
    }
    if (!valid) return;

    const users = KF.getUsers();
    if (users.some(function (user) { return user.email === email; })) {
        setFieldError("registerEmail", "Email này đã được đăng ký.");
        return;
    }

    users.push({ name: name, email: email, password: password });
    KF.saveUsers(users);

    showMsg(registerMsg, "Đăng ký thành công! Mời bạn đăng nhập.", "success");
    registerForm.reset();
    setTimeout(function () {
        container.classList.remove("active");
        document.getElementById("loginEmail").value = email;
        document.getElementById("loginPassword").focus();
    }, 1200);
});

// ---------- ĐĂNG NHẬP ----------
loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    clearFormErrors(loginForm, loginMsg);

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    let valid = true;
    if (!email) {
        setFieldError("loginEmail", "Vui lòng nhập email.");
        valid = false;
    } else if (!KF.isValidEmail(email)) {
        setFieldError("loginEmail", "Email không hợp lệ.");
        valid = false;
    }
    if (!password) {
        setFieldError("loginPassword", "Vui lòng nhập mật khẩu.");
        valid = false;
    }
    if (!valid) return;

    const user = KF.getUsers().find(function (entry) {
        return entry.email === email && entry.password === password;
    });

    if (!user) {
        showMsg(loginMsg, "Email hoặc mật khẩu không đúng.", "error");
        return;
    }

    KF.setCurrentUser(user);
    showMsg(loginMsg, "Đăng nhập thành công! Đang chuyển trang...", "success");
    setTimeout(function () {
        window.location.href = KF.getRedirect("index.html");
    }, 600);
});
