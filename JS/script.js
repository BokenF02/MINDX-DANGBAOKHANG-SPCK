// ================================
// SCRIPT.JS — Bộ lọc, Dark mode, thả tim, thêm giỏ, tìm kiếm, đăng ký nhận ưu đãi
// ================================

// ---------- Bộ lọc sản phẩm (panel trượt) ----------
function initFilter() {
    var filterBtn = document.getElementById("filterBtn");
    var filterPanel = document.getElementById("filterPanel");
    if (!filterBtn || !filterPanel || filterBtn.dataset.ready) return;
    filterBtn.dataset.ready = "1";

    var submenuPanel = document.getElementById("submenuPanel");
    var submenuTitle = document.getElementById("submenuTitle");
    var submenuOptions = document.getElementById("submenuOptions");
    var clearBtn = document.getElementById("clearFilter");
    var currentGroup = null;

    filterBtn.addEventListener("click", function () {
        filterPanel.classList.toggle("active");
    });

    function renderSubmenu(group) {
        var config = KF.FILTER_GROUPS[group];
        if (!config) return;

        submenuTitle.textContent = config.title;
        submenuOptions.innerHTML = config.options.map(function (option) {
            var checked = KF.filters[group].indexOf(option.value) !== -1 ? " checked" : "";
            return '<label class="filter-option"><input type="checkbox" value="' + KF.escapeHtml(option.value) + '"' + checked + '><span>' + KF.escapeHtml(option.label) + "</span></label>";
        }).join("");
        submenuPanel.classList.add("active");
    }

    function showSubmenu(group) {
        if (currentGroup === group && submenuPanel.classList.contains("active")) {
            submenuPanel.classList.remove("active");
            currentGroup = null;
            return;
        }
        currentGroup = group;
        renderSubmenu(group);
    }

    Object.keys(KF.FILTER_GROUPS).forEach(function (group) {
        var btn = document.getElementById(group + "Btn");
        if (btn) btn.addEventListener("click", function () { showSubmenu(group); });
    });

    submenuOptions.addEventListener("change", function (event) {
        var checkbox = event.target;
        if (checkbox.type !== "checkbox" || !currentGroup) return;
        KF.toggleFilter(currentGroup, checkbox.value, checkbox.checked);
    });

    if (clearBtn) clearBtn.addEventListener("click", function () {
        KF.clearFilters();
        if (currentGroup) renderSubmenu(currentGroup);
    });

    document.addEventListener("kf:filterchange", KF.updateFilterCount);
    KF.updateFilterCount();
}
initFilter();

// ---------- Dark mode ----------
if (localStorage.getItem("theme") === "dark") {
    document.body.classList.add("dark-mode");
}

function updateDarkModeButton(btn) {
    if (!btn) return;
    var isDark = document.body.classList.contains("dark-mode");
    btn.innerHTML = isDark
        ? '<i class="fa-solid fa-sun"></i><span>Light</span>'
        : '<i class="fa-solid fa-moon"></i><span>Dark</span>';
}

function initDarkMode() {
    var btn = document.getElementById("darkModeBtn");
    if (!btn || btn.dataset.ready) return;
    btn.dataset.ready = "1";

    updateDarkModeButton(btn);
    btn.addEventListener("click", function () {
        document.body.classList.toggle("dark-mode");
        var isDark = document.body.classList.contains("dark-mode");
        localStorage.setItem("theme", isDark ? "dark" : "light");
        updateDarkModeButton(btn);
    });
}
initDarkMode();

// ---------- Nút thả tim ----------
function setHeartLiked(heartBtn, liked) {
    heartBtn.classList.toggle("liked", liked);
    var icon = heartBtn.querySelector("i");
    if (!icon) return;
    icon.classList.toggle("fa-regular", !liked);
    icon.classList.toggle("fa-solid", liked);
}

function initHearts() {
    document.querySelectorAll(".kf-product-heart:not(.heart-ready)").forEach(function (heartBtn) {
        heartBtn.classList.add("heart-ready");
        var productId = heartBtn.dataset.productId;
        if (!productId) return;

        if (typeof isWished === "function") setHeartLiked(heartBtn, isWished(productId));

        heartBtn.addEventListener("click", function () {
            if (typeof toggleWishlist !== "function") return;
            var liked = toggleWishlist(productId);
            setHeartLiked(heartBtn, liked);
            KF.showToast(liked ? "Đã thêm vào yêu thích!" : "Đã bỏ khỏi yêu thích.", "success");
        });
    });
}
initHearts();

// ---------- Nút "Thêm vào giỏ" trên thẻ sản phẩm (mọi trang) ----------
async function addProductToCart(productId) {
    try {
        const product = await KF.getProductById(productId);
        if (!product) {
            KF.showToast("Không tìm thấy sản phẩm.", "error");
            return;
        }
        KF.addToCart(product, (product.sizes && product.sizes[0]) || "Free", 1);
        KF.showToast('Đã thêm "' + product.name + '" vào giỏ hàng!', "success");
    } catch (error) {
        KF.showToast("Không tải được dữ liệu sản phẩm.", "error");
    }
}

document.addEventListener("click", function (event) {
    var btn = event.target.closest("[data-add-cart]");
    if (!btn) return;
    event.preventDefault();
    addProductToCart(btn.dataset.addCart);
});

// ---------- Tìm kiếm trên navbar ----------
document.addEventListener("submit", function (event) {
    if (event.target.id !== "searchForm") return;
    event.preventDefault();

    var input = document.getElementById("searchInput");
    var keyword = input ? input.value.trim() : "";
    if (!keyword) {
        if (input) input.focus();
        return;
    }
    window.location.href = "./search.html?q=" + encodeURIComponent(keyword);
});

// ---------- Form đăng ký nhận ưu đãi (trang chủ) ----------
function initNewsletter() {
    var form = document.getElementById("newsletterForm");
    if (!form) return;

    var input = document.getElementById("newsletterEmail");
    var msg = document.getElementById("newsletterMsg");

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        var email = input.value.trim().toLowerCase();

        if (!KF.isValidEmail(email)) {
            msg.textContent = "Email không hợp lệ (ví dụ: ten@gmail.com).";
            msg.className = "newsletter-msg error";
            input.focus();
            return;
        }

        var list = KF.read(KF.KEYS.subscribers, []);
        if (!Array.isArray(list)) list = [];

        if (list.indexOf(email) !== -1) {
            msg.textContent = "Email này đã đăng ký nhận ưu đãi.";
            msg.className = "newsletter-msg error";
            return;
        }

        list.push(email);
        KF.write(KF.KEYS.subscribers, list);
        msg.textContent = "Đăng ký thành công! Ưu đãi sẽ được gửi tới " + email + ".";
        msg.className = "newsletter-msg success";
        form.reset();
    });
}
initNewsletter();
