// ================================
// QUIZ.JS — Game hỏi đáp bóng đá: 10 câu, 30 giây mỗi câu
// ================================

const questions = [
    { question: 'Cầu thủ nào được mệnh danh là "Vua bóng đá"?', answers: ["Lionel Messi", "Cristiano Ronaldo", "Pelé", "Neymar Jr"], correct: 2 },
    { question: "Đội tuyển nào vô địch World Cup 2022?", answers: ["Pháp", "Argentina", "Brazil", "Đức"], correct: 1 },
    { question: "Cầu thủ nào có biệt danh CR7?", answers: ["Cristiano Ronaldo", "Lionel Messi", "Kylian Mbappé", "Neymar Jr"], correct: 0 },
    { question: "World Cup được tổ chức bao nhiêu năm một lần?", answers: ["2 năm", "3 năm", "4 năm", "5 năm"], correct: 2 },
    { question: "Đội bóng nào có biệt danh là Quỷ đỏ?", answers: ["Liverpool", "Manchester United", "Arsenal", "Chelsea"], correct: 1 },
    { question: "Lionel Messi đến từ quốc gia nào?", answers: ["Brazil", "Tây Ban Nha", "Argentina", "Bồ Đào Nha"], correct: 2 },
    { question: "Neymar Jr là cầu thủ người nước nào?", answers: ["Brazil", "Argentina", "Pháp", "Tây Ban Nha"], correct: 0 },
    { question: "Một trận bóng đá thông thường có bao nhiêu phút?", answers: ["60 phút", "70 phút", "80 phút", "90 phút"], correct: 3 },
    { question: "Cầu thủ nào nổi tiếng với biệt danh 'El Pulga'?", answers: ["Messi", "Ronaldo", "Mbappé", "Haaland"], correct: 0 },
    { question: "Đội tuyển Brazil nổi tiếng với màu áo nào?", answers: ["Đỏ", "Vàng", "Xanh lá", "Trắng"], correct: 1 }
];

const questionElement = document.getElementById("question");
const answerList = document.getElementById("answerList");
const timeElement = document.getElementById("time");
const timeProgress = document.getElementById("timeProgress");
const questionNumber = document.getElementById("questionNumber");
const nextBtn = document.getElementById("nextBtn");
const retryBtn = document.getElementById("retryBtn");

let currentQuestion = 0;
let timeLeft = 30;
let timer = null;
let answered = false;
let score = 0;
let wrong = 0;
let totalTime = 0;

// shuffle: xáo trộn mảng bằng sort ngẫu nhiên
function shuffle(array) {
    array.sort(function () { return Math.random() - 0.5; });
}

// shuffleAnswers: xáo trộn đáp án và cập nhật index đáp án đúng
function shuffleAnswers(question) {
    const correctAnswer = question.answers[question.correct];
    shuffle(question.answers);
    question.correct = question.answers.indexOf(correctAnswer);
}

function showQuestion() {
    clearInterval(timer);
    timeLeft = 30;
    answered = false;

    nextBtn.style.display = "none";
    retryBtn.style.display = "none";
    timeElement.textContent = timeLeft;
    timeProgress.style.width = "100%";
    timeProgress.style.backgroundColor = "#2eaf5d";

    const current = questions[currentQuestion];
    shuffleAnswers(current);

    questionElement.textContent = (currentQuestion + 1) + ". " + current.question;
    questionNumber.textContent = (currentQuestion + 1) + " / " + questions.length + " Câu hỏi";
    answerList.innerHTML = "";

    current.answers.forEach(function (answer, index) {
        const button = document.createElement("button");
        button.className = "answer";
        button.innerHTML = "<span></span><span class=\"answer-icon\"></span>";
        button.firstChild.textContent = answer;
        button.addEventListener("click", function () {
            selectAnswer(index);
        });
        answerList.appendChild(button);
    });

    startTimer();
}

function startTimer() {
    timer = setInterval(function () {
        timeLeft--;
        timeElement.textContent = timeLeft;

        const percentage = (timeLeft / 30) * 100;
        timeProgress.style.width = percentage + "%";
        timeProgress.style.backgroundColor = percentage > 60
            ? "#2eaf5d"
            : percentage > 30 ? "#e6b800" : "#e74c3c";

        if (timeLeft <= 0) {
            clearInterval(timer);
            timeOut();
        }
    }, 1000);
}

// Hiện đáp án đúng/sai và nút "Tiếp theo"
// revealAnswer: đánh dấu đúng/sai, disable các nút, hiện nút Tiếp theo
function revealAnswer(isCorrect) {
    answered = true;
    clearInterval(timer);
    totalTime += isCorrect ? 30 - timeLeft : 30;

    const correctIndex = questions[currentQuestion].correct;
    document.querySelectorAll(".answer").forEach(function (button, index) {
        button.disabled = true;
        var icon = button.querySelector(".answer-icon");
        if (index === correctIndex) {
            button.classList.add("correct");
            icon.textContent = "✓";
        } else {
            button.classList.add("wrong");
            icon.textContent = "✕";
        }
    });

    if (isCorrect) score++;
    else wrong++;

    nextBtn.style.display = "block";
    retryBtn.style.display = "none";
}

function selectAnswer(selectedIndex) {
    if (answered) return;
    revealAnswer(selectedIndex === questions[currentQuestion].correct);
}

function timeOut() {
    if (answered) return;
    revealAnswer(false);
}

function nextQuestion() {
    currentQuestion++;
    if (currentQuestion < questions.length) {
        showQuestion();
        return;
    }

    localStorage.setItem("quizScore", score);
    localStorage.setItem("quizWrong", wrong);
    localStorage.setItem("quizTime", totalTime);
    window.location.href = "result.html";
}

function retryQuiz() {
    currentQuestion = 0;
    score = 0;
    wrong = 0;
    totalTime = 0;
    shuffle(questions);
    showQuestion();
}

nextBtn.addEventListener("click", nextQuestion);
retryBtn.addEventListener("click", retryQuiz);

shuffle(questions);
showQuestion();
