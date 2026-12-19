// ================================
// RESULT.JS — Hiển thị kết quả quiz và phần thưởng
// ================================

const score = Number(localStorage.getItem("quizScore")) || 0;
const wrong = Number(localStorage.getItem("quizWrong")) || 0;
const totalTime = Number(localStorage.getItem("quizTime")) || 0;

document.getElementById("correct").textContent = score;
document.getElementById("wrong").textContent = wrong;
document.getElementById("score").textContent = score;

function formatTime(seconds) {
    const minutes = Math.floor(seconds / 60);
    const remaining = seconds % 60;
    return minutes > 0 ? minutes + " phút " + remaining + " giây" : remaining + " giây";
}
document.getElementById("time").textContent = formatTime(totalTime);

const resultMessage = document.getElementById("resultMessage");
const resultNotice = document.getElementById("resultNotice");
const noticeIcon = document.getElementById("noticeIcon");
const noticeTitle = document.getElementById("noticeTitle");
const noticeText = document.getElementById("noticeText");
const rewardSection = document.getElementById("rewardSection");
const rewardList = document.getElementById("rewardList");

// Tạo mã giảm giá ngẫu nhiên (bội số của 5)
function createRewards() {
    rewardList.innerHTML = "";
    const discounts = new Set();
    const rewardCount = score - 6;

    while (discounts.size < rewardCount) {
        discounts.add((Math.floor(Math.random() * 20) + 1) * 5);
    }

    discounts.forEach(function (discount) {
        const reward = document.createElement("div");
        reward.className = "reward-item";
        reward.innerHTML =
            '<i class="fa-solid fa-ticket"></i><span>Mã giảm giá</span><strong>' + discount + "%</strong>";
        rewardList.appendChild(reward);
    });
}

// >= 7 điểm: đạt + phần thưởng; ngược lại: chưa đạt
if (score >= 7) {
    resultMessage.textContent = "Chúc mừng bạn đã hoàn thành thử thách!";
    noticeTitle.textContent = "Chúc mừng!";
    noticeText.textContent = "Bạn đã đạt mục tiêu và nhận được phần thưởng từ Khang Football.";
    noticeIcon.innerHTML = '<i class="fa-solid fa-trophy"></i>';
    resultNotice.classList.remove("failed");
    rewardSection.style.display = "flex";
    createRewards();
} else {
    resultMessage.textContent = "Đừng buồn nhé, hãy thử lại lần nữa!";
    noticeTitle.textContent = "Bạn chưa đạt mục tiêu";
    noticeText.textContent = "Bạn đã rất cố gắng rồi! Hãy luyện tập thêm một chút và thử lại nhé.";
    noticeIcon.innerHTML = '<i class="fa-solid fa-heart"></i>';
    resultNotice.classList.add("failed");
    rewardSection.style.display = "none";
}

document.getElementById("homeBtn").addEventListener("click", function () {
    window.location.href = "../index.html";
});

document.getElementById("retryBtn").addEventListener("click", function () {
    localStorage.removeItem("quizScore");
    localStorage.removeItem("quizWrong");
    localStorage.removeItem("quizTime");
    window.location.href = "rule.html";
});
