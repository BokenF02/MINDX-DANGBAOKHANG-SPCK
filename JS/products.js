// ================================
// PRODUCTS.JS — Tải và hiển thị danh sách sản phẩm cho trang chủ
// ================================

async function loadFeaturedProducts() {
    const container = document.getElementById("featuredProducts");
    if (!container) return;

    try {
        const products = await KF.loadProducts();

        // Hiển thị sản phẩm nổi bật + thêm 1 hàng 3 sản phẩm tiếp theo
        const featured = products.filter(function (product) { return product.featured; });
        const base = featured.length ? featured : products.slice(0, 4);
        const extra = products.filter(function (product) { return base.indexOf(product) === -1; }).slice(0, 3);
        const list = base.concat(extra);

        container.innerHTML = list.map(function (product) {
            return KF.createProductCard(product);
        }).join("");
        if (typeof initHearts === "function") initHearts();
    } catch (error) {
        console.error("Lỗi tải sản phẩm:", error);
        container.innerHTML = '<p class="text-center">Không tải được danh sách sản phẩm.</p>';
    }
}

document.addEventListener("DOMContentLoaded", loadFeaturedProducts);
