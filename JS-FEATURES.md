# Tính năng JavaScript — Khang Football

Tổng hợp mọi tính năng JS trong dự án, sắp xếp theo nhóm tính năng. Vị trí: `file:dòng`. JS nằm trong thư mục `JS/`.

---

## 1. Lưu trữ & định dạng (JS/utils.js)

- `read(key, fallback)` :17 — đọc JSON từ localStorage.
- `write(key, value)` :26 — ghi JSON vào localStorage.
- `formatPrice(price)` :31 — định dạng tiền VNĐ.
- `escapeHtml(value)` :35 — escape HTML chống XSS.
- `normalize(text)` :45 — bỏ dấu tiếng Việt.
- `isValidEmail(email)` :55 — kiểm tra email.
- `showToast(message, type)` :60 — thông báo nổi.

## 2. Tài khoản (JS/utils.js, JS/lg-su.js)

- `getUsers()` :74, `saveUsers()` :79 — đọc/ghi danh sách user.
- `getCurrentUser()` :83, `setCurrentUser()` :88 — user hiện tại.
- `logout()` :92 — đăng xuất.
- `getRedirect(defaultUrl)` :97 — URL redirect an toàn.
- `requireAuth(message, redirect)` :103 — bắt buộc đăng nhập.
- Chuyển form đăng ký/đăng nhập (JS/lg-su.js:11~16).
- `showMsg`, `setFieldError`, `clearFormErrors` (JS/lg-su.js:18~38).
- Đăng ký (JS/lg-su.js:50) — validate, kiểm tra trùng, lưu user.
- Đăng nhập (JS/lg-su.js:97) — validate, tìm user, lưu session, redirect.

## 3. Giỏ hàng (JS/utils.js, JS/cart.js)

- `getCart()` :115, `saveCart()` :123 — đọc/ghi giỏ, phát `kf:cart`.
- `sameItem()` :128, `addToCart()` :132 — thêm, cộng dồn nếu trùng.
- `removeFromCart()` :157, `setCartQty()` :161, `clearCart()` :170.
- `cartCount()` :174, `cartSubtotal()` :178 — tổng số lượng/tiền.
- `cartItemHtml(item)` (cart.js:17) — HTML một item.
- `updateTotals()` (cart.js:39) — tổng tiền, phí ship, giảm giá.
- `renderCart()` (cart.js:61) — render giỏ.
- Plus/minus/remove (cart.js:85), đổi số lượng (cart.js:110).
- Phí ship (cart.js:122), mã `KHANG10` (cart.js:125).
- Thanh toán (cart.js:143) — cần login, xóa giỏ, báo thành công.
- Thêm vào giỏ từ thẻ sản phẩm (script.js:155 `addProductToCart`, listener :169).

## 4. Sản phẩm & thẻ (JS/utils.js)

- `PRODUCTS_URL` :185, `fetchProducts()` :189, `loadProducts()` :195 — tải JSON (cache).
- `getProductById(id)` :205 — lấy theo id.
- `productUrl(product)` :210 — URL chi tiết.
- `createProductCard(product, options)` :215 — render thẻ sản phẩm.

## 5. Bộ lọc (JS/utils.js, JS/script.js, JS/components.js)

- `FILTER_GROUPS` (utils.js:~224) — nhóm: Loại sản phẩm, Thương hiệu, Loại sân, Vị trí, Phong cách, Size, Nhãn.
- `filters` (utils.js:332) — trạng thái lọc + priceMin/priceMax.
- `productKind(product)` (utils.js:334) — suy ra loại từ tên.
- `matchesFilters(product)` (utils.js:345) — kiểm tra khớp.
- `toggleFilter(group, value, checked)` (utils.js:369) — bật/tắt chip.
- `setPriceRange(min, max)` (utils.js:380) — khoảng giá.
- `clearFilters()` (utils.js:386), `hasActiveFilters()` (utils.js:394).
- `updateFilterCount()` (utils.js:402), `reportResults()` (utils.js:415).
- `initFilter()` (script.js:6) — render chips, giá, slider, nút xóa.
- `renderSections()` (script.js:27), `syncPriceInputs()` (script.js:56), `setPrice()` (script.js:63).
- Đặt bộ lọc bên trái grid (components.js:76~87).

## 6. Dark mode & UI chung (JS/script.js, JS/components.js)

- Áp dụng theme (script.js:100~102), `updateDarkModeButton()` (script.js:104), `initDarkMode()` (script.js:112).
- `setHeartLiked()` (script.js:128), `initHearts()` (script.js:136) — thả tim.
- Nạp component (components.js:7 `load`), `currentPage()` (components.js:24).
- `highlightActivePage()` (components.js:30), `updateCartCount()` (components.js:38).
- `renderAuthArea()` (components.js:47) — đăng nhập/đăng ký hoặc tên + đăng xuất.

## 7. Trang chủ / danh mục / tìm kiếm / yêu thích

- `loadFeaturedProducts()` (products.js:5) — featured + 3 sản phẩm tiếp.
- `render()` (catalog.js:9), `renderCatalog()` (catalog.js:29) — theo `data-catalog`.
- `render()` (search.js:10), `initSearch()` (search.js:49) — khớp từ khóa + bộ lọc.
- `getWishlist()` (wishlist.js:5), `saveWishlist()` (wishlist.js:11), `isWished()` (wishlist.js:15).
- `toggleWishlist()` (wishlist.js:20), `removeFromWishlist()` (wishlist.js:32), `countWishlist()` (wishlist.js:36).
- `renderWishlistPage()` (wishlist.js:41), `initWishlistPage()` (wishlist.js:81).

## 8. Chi tiết sản phẩm (JS/product-detail.js)

- `getProductId()` :9, `renderProduct()` :14, `showProductError()` :41.
- `initBuyButtons()` :48 — thêm giỏ, mua (demo, cần login).
- `initWishlistButton()` :71 — nút yêu thích.
- Reviews: `getReviews()` :93, `saveReviews()` :98, `renderReviews()` :102, `initReviewForm()` :142.
- `initProductDetail()` :187 — async, tải sản phẩm, gọi các init.

## 9. Trợ giúp (JS/help.js)

- `applyFilter()` :11 — lọc FAQ theo danh mục + từ khóa.
- Listener category :30, search :40.
- Accordion FAQ :43 — mở 1, đóng các khác.

## 10. Trò chơi Quiz (JS/quiz.js)

- Dữ liệu `questions` (dòng 5~) — 10 câu.
- `shuffle()`, `shuffleAnswers()` (dòng 34~42).
- `showQuestion()` (dòng 44) — hiển thị câu hỏi.
- `startTimer()` (dòng 76) — đếm ngược 30s.
- `revealAnswer()` (dòng 95) — hiện đúng/sai.
- `selectAnswer()`, `timeOut()`, `nextQuestion()`, `retryQuiz()` (dòng 120~150) — logic trả lời, chuyển câu, lưu kết quả, chuyển `result.html`.

## 11. Kết quả Quiz (JS/result.js)

- Đọc `quizScore`, `quizWrong`, `quizTime` (dòng 5~7).
- `formatTime(seconds)` (dòng 13).
- `createRewards()` (dòng 29) — mã giảm giá ngẫu nhiên theo điểm.
- Logic đạt/chưa đạt (dòng 44~) — >=7 điểm hiện phần thưởng.
- Listener homeBtn (dòng 65), retryBtn (dòng 69).

## 12. Sự kiện toàn cục (custom events)

- `kf:cart` — phát khi giỏ thay đổi (utils.js:124).
- `kf:filterchange` — phát khi bộ lọc thay đổi (utils.js:375, 384, 392).

## 13. Newsletter (JS/script.js)

- `initNewsletter()` (script.js:191) — validate email, lưu `subscribers`.

## Nơi gọi JS trong HTML

Các trang nạp `JS/utils.js` và `JS/components.js` trước, sau đó nạp file JS riêng theo trang.
