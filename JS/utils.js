// ================================
// UTILS.JS — Tiện ích dùng chung: lưu trữ, tài khoản, giỏ hàng, sản phẩm, bộ lọc, thẻ sản phẩm
// ================================

window.KF = (function () {
    const KEYS = {
        cart: "cart",
        wishlist: "wishlist",
        reviews: "reviews",
        users: "users",
        user: "currentUser",
        theme: "theme",
        subscribers: "subscribers"
    };

    // ---------- Lưu trữ ----------
    // read: đọc 1 giá trị từ localStorage; nếu lỗi hoặc null thì trả fallback
    function read(key, fallback) {
        try {
            const value = JSON.parse(localStorage.getItem(key));
            return value === null || value === undefined ? fallback : value;
        } catch (error) {
            return fallback;
        }
    }

    // write: ghi giá trị vào localStorage (chuyển sang chuỗi JSON)
    function write(key, value) {
        localStorage.setItem(key, JSON.stringify(value)); 
    }

    // ---------- Định dạng & an toàn ----------
    function formatPrice(price) {
        return Number(price || 0).toLocaleString("vi-VN") + "đ";
    }

    function escapeHtml(value) {
        return String(value === null || value === undefined ? "" : value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    // normalize: bỏ dấu tiếng Việt + chữ hoa -> chữ thường; dùng để so sánh tên/sân/thương hiệu không phân biệt dấu
    function normalize(text) {
        return String(text || "")
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/đ/g, "d")
            .replace(/Đ/g, "D")
            .toLowerCase()
            .trim();
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // ---------- Thông báo ----------
    function showToast(message, type) {
        const toast = document.createElement("div");
        toast.className = "kf-toast " + (type === "error" ? "kf-toast-error" : "kf-toast-success");
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(function () { toast.classList.add("show"); }, 10);
        setTimeout(function () {
            toast.classList.remove("show");
            setTimeout(function () { toast.remove(); }, 300);
        }, 3000);
    }

    // ---------- Tài khoản ----------
    function getUsers() {
        const users = read(KEYS.users, []);
        return Array.isArray(users) ? users : [];
    }

    function saveUsers(users) {
        write(KEYS.users, users);
    }

    function getCurrentUser() {
        const user = read(KEYS.user, null);
        return user && user.email ? user : null;
    }

    function setCurrentUser(user) {
        write(KEYS.user, { name: user.name, email: user.email });
    }

    function logout() {
        localStorage.removeItem(KEYS.user);
    }

    // getRedirect: đọc ?redirect=... trên URL, chỉ chấp nhận file .html nội bộ để tránh open redirect
    function getRedirect(defaultUrl) {
        const target = new URLSearchParams(location.search).get("redirect") || "";
        return /^[A-Za-z0-9_-]+\.html(\?[^#]*)?$/.test(target) ? target : defaultUrl;
    }

    // requireAuth: guard đăng nhập; chưa login thì toast + chuyển lg-su.html sau 1.2s
    function requireAuth(message, redirect) {
        if (getCurrentUser()) return true;

        showToast(message || "Vui lòng đăng nhập để tiếp tục!", "error");
        const back = redirect || (location.pathname.split("/").pop() + location.search);
        setTimeout(function () {
            location.href = "lg-su.html?redirect=" + encodeURIComponent(back);
        }, 1200);
        return false;
    }

    // ---------- Giỏ hàng (localStorage["cart"]) ----------
    function getCart() {
        const cart = read(KEYS.cart, []);
        if (!Array.isArray(cart)) return [];
        return cart.filter(function (item) {
            return item && item.id && Number(item.qty) > 0;
        });
    }

    function saveCart(cart) {
        write(KEYS.cart, cart);
        document.dispatchEvent(new CustomEvent("kf:cart"));
    }

    function sameItem(item, id, size) {
        return String(item.id) === String(id) && String(item.size) === String(size);
    }

    function addToCart(product, size, qty) {
        if (!product) return;
        size = String(size || (product.sizes && product.sizes[0]) || "Free");
        qty = Math.max(1, Number(qty) || 1);

        const cart = getCart();
        const found = cart.find(function (item) { return sameItem(item, product.id, size); });

        if (found) {
            found.qty = Number(found.qty) + qty;
        } else {
            cart.push({
                id: product.id,
                name: product.name,
                brand: product.brand,
                price: Number(product.price) || 0,
                image: product.image,
                size: size,
                qty: qty
            });
        }

        saveCart(cart);
    }

    function removeFromCart(id, size) {
        saveCart(getCart().filter(function (item) { return !sameItem(item, id, size); }));
    }

    function setCartQty(id, size, qty) {
        const cart = getCart();
        const item = cart.find(function (entry) { return sameItem(entry, id, size); });
        if (!item) return;

        item.qty = Math.max(1, Number(qty) || 1);
        saveCart(cart);
    }

    function clearCart() {
        saveCart([]);
    }

    function cartCount() {
        return getCart().reduce(function (sum, item) { return sum + Number(item.qty); }, 0);
    }

    function cartSubtotal() {
        return getCart().reduce(function (sum, item) {
            return sum + Number(item.price) * Number(item.qty);
        }, 0);
    }

    // ---------- Sản phẩm (một nguồn duy nhất: data/products.json) ----------
    const PRODUCTS_URL = "./data/products.json";
    let productsPromise = null;

    // fetchProducts: tải products.json bằng fetch + async/await; lỗi HTTP ném Error
    async function fetchProducts() {
        const response = await fetch(PRODUCTS_URL);
        if (!response.ok) throw new Error("HTTP " + response.status);
        return await response.json();
    }

    // loadProducts: cache promise để chỉ fetch 1 lần; nếu lỗi reset promise để thử lại
    function loadProducts() {
        if (!productsPromise) {
            productsPromise = fetchProducts().catch(function (error) {
                productsPromise = null;
                throw error;
            });
        }
        return productsPromise;
    }

    async function getProductById(id) {
        const products = await loadProducts();
        return products.find(function (product) { return String(product.id) === String(id); }) || null;
    }

    function productUrl(product) {
        return "./product-detail.html?id=" + encodeURIComponent(product.id);
    }

    // Tạo HTML cho 1 thẻ sản phẩm (dùng chung: trang chủ, danh mục, yêu thích, tìm kiếm)
    function createProductCard(product, options) {
        options = options || {};
        const url = productUrl(product);
        const rating = Math.max(0, Math.min(5, Number(product.rating) || 5));
        const stars = "★".repeat(rating) + "☆".repeat(5 - rating);
        const newClass = String(product.label).toUpperCase() === "NEW" ? " new" : "";
        const col = options.col || "col-12 col-sm-6 col-lg-3";
        const detailLink = options.detailLink === false
            ? ""
            : '<a href="' + url + '" class="kf-product-detail-link">Xem chi tiết <i class="fa-solid fa-arrow-right"></i></a>';

        return `
        <div class="${col}">
            <div class="kf-product-card">
                <div class="kf-product-card-image">
                    <span class="kf-product-label${newClass}">${escapeHtml(product.label)}</span>
                    <button type="button" class="kf-product-heart" data-product-id="${escapeHtml(product.id)}" aria-label="Yêu thích ${escapeHtml(product.name)}">
                        <i class="fa-regular fa-heart"></i>
                    </button>
                    <a href="${url}" class="kf-product-card-link">
                        <img src="${escapeHtml(product.image)}" alt="${escapeHtml(product.name)}" loading="lazy" />
                    </a>
                </div>
                <div class="kf-product-card-info">
                    <span class="kf-product-brand">${escapeHtml(product.brand)}</span>
                    <h3><a href="${url}">${escapeHtml(product.name)}</a></h3>
                    <div class="kf-product-rating">
                        <span>${stars}</span>
                        <small>(${Number(product.reviews) || 0})</small>
                    </div>
                    ${detailLink}
                    <div class="kf-product-card-bottom">
                        <strong>${formatPrice(product.price)}</strong>
                        <button type="button" class="kf-add-cart" data-add-cart="${escapeHtml(product.id)}" aria-label="Thêm ${escapeHtml(product.name)} vào giỏ hàng">
                            <i class="fa-solid fa-cart-shopping"></i>
                        </button>
                    </div>
                </div>
            </div>
        </div>`;
    }

    // ---------- Bộ lọc ----------
    const FILTER_GROUPS = {
        kind: {
            title: "Loại sản phẩm",
            options: [
                { value: "Giày", label: "Giày" },
                { value: "Áo", label: "Áo" },
                { value: "Phụ kiện", label: "Phụ kiện" }
            ]
        },
        brand: {
            title: "Thương hiệu",
            options: [
                { value: "KHANG FOOTBALL", label: "Khang Football" },
                { value: "NIKE", label: "Nike" },
                { value: "ADIDAS", label: "Adidas" },
                { value: "PUMA", label: "Puma" },
                { value: "MIZUNO", label: "Mizuno" },
                { value: "JOMA", label: "Joma" },
                { value: "NMS", label: "NMS" },
                { value: "X MUNICH", label: "X Munich" },
                { value: "KAMITO", label: "Kamito" },
                { value: "NEYMASPORT", label: "Neymasport" }
            ]
        },
        field: {
            title: "Loại sân",
            options: [
                { value: "Sân tự nhiên", label: "Sân tự nhiên" },
                { value: "Sân nhân tạo", label: "Sân nhân tạo" },
                { value: "Futsal", label: "Futsal" },
                { value: "Sân trong nhà", label: "Sân trong nhà" }
            ]
        },
        position: {
            title: "Vị trí",
            options: [
                { value: "Tiền đạo", label: "Tiền đạo" },
                { value: "Tiền vệ", label: "Tiền vệ" },
                { value: "Hậu vệ", label: "Hậu vệ" },
                { value: "Thủ môn", label: "Thủ môn" }
            ]
        },
        style: {
            title: "Phong cách",
            options: [
                { value: "Tốc độ", label: "Tốc độ" },
                { value: "Kiểm soát", label: "Kiểm soát" },
                { value: "Sức mạnh", label: "Sức mạnh" },
                { value: "Kỹ thuật", label: "Kỹ thuật" }
            ]
        },
        size: {
            title: "Size",
            options: [
                { value: "39", label: "Size 39" },
                { value: "40", label: "Size 40" },
                { value: "41", label: "Size 41" },
                { value: "42", label: "Size 42" },
                { value: "S", label: "Size S" },
                { value: "M", label: "Size M" },
                { value: "L", label: "Size L" },
                { value: "XL", label: "Size XL" }
            ]
        },
        label: {
            title: "Nhãn",
            options: [
                { value: "HOT", label: "HOT" },
                { value: "NEW", label: "NEW" }
            ]
        }
    };

    const filters = { kind: [], brand: [], price: [], size: [], field: [], position: [], style: [], label: [], priceMin: null, priceMax: null };
    let lastResults = null;

    // productKind: đoán loại (Giày/Áo/Phụ kiện) từ chữ đầu tên sản phẩm
    function productKind(product) {
        const name = normalize(product && product.name);
        const first = name.split(/\s+/)[0] || "";
        if (first === "giay" || first === "giày") return "Giày";
        if (first === "ao" || first === "áo" || first === "ao") return "Áo";
        // fallback theo từ khóa
        if (name.indexOf("giay") === 0) return "Giày";
        if (name.indexOf("ao ") === 0) return "Áo";
        return "Phụ kiện";
    }

    // matchesFilters: trả true nếu sản phẩm khớp mọi tiêu chí đang chọn (kind, brand, size, sân, vị trí, phong cách, nhãn, giá)
    function matchesFilters(product) {
        if (filters.kind.length && filters.kind.indexOf(productKind(product)) === -1) return false;

        if (filters.brand.length && !filters.brand.some(function (value) {
            return normalize(value) === normalize(product.brand);
        })) return false;

        if (filters.size.length) {
            const sizes = product.sizes || [];
            if (!filters.size.some(function (value) { return sizes.indexOf(value) !== -1; })) return false;
        }

        if (filters.field.length && filters.field.indexOf(product.field) === -1) return false;
        if (filters.position.length && filters.position.indexOf(product.position) === -1) return false;
        if (filters.style.length && filters.style.indexOf(product.style) === -1) return false;
        if (filters.label.length && filters.label.indexOf(product.label) === -1) return false;

        const price = Number(product.price) || 0;
        if (filters.priceMin != null && price < Number(filters.priceMin)) return false;
        if (filters.priceMax != null && price > Number(filters.priceMax)) return false;

        return true;
    }

    function toggleFilter(group, value, checked) {
        const list = filters[group];
        if (!list) return;

        const index = list.indexOf(value);
        if (checked && index === -1) list.push(value);
        if (!checked && index !== -1) list.splice(index, 1);

        document.dispatchEvent(new CustomEvent("kf:filterchange"));
    }

    function setPriceRange(min, max) {
        filters.priceMin = (min === null || min === undefined || min === "") ? null : Number(min);
        filters.priceMax = (max === null || max === undefined || max === "") ? null : Number(max);
        document.dispatchEvent(new CustomEvent("kf:filterchange"));
    }

    function clearFilters() {
        Object.keys(filters).forEach(function (group) {
            if (Array.isArray(filters[group])) filters[group] = [];
            else filters[group] = null;
        });
        document.dispatchEvent(new CustomEvent("kf:filterchange"));
    }

    function hasActiveFilters() {
        return Object.keys(filters).some(function (group) {
            var v = filters[group];
            if (Array.isArray(v)) return v.length > 0;
            return v != null;
        });
    }

    function updateFilterCount() {
        const el = document.getElementById("filterCount");
        if (!el) return;

        if (!lastResults) {
            el.textContent = "";
        } else if (hasActiveFilters()) {
            el.textContent = "Đang lọc: " + lastResults.shown + "/" + lastResults.total + " sản phẩm";
        } else {
            el.textContent = lastResults.total + " sản phẩm";
        }
    }

    function reportResults(shown, total) {
        lastResults = { shown: shown, total: total };
        updateFilterCount();
    }

    return {
        KEYS: KEYS,
        read: read,
        write: write,
        formatPrice: formatPrice,
        escapeHtml: escapeHtml,
        normalize: normalize,
        isValidEmail: isValidEmail,
        showToast: showToast,
        getUsers: getUsers,
        saveUsers: saveUsers,
        getCurrentUser: getCurrentUser,
        setCurrentUser: setCurrentUser,
        logout: logout,
        getRedirect: getRedirect,
        requireAuth: requireAuth,
        getCart: getCart,
        addToCart: addToCart,
        removeFromCart: removeFromCart,
        setCartQty: setCartQty,
        clearCart: clearCart,
        cartCount: cartCount,
        cartSubtotal: cartSubtotal,
        loadProducts: loadProducts,
        getProductById: getProductById,
        createProductCard: createProductCard,
        FILTER_GROUPS: FILTER_GROUPS,
        filters: filters,
        matchesFilters: matchesFilters,
        toggleFilter: toggleFilter,
        setPriceRange: setPriceRange,
        productKind: productKind,
        clearFilters: clearFilters,
        hasActiveFilters: hasActiveFilters,
        updateFilterCount: updateFilterCount,
        reportResults: reportResults
    };
})();
