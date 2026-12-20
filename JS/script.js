// ================================
// SCRIPT.JS — Bộ lọc, Dark mode, thả tim, thêm giỏ, tìm kiếm, đăng ký nhận ưu đãi
// ================================

// ---------- Bộ lọc sản phẩm (form theo TalentMatch, chủ đề bóng đá) ----------
// initFilter: render toàn bộ bộ lọc (chips + giá) và gắn sự kiện click/input
function initFilter() {
    var filterCard = document.getElementById("filterCard");
    if (!filterCard || filterCard.dataset.ready) return;
    filterCard.dataset.ready = "1";
    // Đảm bảo khối lọc luôn thon gọn, không rộng full màn hình
    filterCard.style.width = "260px";
    filterCard.style.maxWidth = "260px";
    if (filterCard.parentElement) {
        filterCard.parentElement.style.width = "260px";
        filterCard.parentElement.style.maxWidth = "260px";
        filterCard.parentElement.style.margin = "0";
    }

    var sectionsEl = document.getElementById("filterSections");
    var clearBtn = document.getElementById("clearFilter");
    var priceMin = document.getElementById("priceMin");
    var priceMax = document.getElementById("priceMax");
    var sliderMin = document.getElementById("priceSliderMin");
    var sliderMax = document.getElementById("priceSliderMax");
    var MAXP = 7000000;

    // renderSections: tạo HTML chips cho từng nhóm FILTER_GROUPS, đánh dấu active theo filters
    function renderSections() {
        if (!sectionsEl) return;
        var html = "";
        Object.keys(KF.FILTER_GROUPS).forEach(function (group) {
            var config = KF.FILTER_GROUPS[group];
            html += '<div class="filter-section">';
            html += '<h4 class="filter-section-title">' + KF.escapeHtml(config.title) + '</h4>';
            html += '<div class="filter-chips">';
            config.options.forEach(function (option) {
                var active = (KF.filters[group] || []).indexOf(option.value) !== -1;
                html += '<button type="button" class="filter-chip' + (active ? ' active' : '') + '" data-group="' + KF.escapeHtml(group) + '" data-value="' + KF.escapeHtml(option.value) + '">' + KF.escapeHtml(option.label) + '</button>';
            });
            html += '</div></div>';
        });
        sectionsEl.innerHTML = html;
    }

    if (sectionsEl) {
        sectionsEl.addEventListener("click", function (event) {
            var chip = event.target.closest(".filter-chip");
            if (!chip) return;
            var group = chip.dataset.group;
            var value = chip.dataset.value;
            var checked = !chip.classList.contains("active");
            chip.classList.toggle("active", checked);
            KF.toggleFilter(group, value, checked);
        });
    }

    // syncPriceInputs: đồng bộ input Min/Max và 2 slider với filters.priceMin/priceMax
    function syncPriceInputs() {
        if (priceMin) priceMin.value = KF.filters.priceMin != null ? KF.filters.priceMin : "";
        if (priceMax) priceMax.value = KF.filters.priceMax != null ? KF.filters.priceMax : "";
        if (sliderMin) sliderMin.value = KF.filters.priceMin != null ? KF.filters.priceMin : 0;
        if (sliderMax) sliderMax.value = KF.filters.priceMax != null ? KF.filters.priceMax : MAXP;
    }

    // setPrice: gọi KF.setPriceRange rồi đồng bộ lại UI
    function setPrice(min, max) {
        KF.setPriceRange(min === "" ? null : min, max === "" ? null : max);
        syncPriceInputs();
    }

    if (priceMin) priceMin.addEventListener("change", function () { setPrice(priceMin.value, priceMax.value); });
    if (priceMax) priceMax.addEventListener("change", function () { setPrice(priceMin.value, priceMax.value); });
    if (sliderMin) sliderMin.addEventListener("input", function () {
        var v = Number(sliderMin.value);
        if (KF.filters.priceMax != null && v > KF.filters.priceMax) v = KF.filters.priceMax;
        sliderMin.value = v;
        setPrice(String(v), priceMax.value);
    });
    if (sliderMax) sliderMax.addEventListener("input", function () {
        var v = Number(sliderMax.value);
        if (KF.filters.priceMin != null && v < KF.filters.priceMin) v = KF.filters.priceMin;
        sliderMax.value = v;
        setPrice(priceMin.value, String(v));
    });

    if (clearBtn) clearBtn.addEventListener("click", function () {
        KF.clearFilters();
        renderSections();
        syncPriceInputs();
    });

    document.addEventListener("kf:filterchange", function () {
        if (typeof KF.updateFilterCount === "function") KF.updateFilterCount();
    });

    renderSections();
    syncPriceInputs();
    if (typeof KF.updateFilterCount === "function") KF.updateFilterCount();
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
// addProductToCart: lấy SP theo id rồi thêm vào giỏ (size đầu tiên, qty 1)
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
