// ================================
// CATALOG.JS — Danh sách sản phẩm cho các trang thương hiệu / loại giày / phụ kiện
// Dữ liệu lấy từ ./data/products.json theo trường "collections", trang chọn mục qua <body data-catalog="...">
// ================================

(function () {
    let allItems = [];

    function render() {
        const grid = document.getElementById("catalogGrid");
        if (!grid) return;

        const shown = allItems.filter(KF.matchesFilters);

        if (shown.length === 0) {
            grid.innerHTML = '<p class="text-center">' +
                (allItems.length ? "Không có sản phẩm phù hợp với bộ lọc." : "Không có dữ liệu sản phẩm.") +
                "</p>";
        } else {
            grid.innerHTML = shown.map(function (item) {
                return KF.createProductCard(item, { col: "col-12 col-sm-6 col-lg-4" });
            }).join("");
            if (typeof initHearts === "function") initHearts();
        }

        KF.reportResults(shown.length, allItems.length);
    }

    async function renderCatalog() {
        const grid = document.getElementById("catalogGrid");
        const key = document.body.dataset.catalog;
        if (!grid || !key) return;

        try {
            const products = await KF.loadProducts();
            allItems = products.filter(function (product) {
                return Array.isArray(product.collections) && product.collections.indexOf(key) !== -1;
            });
            render();
            document.addEventListener("kf:filterchange", render);
        } catch (error) {
            console.error("Lỗi tải danh sách sản phẩm:", error);
            grid.innerHTML = '<p class="text-center">Không tải được danh sách sản phẩm.</p>';
        }
    }

    document.addEventListener("DOMContentLoaded", renderCatalog);
})();
