// ================================
// PRODUCT-DETAIL.JS — Chi tiết sản phẩm (?id=), thêm giỏ, mua hàng, đánh giá
// ================================

const REVIEWS_KEY = "reviews";

let currentProduct = null;

function getProductId() {
    const id = Number(new URLSearchParams(window.location.search).get("id"));
    return id > 0 ? id : null;
}

function renderProduct(product) {
    document.title = product.name + " – Khang Football";

    const image = document.getElementById("productImage");
    image.src = product.image;
    image.alt = product.name;

    document.getElementById("productName").textContent = product.name;
    document.getElementById("productBrand").textContent = "Thương hiệu: " + product.brand;
    document.getElementById("productPrice").textContent = KF.formatPrice(product.price);
    document.getElementById("productDesc").textContent = product.description;

    document.getElementById("productSpecs").innerHTML = (product.specs || [])
        .map(function (spec) {
            return "<li><strong>" + KF.escapeHtml(spec.label) + ":</strong> " + KF.escapeHtml(spec.value) + "</li>";
        })
        .join("");

    document.getElementById("sizeSelect").innerHTML = (product.sizes || [])
        .map(function (size) {
            return "<option>" + KF.escapeHtml(size) + "</option>";
        })
        .join("");

    document.getElementById("productNote").innerHTML = "<em>" + KF.escapeHtml(product.note) + "</em>";
}

function showProductError() {
    document.getElementById("productDetail").hidden = true;
    document.getElementById("reviewSection").hidden = true;
    document.getElementById("productError").hidden = false;
    document.getElementById("productName").textContent = "";
}

function initBuyButtons() {
    const user = KF.getCurrentUser();
    const sizeSelect = document.getElementById("sizeSelect");

    document.getElementById("loginNote").textContent = user
        ? "Xin chào " + user.name + "!"
        : "Bạn cần đăng nhập để mua hàng.";

    document.getElementById("addCartBtn").addEventListener("click", function () {
        KF.addToCart(currentProduct, sizeSelect.value, 1);
        KF.showToast("Đã thêm vào giỏ hàng: " + currentProduct.name + " – Size " + sizeSelect.value, "success");
    });

    // Nút "Mua (giả lập)": cần đăng nhập, chỉ báo thành công (demo), không tạo đơn thật
    document.getElementById("buyBtn").addEventListener("click", function () {
        const back = "product-detail.html?id=" + currentProduct.id;
        if (!KF.requireAuth("Vui lòng đăng nhập để mua hàng!", back)) return;

        KF.showToast('Đặt mua "' + currentProduct.name + '" thành công (demo)!', "success");
    });
}

// Nút yêu thích trên trang chi tiết (nhiệm vụ 11.5 / 12.1)
function initWishlistButton() {
    const btn = document.getElementById("wishlistBtn");
    if (!btn || typeof toggleWishlist !== "function") return;

    function updateWishlistButton() {
        const liked = isWished(currentProduct.id);
        btn.classList.toggle("liked", liked);
        btn.innerHTML = liked
            ? '<i class="fa-solid fa-heart"></i> Đã yêu thích'
            : '<i class="fa-regular fa-heart"></i> Yêu thích';
        btn.setAttribute("aria-pressed", liked ? "true" : "false");
    }

    updateWishlistButton();
    btn.addEventListener("click", function () {
        const liked = toggleWishlist(currentProduct.id);
        updateWishlistButton();
        KF.showToast(liked ? "Đã thêm vào yêu thích!" : "Đã bỏ khỏi yêu thích.", "success");
    });
}

// ---------- Đánh giá ----------
function getReviews() {
    const list = KF.read(REVIEWS_KEY, []);
    return Array.isArray(list) ? list : [];
}

function saveReviews(list) {
    KF.write(REVIEWS_KEY, list);
}

function renderReviews() {
    const list = document.getElementById("reviewList");
    const countEl = document.getElementById("reviewCount");

    const reviews = getReviews()
        .filter(function (review) {
            return String(review.productId) === String(currentProduct.id);
        })
        .sort(function (a, b) {
            return b.createdAt - a.createdAt;
        });

    if (reviews.length === 0) {
        countEl.textContent = "(0 đánh giá)";
        list.innerHTML = '<p class="review-empty">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>';
        return;
    }

    const average = reviews.reduce(function (sum, review) {
        return sum + (Number(review.rating) || 0);
    }, 0) / reviews.length;
    countEl.textContent = "(" + reviews.length + " đánh giá • ★ " + average.toFixed(1) + "/5)";

    list.innerHTML = reviews.map(function (review) {
        const rating = Math.max(1, Math.min(5, Number(review.rating) || 5));
        const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
        const date = new Date(review.createdAt).toLocaleString("vi-VN");

        return `
            <div class="review-item">
                <div class="review-head">
                    <strong>${KF.escapeHtml(review.name)}</strong>
                    <span class="review-stars">${stars}</span>
                </div>
                <p class="review-content">${KF.escapeHtml(review.content)}</p>
                <small class="review-date">${date}</small>
            </div>`;
    }).join("");
}

function initReviewForm() {
    const user = KF.getCurrentUser();
    const form = document.getElementById("reviewForm");
    const hint = document.getElementById("reviewLoginHint");

    if (!user) {
        form.hidden = true;
        hint.innerHTML = 'Bạn cần <a href="./lg-su.html?redirect=' +
            encodeURIComponent("product-detail.html?id=" + currentProduct.id) +
            '">đăng nhập</a> để bình luận sản phẩm.';
        return;
    }

    hint.textContent = "Bạn đang đánh giá với tên: " + user.name;
    form.hidden = false;

    form.addEventListener("submit", function (event) {
        event.preventDefault();
        if (!KF.requireAuth("Vui lòng đăng nhập để bình luận!", "product-detail.html?id=" + currentProduct.id)) return;

        const rating = Math.max(1, Math.min(5, Number(document.getElementById("reviewRating").value) || 5));
        const content = document.getElementById("reviewContent").value.trim();

        if (content.length < 3) {
            KF.showToast("Vui lòng nhập nội dung đánh giá (ít nhất 3 ký tự).", "error");
            return;
        }

        const reviews = getReviews();
        reviews.push({
            productId: currentProduct.id,
            name: user.name,
            email: user.email,
            rating: rating,
            content: content,
            createdAt: Date.now()
        });

        saveReviews(reviews);
        renderReviews();
        form.reset();
        KF.showToast("Cảm ơn bạn đã đánh giá sản phẩm!", "success");
    });
}

async function initProductDetail() {
    const id = getProductId();
    if (!id) {
        showProductError();
        return;
    }

    try {
        // Lấy sản phẩm theo ID từ dữ liệu JSON (nhiệm vụ 11.2 & 11.3)
        currentProduct = await KF.getProductById(id);

        if (!currentProduct) {
            showProductError();
            return;
        }

        renderProduct(currentProduct);
        initBuyButtons();
        initWishlistButton();
        initReviewForm();
        renderReviews();
    } catch (error) {
        console.error("Lỗi tải chi tiết sản phẩm:", error);
        document.getElementById("productName").textContent = "Lỗi tải sản phẩm";
        KF.showToast("Không tải được dữ liệu sản phẩm.", "error");
    }
}

document.addEventListener("DOMContentLoaded", initProductDetail);
