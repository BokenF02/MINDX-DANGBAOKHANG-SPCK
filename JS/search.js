// ================================
// SEARCH.JS — Trang tìm kiếm sản phẩm (search.html?q=...)
// ================================

(function () {
    let allItems = [];
    const query = (new URLSearchParams(window.location.search).get("q") || "").trim();
    const keyword = KF.normalize(query);

    function render() {
        const grid = document.getElementById("searchGrid");
        const empty = document.getElementById("searchEmpty");
        if (!grid) return;

        const matched = allItems.filter(function (product) {
            if (!keyword) return true;
            const text = [product.name, product.brand, product.description, product.field, product.position, product.style].join(" ");
            return KF.normalize(text).indexOf(keyword) !== -1;
        });

        const shown = matched.filter(KF.matchesFilters);

        if (shown.length === 0) {
            grid.innerHTML = "";
            if (empty) {
                empty.hidden = false;
                empty.textContent = keyword
                    ? 'Không tìm thấy sản phẩm nào cho từ khóa "' + query + '".'
                    : "Không có sản phẩm phù hợp với bộ lọc.";
            }
        } else {
            if (empty) empty.hidden = true;
            grid.innerHTML = shown.map(function (product) {
                return KF.createProductCard(product);
            }).join("");
            if (typeof initHearts === "function") initHearts();
        }

        KF.reportResults(shown.length, allItems.length);

        const info = document.getElementById("searchInfo");
        if (info) {
            info.textContent = keyword
                ? 'Tìm thấy ' + matched.length + ' sản phẩm cho "' + query + '"'
                : "Tất cả " + shown.length + " sản phẩm";
        }
    }

    async function initSearch() {
        const grid = document.getElementById("searchGrid");
        if (!grid) return;

        const title = document.getElementById("searchTitle");
        if (title) title.textContent = keyword ? 'Kết quả tìm kiếm: "' + query + '"' : "Tất cả sản phẩm";
        document.title = (keyword ? 'Tìm "' + query + '"' : "Tất cả sản phẩm") + " – Khang Football";

        try {
            allItems = await KF.loadProducts();
            render();
            document.addEventListener("kf:filterchange", render);
        } catch (error) {
            console.error("Lỗi tải sản phẩm:", error);
            grid.innerHTML = '<p class="text-center">Không tải được danh sách sản phẩm.</p>';
        }
    }

    document.addEventListener("DOMContentLoaded", initSearch);
})();
