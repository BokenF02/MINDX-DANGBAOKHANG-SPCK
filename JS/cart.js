// ================================
// CART.JS — Giỏ hàng: đọc/ghi localStorage["cart"], số lượng, xóa, phí ship, mã giảm giá KHANG10
// ================================

const cartList = document.getElementById("cartList");
const cartEmpty = document.getElementById("cartEmpty");
const shippingSelect = document.getElementById("shipping");
const giftBtn = document.getElementById("giftBtn");
const giftInput = document.getElementById("giftcode");
const giftMsg = document.getElementById("giftMsg");
const discountRow = document.getElementById("discountRow");
const discountEl = document.getElementById("discount");
const checkoutBtn = document.getElementById("checkoutBtn");

let discountRate = 0;

function cartItemHtml(item) {
    const key = KF.escapeHtml(item.id + "|" + item.size);
    const subtotal = KF.formatPrice(Number(item.price) * Number(item.qty));

    return `
        <article class="cart-item" data-key="${key}">
            <img class="cart-item-img" src="${KF.escapeHtml(item.image)}" alt="${KF.escapeHtml(item.name)}" />
            <div class="item-info">
                <span class="item-brand">${KF.escapeHtml(item.brand)}</span>
                <h4 class="item-name">${KF.escapeHtml(item.name)}</h4>
                <p class="item-meta">Size ${KF.escapeHtml(item.size)} • Đơn giá <strong>${KF.formatPrice(item.price)}</strong></p>
            </div>
            <div class="quantity">
                <button type="button" class="qty-btn minus" data-action="minus" aria-label="Giảm số lượng">−</button>
                <input type="text" class="qty-input" value="${Number(item.qty)}" aria-label="Số lượng" />
                <button type="button" class="qty-btn plus" data-action="plus" aria-label="Tăng số lượng">+</button>
            </div>
            <div class="item-subtotal">${subtotal}</div>
            <button type="button" class="remove" data-action="remove" aria-label="Xóa sản phẩm">×</button>
        </article>`;
}

function updateTotals() {
    const cart = KF.getCart();
    const subtotal = KF.cartSubtotal();
    const totalQty = KF.cartCount();
    const shipping = subtotal > 0 ? Number(shippingSelect.value) || 0 : 0;
    const discount = Math.round(subtotal * discountRate);

    document.getElementById("sumItems").textContent = totalQty;
    document.getElementById("itemsCount").textContent = totalQty;
    document.getElementById("subtotal").textContent = KF.formatPrice(subtotal);
    document.getElementById("grandTotal").textContent = KF.formatPrice(Math.max(0, subtotal - discount + shipping));

    if (discountRate > 0 && subtotal > 0) {
        discountEl.textContent = "-" + KF.formatPrice(discount);
        discountRow.style.display = "flex";
    } else {
        discountRow.style.display = "none";
    }

    if (checkoutBtn) checkoutBtn.disabled = cart.length === 0;
}

function renderCart() {
    if (!cartList) return;

    const cart = KF.getCart();
    cartList.innerHTML = cart.map(cartItemHtml).join("");
    if (cartEmpty) cartEmpty.hidden = cart.length > 0;
    updateTotals();
}

function getItemFromElement(el) {
    const article = el.closest(".cart-item");
    if (!article) return null;

    const parts = article.dataset.key.split("|");
    return { id: parts[0], size: parts.slice(1).join("|") };
}

function findCartItem(id, size) {
    return KF.getCart().find(function (item) {
        return String(item.id) === String(id) && String(item.size) === String(size);
    });
}

if (cartList) {
    cartList.addEventListener("click", function (event) {
        const btn = event.target.closest("button[data-action]");
        if (!btn) return;

        const target = getItemFromElement(btn);
        if (!target) return;

        const action = btn.dataset.action;
        if (action === "remove") {
            KF.removeFromCart(target.id, target.size);
            KF.showToast("Đã xóa sản phẩm khỏi giỏ hàng.", "success");
            renderCart();
            return;
        }

        const item = findCartItem(target.id, target.size);
        if (!item) return;

        const nextQty = action === "plus" ? Number(item.qty) + 1 : Math.max(1, Number(item.qty) - 1);
        if (nextQty === Number(item.qty)) return;

        KF.setCartQty(target.id, target.size, nextQty);
        renderCart();
    });

    cartList.addEventListener("change", function (event) {
        const input = event.target.closest(".qty-input");
        if (!input) return;

        const target = getItemFromElement(input);
        if (!target) return;

        KF.setCartQty(target.id, target.size, Math.max(1, parseInt(input.value, 10) || 1));
        renderCart();
    });
}

if (shippingSelect) shippingSelect.addEventListener("change", updateTotals);

if (giftBtn) {
    giftBtn.addEventListener("click", function () {
        const code = giftInput.value.trim().toUpperCase();

        if (code === "KHANG10") {
            discountRate = 0.1;
            giftMsg.textContent = "🎉 Chúc mừng! Bạn được giảm 10%.";
            giftMsg.style.color = "#5A827E";
        } else {
            discountRate = 0;
            giftMsg.textContent = "Mã không hợp lệ, thử KHANG10 nhé!";
            giftMsg.style.color = "#e74c3c";
        }

        updateTotals();
    });
}

if (checkoutBtn) {
    checkoutBtn.addEventListener("click", function () {
        if (KF.getCart().length === 0) {
            KF.showToast("Giỏ hàng đang trống.", "error");
            return;
        }

        if (!KF.requireAuth("Vui lòng đăng nhập để thanh toán!", "cart.html")) return;

        KF.clearCart();
        discountRate = 0;
        giftInput.value = "";
        giftMsg.textContent = "";
        KF.showToast("Đặt hàng thành công! Cảm ơn bạn đã mua sắm tại Khang Football.", "success");
        renderCart();
    });
}

renderCart();
