const storageKey = "wrong-answer-notes-v1";

const seedNotes = [
  { id: 1, question: "데이터베이스 트랜잭션의 원자성(Atomicity)에 대한 설명으로 옳은 것은?", category: "데이터베이스 구축", difficulty: "보통", myAnswer: "①", correctAnswer: "③", memo: "원자성은 트랜잭션의 모든 연산이 모두 반영되거나 모두 반영되지 않아야 함을 의미한다.", date: "2026-12-23", reviewed: 0, status: "review" },
  { id: 2, question: "UML 다이어그램 중 객체들의 동적 행위를 표현하는 것은?", category: "소프트웨어 설계", difficulty: "어려움", myAnswer: "②", correctAnswer: "④", memo: "클래스·객체 다이어그램은 정적 구조, 시퀀스·활동 다이어그램은 동적 행위를 표현한다.", date: "2026-12-23", reviewed: 0, status: "review" },
  { id: 3, question: "다음 중 인터페이스 구현 원칙인 ISP에 해당하는 설명은?", category: "소프트웨어 설계", difficulty: "보통", myAnswer: "④", correctAnswer: "②", memo: "ISP는 클라이언트가 사용하지 않는 메소드에 의존하지 않도록 인터페이스를 분리하라는 원칙이다.", date: "2026-12-22", reviewed: 1, status: "learned" },
  { id: 4, question: "다음 중 화이트박스 테스트 기법이 아닌 것은?", category: "소프트웨어 개발", difficulty: "쉬움", myAnswer: "③", correctAnswer: "②", memo: "화이트박스는 내부 구조를 기준으로 한다. 경계값 분석은 블랙박스 테스트 기법이다.", date: "2026-12-21", reviewed: 1, status: "learned" },
  { id: 5, question: "TCP/IP 계층 중 데이터의 전송 경로를 선택하는 계층은?", category: "정보 시스템 관리", difficulty: "쉬움", myAnswer: "①", correctAnswer: "③", memo: "IP 계층이 라우팅을 담당하며 패킷의 전송 경로를 결정한다.", date: "2026-12-20", reviewed: 0, status: "review" }
];

let notes = loadNotes();
let studyQueue = [];
let studyIndex = 0;
let showAnswer = false;

function loadNotes() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) && saved.length ? saved : seedNotes;
  } catch { return seedNotes; }
}
function saveNotes() { localStorage.setItem(storageKey, JSON.stringify(notes)); }

const $ = (selector) => document.querySelector(selector);
function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
}

function setDate() {
  const now = new Date();
  $("#dateLabel").textContent = `${now.getFullYear()}년 ${now.getMonth() + 1}월 ${now.getDate()}일 ${["일","월","화","수","목","금","토"][now.getDay()]}요일`;
}

function updateStats() {
  const today = new Date().toISOString().slice(0, 10);
  const reviewsToday = notes.filter((n) => n.date === today && n.reviewed > 0).length;
  const reviewNeeded = notes.filter((n) => n.status === "review").length;
  const reviewed = notes.filter((n) => n.reviewed > 0).length;
  $("#totalCount").textContent = notes.length;
  $("#reviewCount").textContent = reviewNeeded;
  $("#todayCount").textContent = reviewsToday;
  $("#accuracyRate").textContent = `${notes.length ? Math.round((notes.filter((n) => n.status === "learned").length / notes.length) * 100) : 0}%`;
  $("#totalReviews").textContent = `${notes.reduce((sum, n) => sum + (n.reviewed || 0), 0)}회`;
  $("#avgAccuracy").textContent = `${notes.length ? Math.round((notes.filter((n) => n.status === "learned").length / notes.length) * 100) : 0}%`;
  $("#streakDays").textContent = "3일";
  const goal = Math.min(reviewsToday, 10);
  $("#goalPercent").textContent = `${goal * 10}%`;
  $("#goalBar").style.width = `${goal * 10}%`;
  $("#goalText").textContent = `오늘 복습 ${goal} / 10개`;
  $("#goalRemaining").textContent = `${Math.max(10 - goal, 0)}개 남음`;
}

function renderChart() {
  const values = [45, 58, 52, 72, 68, 83, 76];
  const labels = ["월", "화", "수", "목", "금", "토", "일"];
  $("#weekChart").innerHTML = values.map((value, i) => `<div class="bar-col ${i === 6 ? "today" : ""}" data-label="${labels[i]}"><div class="bar" style="height:${value}%"></div></div>`).join("");
}

function shortDate(date) {
  const d = new Date(`${date}T00:00:00`);
  if (Number.isNaN(d.getTime())) return date;
  return `${d.getMonth() + 1}월 ${d.getDate()}일`;
}

function renderRecent() {
  $("#recentList").innerHTML = [...notes].sort((a, b) => b.id - a.id).slice(0, 3).map((note) => `
    <div class="recent-item">
      <div class="difficulty-dot"></div>
      <div class="recent-info"><strong>${escapeHtml(note.question)}</strong><span>${escapeHtml(note.category)} · 난이도 ${escapeHtml(note.difficulty)}</span></div>
      <div class="recent-category">${escapeHtml(note.category)}</div>
      <span class="status-pill ${note.status === "learned" ? "learned" : ""}">${note.status === "learned" ? "완료" : "복습 필요"}</span>
      <button class="more-btn" aria-label="더보기" data-id="${note.id}">•••</button>
    </div>`).join("");
}

function renderNotes() {
  const query = $("#searchInput").value.trim().toLowerCase();
  const category = $("#categoryFilter").value;
  const status = $("#statusFilter").value;
  const filtered = notes.filter((note) =>
    (!query || `${note.question} ${note.memo} ${note.category}`.toLowerCase().includes(query)) &&
    (category === "all" || note.category === category) &&
    (status === "all" || note.status === status)
  );
  $("#notesList").innerHTML = filtered.length ? filtered.map((note, i) => `
    <article class="note-row">
      <div class="note-number">${String(i + 1).padStart(2, "0")}</div>
      <div class="note-main"><strong>${escapeHtml(note.question)}</strong><span>${escapeHtml(note.category)} · 난이도 ${escapeHtml(note.difficulty)}</span></div>
      <div><span class="status-pill ${note.status === "learned" ? "learned" : ""}">${note.status === "learned" ? "복습 완료" : "복습 필요"}</span></div>
      <div class="recent-date">${shortDate(note.date)}</div>
      <div class="note-actions"><button data-id="${note.id}" aria-label="삭제">×</button></div>
    </article>`).join("") : `<div class="study-empty"><div><strong>검색 결과가 없습니다</strong><br>다른 조건으로 검색해 보세요.</div></div>`;
  $("#notesList").querySelectorAll(".note-actions button").forEach((button) => button.addEventListener("click", () => {
    notes = notes.filter((n) => n.id !== Number(button.dataset.id));
    saveNotes(); refresh();
  }));
}

function renderCategoryStats() {
  const categories = ["소프트웨어 설계", "소프트웨어 개발", "데이터베이스 구축", "정보 시스템 관리"];
  $("#categoryStats").innerHTML = categories.map((category) => {
    const list = notes.filter((n) => n.category === category);
    const rate = list.length ? Math.round(list.filter((n) => n.status === "learned").length / list.length * 100) : 0;
    return `<div class="category-stat"><span>${category}</span><div class="mini-track"><div class="mini-bar" style="width:${rate}%"></div></div><strong>${rate}%</strong></div>`;
  }).join("");
}

function startStudy() {
  studyQueue = notes.filter((n) => n.status === "review");
  studyIndex = 0;
  showAnswer = false;
  renderStudy();
  switchView("study");
}

function renderStudy() {
  if (!studyQueue.length) {
    $("#studyCard").innerHTML = `<div class="study-empty"><div><strong>복습할 문제가 없습니다</strong><br>새 오답을 추가하거나 복습을 완료하세요.<button class="primary-btn" id="emptyAddBtn">오답 추가</button></div></div>`;
    $("#emptyAddBtn").addEventListener("click", openModal);
    return;
  }
  if (studyIndex >= studyQueue.length) {
    $("#studyCard").innerHTML = `<div class="study-empty"><div><strong>오늘 복습을 모두 완료했어요! 🎉</strong><br>${studyQueue.length}개의 문제를 확인했습니다.<button class="primary-btn" id="backDashboardBtn">대시보드로 이동</button></div></div>`;
    $("#backDashboardBtn").addEventListener("click", () => switchView("dashboard"));
    return;
  }
  const note = studyQueue[studyIndex];
  $("#studyCard").innerHTML = `
    <div class="study-meta"><span>${escapeHtml(note.category)}</span><span>${studyIndex + 1} / ${studyQueue.length}</span></div>
    <div class="study-question">${escapeHtml(note.question)}</div>
    <div class="study-memo ${showAnswer ? "visible" : ""}">
      <strong>정답: ${escapeHtml(note.correctAnswer)}</strong><br>${escapeHtml(note.memo || "핵심 메모가 등록되지 않았습니다.")}
    </div>
    <div class="study-actions">
      <button class="cancel-btn" id="toggleAnswer">${showAnswer ? "답안 숨기기" : "정답 확인하기"}</button>
      <button class="primary-btn" id="markLearned">${showAnswer ? "복습 완료" : "다음 문제"}</button>
    </div>`;
  $("#toggleAnswer").addEventListener("click", () => { showAnswer = !showAnswer; renderStudy(); });
  $("#markLearned").addEventListener("click", () => {
    if (showAnswer) {
      const original = notes.find((n) => n.id === note.id);
      if (original) { original.status = "learned"; original.reviewed = (original.reviewed || 0) + 1; original.date = new Date().toISOString().slice(0, 10); }
      saveNotes();
    }
    studyIndex += 1;
    showAnswer = false;
    refresh();
  });
}

function switchView(view) {
  document.querySelectorAll(".nav-item[data-view]").forEach((item) => item.classList.toggle("active", item.dataset.view === view));
  document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
  $(`#${view}View`).classList.add("active");
  const titles = { dashboard: "오늘도 한 걸음 성장해요", notes: "오답 목록", study: "복습하기", stats: "학습 분석" };
  $("#pageTitle").textContent = titles[view];
  if (view === "notes") renderNotes();
  if (view === "stats") renderCategoryStats();
  if (view === "study" && !studyQueue.length) renderStudy();
}

function openModal() {
  $("#modalBackdrop").hidden = false;
  $("#noteForm").elements.question.focus();
}
function closeModal() {
  $("#modalBackdrop").hidden = true;
  $("#noteForm").reset();
}

function refresh() {
  updateStats(); renderRecent(); renderChart(); renderNotes(); renderCategoryStats();
  if ($("#studyView").classList.contains("active")) renderStudy();
}

document.querySelectorAll(".nav-item[data-view]").forEach((item) => item.addEventListener("click", () => switchView(item.dataset.view)));
$("#addBtn").addEventListener("click", openModal);
$("#closeModal").addEventListener("click", closeModal);
$("#cancelModal").addEventListener("click", closeModal);
$("#modalBackdrop").addEventListener("click", (event) => { if (event.target === event.currentTarget) closeModal(); });
$("#noteForm").addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  notes.unshift({
    id: Date.now(),
    question: data.get("question").trim(),
    category: data.get("category"),
    difficulty: data.get("difficulty"),
    myAnswer: data.get("myAnswer").trim(),
    correctAnswer: data.get("correctAnswer").trim(),
    memo: data.get("memo").trim(),
    date: new Date().toISOString().slice(0, 10),
    reviewed: 0,
    status: "review"
  });
  saveNotes(); closeModal(); refresh(); switchView("dashboard");
});
$("#searchInput").addEventListener("input", renderNotes);
$("#categoryFilter").addEventListener("change", renderNotes);
$("#statusFilter").addEventListener("change", renderNotes);
$("#startReviewBtn").addEventListener("click", startStudy);
$("#viewAllBtn").addEventListener("click", () => switchView("notes"));

setDate();
refresh();
