// ================================
// PRODUCTS.JS — Tải và hiển thị danh sách sản phẩm cho trang chủ
// ================================

async function loadFeaturedProducts() {
    const container = document.getElementById("featuredProducts");
    if (!container) return;

    try {
        const products = await KF.loadProducts();

        // Render toàn bộ danh sách sản phẩm bằng map() (nhiệm vụ 10.4)
        container.innerHTML = products.map(function (product) {
            return KF.createProductCard(product);
        }).join("");
        if (typeof initHearts === "function") initHearts();
    } catch (error) {
        console.error("Lỗi tải sản phẩm:", error);
        container.innerHTML = '<p class="text-center">Không tải được danh sách sản phẩm.</p>';
    }
}

document.addEventListener("DOMContentLoaded", loadFeaturedProducts);
