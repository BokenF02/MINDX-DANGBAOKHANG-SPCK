// Nạp navbar, filter, footer dùng chung từ thư mục components/
(function () {
    // depth: đếm số thư mục con để biết phải thêm ../ vào đường dẫn fetch
    // Trang ở thư mục con (vd: news/) cần tiền tố "../"
    var depth = window.location.pathname.split("/").length - 2;
    var prefix = depth > 0 ? "../".repeat(depth) : "";

    // load: fetch file HTML từ components/ rồi chèn vào thẻ #id; gọi callback khi xong
    function load(id, file, callback) {
        var el = document.getElementById(id);
        if (!el) return;
        fetch(prefix + "components/" + file)
            .then(function (res) {
                if (!res.ok) throw new Error("HTTP " + res.status);
                return res.text();
            })
            .then(function (html) {
                el.innerHTML = html;
                if (callback) callback();
            })
            .catch(function (err) {
                console.error("Không load được " + file + ":", err);
            });
    }

    // currentPage: lấy tên file hiện tại (vd: index.html) để highlight menu và redirect
    function currentPage() {
        var parts = window.location.pathname.split("/");
        return parts[parts.length - 1] || "index.html";
    }

    // Đánh dấu link menu trùng với trang đang mở
    function highlightActivePage() {
        var page = currentPage();
        document.querySelectorAll("#site-navbar [data-page]").forEach(function (link) {
            if (link.getAttribute("data-page") + ".html" === page) link.classList.add("active");
        });
    }

    // Hiện số lượng sản phẩm trong giỏ trên nút giỏ hàng
    function updateCartCount() {
        var el = document.getElementById("cartCount");
        if (!el) return;
        var count = KF.cartCount();
        el.textContent = count;
        el.hidden = count === 0;
    }

    // Khu vực tài khoản trên navbar: đăng nhập/đăng ký hoặc tên + đăng xuất
    function renderAuthArea() {
        var area = document.getElementById("authArea");
        if (!area) return;

        var user = KF.getCurrentUser();
        if (user) {
            area.innerHTML =
                '<span class="navbar-user">Xin chào, ' + KF.escapeHtml(user.name) + "</span>" +
                '<button type="button" class="btn btn-login" id="logoutBtn">Đăng xuất</button>';
            area.querySelector("#logoutBtn").addEventListener("click", function () {
                KF.logout();
                KF.showToast("Đã đăng xuất.", "success");
                renderAuthArea();
                setTimeout(function () { window.location.reload(); }, 700);
            });
            return;
        }

        var here = currentPage() + window.location.search;
        area.innerHTML =
            '<a href="' + prefix + "lg-su.html?redirect=" + encodeURIComponent(here) + '" class="btn btn-login">Đăng nhập</a>' +
            '<a href="' + prefix + 'lg-su.html" class="btn btn-signup">Đăng ký</a>';
    }

    load("site-navbar", "navbar.html?v=4", function () {
        highlightActivePage();
        renderAuthArea();
        if (typeof initDarkMode === "function") initDarkMode();
    });
    load("site-filter", "filter.html?v=10", function () {
        // Đặt bộ lọc bên trái danh sách sản phẩm (khối dính khi cuộn)
        var filterEl = document.getElementById("site-filter");
        var grid = document.querySelector("#featuredProducts, #searchGrid, #catalogGrid, #wishlistGrid");
        if (filterEl && grid) {
            var wrapper = document.createElement("div");
            wrapper.className = "kf-product-layout";
            grid.parentNode.insertBefore(wrapper, grid);
            wrapper.appendChild(filterEl);
            wrapper.appendChild(grid);
        }
        if (typeof initFilter === "function") initFilter();
    });
    load("site-footer", "footer.html?v=3", function () {
        updateCartCount();
        document.addEventListener("kf:cart", updateCartCount);
    });
})();
