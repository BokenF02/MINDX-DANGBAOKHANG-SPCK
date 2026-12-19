// ================================
// WISHLIST.JS — Sản phẩm yêu thích (localStorage["wishlist"])
// ================================

function getWishlist() {
    var data = KF.read(KF.KEYS.wishlist, []);
    if (!Array.isArray(data)) return [];
    return data.map(Number).filter(function (id) { return !isNaN(id); });
}

function saveWishlist(ids) {
    KF.write(KF.KEYS.wishlist, ids);
}

function isWished(id) {
    return getWishlist().indexOf(Number(id)) !== -1;
}

// Bật/tắt yêu thích, trả về true nếu sản phẩm đang được thích
function toggleWishlist(id) {
    id = Number(id);
    var ids = getWishlist();
    var index = ids.indexOf(id);

    if (index === -1) ids.push(id);
    else ids.splice(index, 1);

    saveWishlist(ids);
    return index === -1;
}

function removeFromWishlist(id) {
    saveWishlist(getWishlist().filter(function (item) { return item !== Number(id); }));
}

function countWishlist() {
    return getWishlist().length;
}

// ---------- Trang yeu-thich.html ----------
async function renderWishlistPage() {
    const grid = document.getElementById("wishlistGrid");
    if (!grid) return;

    const emptyEl = document.getElementById("wishlistEmpty");
    const countEl = document.getElementById("wishlistCount");
    const ids = getWishlist();

    if (countEl) countEl.textContent = ids.length ? "(" + ids.length + " sản phẩm)" : "";

    if (ids.length === 0) {
        grid.innerHTML = "";
        if (emptyEl) emptyEl.hidden = false;
        return;
    }

    if (emptyEl) emptyEl.hidden = true;

    try {
        const products = await KF.loadProducts();
        const wished = ids
            .map(function (id) {
                return products.find(function (product) { return product.id === id; });
            })
            .filter(Boolean);

        if (wished.length === 0) {
            grid.innerHTML = "";
            if (emptyEl) emptyEl.hidden = false;
            return;
        }

        grid.innerHTML = wished.map(function (product) { return KF.createProductCard(product); }).join("");
        if (typeof initHearts === "function") initHearts();
    } catch (error) {
        console.error("Lỗi tải danh sách yêu thích:", error);
        grid.innerHTML = '<p class="text-center">Không tải được danh sách sản phẩm.</p>';
    }
}

function initWishlistPage() {
    const grid = document.getElementById("wishlistGrid");
    if (!grid) return;

    renderWishlistPage();
    // Bấm tim để bỏ yêu thích → render lại danh sách
    grid.addEventListener("click", function (event) {
        if (event.target.closest(".kf-product-heart")) renderWishlistPage();
    });
}

document.addEventListener("DOMContentLoaded", initWishlistPage);
