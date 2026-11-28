// 공부메이트 - 5·6·7·8·9·10주차 JavaScript
// 5주차 기능: "무료로 시작하기" 이메일 신청
//   폼을 제출하면 입력값을 확인해서 상황에 맞는 안내 문구를 보여 주고,
//   신청이 끝나면 버튼을 "신청 완료" 상태로 바꿔 중복 신청을 막는다.
// 6주차 기능: 다양한 이벤트(click · input · change)와 탭 UI
//   "미리 써 보기" 탭 3개, 할 일 체크, 공부 시간 막대, 알림 설정,
//   이메일을 입력하는 동안 바로 형식을 알려 주는 안내.
// 7주차 기능: 사용자 흐름 "첫 공부 계획 만들기"
//   시작 → 과목 입력 → 목표 선택 → 확인(확정 팝업) → 완료 / 다시 만들기.
// 8주차(중간고사) 기능: "내 공부 계획" 목록
//   완료 화면에서 저장(중복·최대 개수 검사) → 목록에 카드 추가
//   → 목표로 찾기(결과 없음 안내) · 자세히 보기 · 삭제(확인 팝업, 취소 가능).
// 9주차 기능: 계획 만들기를 하나의 form으로 개선
//   글자 수·조건 실시간 표시, 오류 문구 표시/해제, 선택에 따른 추가 입력(disabled),
//   submit 한 곳에서 최종 검사 → 저장 중(버튼 잠금) → 완료 / 실패(입력 유지, 다시 시도).
// 10주차 기능: 내비게이션 UI와 정보 탐색
//   현재 위치 메뉴 표시(is-current · aria-current, 주소 #과 동기화),
//   내 공부 계획 목표 필터 버튼(aria-pressed) + 표시 개수 + 두 종류의 빈 결과 안내,
//   좁은 화면의 메뉴 열기/닫기(aria-expanded, 목적지 선택 시 닫힘).
// 11주차: 웹 접근성 (키보드 탭 이동, 탭 제목, aria-invalid, 버튼 이름에 과목명 등)
// 12주차: 반복 가능한 UI 컴포넌트
//   createPlanCard(plan): 계획 한 건 → 카드 한 장 (상태 라벨 · 날짜 · 자세히 보기 · 완료 표시 · 삭제)
//   카드 버튼은 data-action / data-id 로 구분해서 목록(ul) 하나의 click에서 처리,
//   계획마다 '공부 중 / 완료' 상태(plan.done)를 바꾸고 새로고침 뒤에도 유지,
//   901px 이상은 왼쪽 메뉴, 900px 이하는 '메뉴 열기' 접이식 메뉴.

// 개발자 도구 Console에서 script.js 연결 여부를 확인하기 위한 문장
console.log("JavaScript가 연결되었습니다.");

// ---------- 1. 신청 폼의 네 요소 선택 ----------
const subscribeForm = document.querySelector("#subscribe-form");
const emailInput = document.querySelector("#email");
const subscribeButton = document.querySelector("#subscribeButton");
const subscribeMessage = document.querySelector("#subscribeMessage");

// 요소가 보이면 선택 성공, null이면 id 철자를 확인해야 한다
console.log(subscribeForm, emailInput, subscribeButton, subscribeMessage);

// ---------- 2. 변수 ----------
// 서비스 이름처럼 바뀌지 않는 값은 const
const serviceName = "공부메이트";

// 신청 상태와 제출 횟수는 실행 중 바뀌므로 let
let isSubscribed = false;   // Boolean: 신청을 마쳤는가
let submitCount = 0;        // Number: 버튼을 누른 횟수

// ---------- 3. 입력값에 맞는 안내 문구를 만드는 함수 ----------
// 입력(email) → 판단(if) → 결과(돌려주는 문구)
function makeSubscribeMessage(email) {
  if (email === "") {
    return "이메일을 입력한 뒤 신청해 주세요.";
  }

  if (!email.includes("@") || !email.includes(".")) {
    return "이메일 형식이 올바르지 않아요. 예) name@example.com";
  }

  // 학교 이메일이면 학생 혜택 안내를 덧붙임
  if (email.endsWith(".ac.kr")) {
    return email + "로 신청이 완료되었습니다. 학교 이메일이라 프리미엄 기능 3개월 무료 혜택도 드려요.";
  }

  return email + "로 신청이 완료되었습니다. " + serviceName + "의 첫 공부 계획 안내를 보내 드릴게요.";
}

// ---------- 4. 폼이 제출될 때 실행되는 함수 ----------
function handleSubscribe(event) {
  event.preventDefault(); // 폼의 기본 새로고침을 막아 결과를 화면에 보여 줌

  submitCount += 1;
  console.log("폼 제출을 감지했습니다. 제출 횟수: " + submitCount);

  // 이미 신청했다면 아무것도 바꾸지 않음
  if (isSubscribed === true) {
    return;
  }

  const email = emailInput.value.trim(); // String: 앞뒤 공백을 지운 입력값
  subscribeMessage.textContent = makeSubscribeMessage(email);

  // 입력이 비었거나 형식이 틀렸을 때: 오류 스타일
  if (email === "" || !email.includes("@") || !email.includes(".")) {
    subscribeMessage.classList.remove("is-success");
    subscribeMessage.classList.add("is-error");
    emailInput.classList.add("is-error");
    emailInput.setAttribute("aria-invalid", "true");   // 11주차: 화면 읽기 프로그램에도 '잘못된 입력'으로 알림
    emailInput.focus();
    return;
  }

  // 신청 성공: 상태를 바꾸고 성공 스타일 적용
  isSubscribed = true;
  subscribeMessage.classList.remove("is-error");
  subscribeMessage.classList.add("is-success");
  emailInput.classList.remove("is-error");
  emailInput.removeAttribute("aria-invalid");

  // 버튼을 완료 상태로 바꾸고 중복 제출을 막음
  subscribeButton.textContent = "신청 완료";
  subscribeButton.disabled = true;
}

// ---------- 5. submit 이벤트와 함수 연결 ----------
// 버튼 클릭 또는 Enter → form의 submit 발생 → handleSubscribe 실행
subscribeForm.addEventListener("submit", handleSubscribe);

// =====================================================================
// 6주차: 다양한 이벤트와 탭 UI
// =====================================================================

// ---------- 6. input 이벤트: 이메일을 입력하는 동안 바로 안내 ----------
// 한 글자 입력할 때마다 실행 → 문구 + 입력칸/문구 스타일이 함께 바뀜
function handleEmailInput() {
  if (isSubscribed === true) {
    return;
  }

  const email = emailInput.value.trim();
  subscribeMessage.classList.remove("is-error", "is-success", "is-ready");
  emailInput.classList.remove("is-error", "is-ready");
  emailInput.removeAttribute("aria-invalid");

  if (email === "") {
    subscribeMessage.textContent = "이메일을 입력한 뒤 신청해 주세요.";
    return;
  }

  if (!email.includes("@") || !email.includes(".")) {
    subscribeMessage.textContent = "입력 중… @와 .이 들어가야 해요.";
    return;
  }

  subscribeMessage.textContent = "좋아요! 이제 '무료로 시작하기'를 눌러 주세요.";
  subscribeMessage.classList.add("is-ready");
  emailInput.classList.add("is-ready");
}

emailInput.addEventListener("input", handleEmailInput);

// ---------- 7. click 이벤트: 탭 3개 전환 ----------
const tabButtons = document.querySelectorAll(".tab-button");
const tabPanels = document.querySelectorAll(".tab-panel");

function showTab(tabName) {
  // 탭 버튼: 선택된 것만 is-active + aria-selected="true"
  tabButtons.forEach(function (button) {
    const isSelected = button.dataset.tab === tabName;
    button.classList.toggle("is-active", isSelected);
    button.setAttribute("aria-selected", String(isSelected));
    // 11주차: 선택된 탭만 Tab 순서에 남김 → Tab 한 번에 탭 목록을 지나 내용으로 들어감
    button.tabIndex = isSelected ? 0 : -1;
  });

  // 탭 내용: 선택된 탭의 내용만 보이고 나머지는 숨김
  tabPanels.forEach(function (panel) {
    panel.hidden = panel.id !== "panel-" + tabName;
  });

  console.log("선택한 탭: " + tabName);
}

tabButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    showTab(button.dataset.tab);
  });
});

// 11주차: 키보드로 탭 바꾸기 — ← → 화살표(끝에서 반대쪽으로 돌아감), Home/End(처음/마지막)
document.querySelector(".tab-list").addEventListener("keydown", function (event) {
  const buttons = Array.from(tabButtons);
  const index = buttons.indexOf(document.activeElement);
  if (index === -1) return;

  let next = null;
  if (event.key === "ArrowRight") next = (index + 1) % buttons.length;
  else if (event.key === "ArrowLeft") next = (index - 1 + buttons.length) % buttons.length;
  else if (event.key === "Home") next = 0;
  else if (event.key === "End") next = buttons.length - 1;
  if (next === null) return;

  event.preventDefault();
  showTab(buttons[next].dataset.tab);
  buttons[next].focus();
});

// ---------- 8. change 이벤트: 오늘의 할 일 체크 ----------
// 체크할 때마다 완료 개수 문구 + 체크한 줄 스타일(취소선) + 다 끝나면 문구 색이 바뀜
const todoChecks = document.querySelectorAll(".todo-check");
const todoMessage = document.querySelector("#todoMessage");

function handleTodoChange(event) {
  const item = event.target.closest("li");
  item.classList.toggle("is-done", event.target.checked);

  let doneCount = 0;
  todoChecks.forEach(function (check) {
    if (check.checked) {
      doneCount += 1;
    }
  });

  const total = todoChecks.length;
  const percent = Math.round((doneCount / total) * 100);

  if (doneCount === total) {
    todoMessage.textContent = total + "개 중 " + doneCount + "개 완료 (100%) — 오늘 계획을 모두 끝냈어요!";
    todoMessage.classList.add("is-success");
  } else {
    todoMessage.textContent = total + "개 중 " + doneCount + "개 완료 (" + percent + "%)";
    todoMessage.classList.remove("is-success");
  }
}

todoChecks.forEach(function (check) {
  check.addEventListener("change", handleTodoChange);
});

// ---------- 9. input 이벤트: 공부 시간 막대 ----------
// 막대를 움직이는 동안 계속 실행 → 문구 + 막대 길이 + 목표 달성 시 색이 바뀜
const studyHours = document.querySelector("#studyHours");
const progressBar = document.querySelector("#progressBar");
const progressMessage = document.querySelector("#progressMessage");
const goalHours = 3;

function handleHoursInput() {
  const hours = Number(studyHours.value);
  const percent = Math.min(Math.round((hours / goalHours) * 100), 100);

  progressBar.style.width = percent + "%";
  studyHours.setAttribute("aria-valuetext", hours + "시간");   // 11주차: '3.5'가 아니라 '3.5시간'으로 읽힘

  if (hours >= goalHours) {
    progressMessage.textContent = "오늘 " + hours + "시간 공부! 목표 " + goalHours + "시간을 달성했어요.";
    progressBar.classList.add("is-goal");
    progressMessage.classList.add("is-success");
  } else {
    progressMessage.textContent = "오늘 " + hours + "시간 공부 — 목표까지 " + (goalHours - hours) + "시간 남았어요. (" + percent + "%)";
    progressBar.classList.remove("is-goal");
    progressMessage.classList.remove("is-success");
  }
}

studyHours.addEventListener("input", handleHoursInput);

// ---------- 10. change + click 이벤트: 공부 알림 ----------
const alarmTime = document.querySelector("#alarmTime");
const alarmButton = document.querySelector("#alarmButton");
const alarmMessage = document.querySelector("#alarmMessage");
let isAlarmOn = false;  // Boolean: 알림이 켜져 있는가

// change: 시간을 고르면 문구가 바뀌고 "알림 켜기" 버튼이 활성화됨
function handleAlarmChange() {
  const label = alarmTime.options[alarmTime.selectedIndex].text;

  if (alarmTime.value === "") {
    alarmMessage.textContent = "먼저 알림 받을 시간을 골라 주세요.";
    alarmButton.disabled = true;
    return;
  }

  alarmButton.disabled = false;
  if (isAlarmOn) {
    alarmMessage.textContent = "알림 시간을 " + label + "로 바꿨어요.";
  } else {
    alarmMessage.textContent = label + "에 알림을 받으려면 '알림 켜기'를 눌러 주세요.";
  }
}

// click: 누를 때마다 알림 켜기/끄기 → 버튼 글자·색 + 문구가 함께 바뀜
function handleAlarmClick() {
  const label = alarmTime.options[alarmTime.selectedIndex].text;
  isAlarmOn = !isAlarmOn;

  alarmButton.classList.toggle("is-on", isAlarmOn);
  alarmButton.setAttribute("aria-pressed", String(isAlarmOn));
  alarmMessage.classList.toggle("is-success", isAlarmOn);

  if (isAlarmOn) {
    alarmButton.textContent = "알림 끄기";
    alarmMessage.textContent = "매일 " + label + "에 오늘 공부할 내용을 알려 드릴게요.";
  } else {
    alarmButton.textContent = "알림 켜기";
    alarmMessage.textContent = "알림을 껐어요. 필요할 때 다시 켜 주세요.";
  }
}

alarmTime.addEventListener("change", handleAlarmChange);
alarmButton.addEventListener("click", handleAlarmClick);

// =====================================================================
// 7주차: 사용자 흐름 — 첫 공부 계획 만들기
// 9주차: 세 단계를 하나의 form으로 묶고 입력 경험을 개선
//   입력 중 글자 수·조건 표시 → 단계별 검사 → 조건부 입력(disabled)
//   → submit 한 곳에서 최종 검사 → 저장 중 / 완료 / 실패(다시 시도)
// =====================================================================

// ---------- 11. 흐름에 쓰는 요소 선택 ----------
const planStart = document.querySelector("#planStart");
const planFlow = document.querySelector("#planFlow");
const planForm = document.querySelector("#planForm");
const planSteps = document.querySelectorAll(".plan-step");
const planProgress = document.querySelector("#planProgress");

const subjectName = document.querySelector("#subjectName");
const subjectField = document.querySelector("#subjectField");
const subjectState = document.querySelector("#subjectState");
const subjectCount = document.querySelector("#subjectCount");
const subjectError = document.querySelector("#subjectError");

const goalField = document.querySelector("#goalField");
const goalRadios = document.querySelectorAll('input[name="goal"]');
const goalExam = document.querySelector("#goalExam");
const goalError = document.querySelector("#goalError");
const examArea = document.querySelector("#examArea");
const examDate = document.querySelector("#examDate");
const examError = document.querySelector("#examError");
const studyTime = document.querySelector("#studyTime");

const wantReminder = document.querySelector("#wantReminder");
const reminderArea = document.querySelector("#reminderArea");
const reminderTime = document.querySelector("#reminderTime");
const reminderError = document.querySelector("#reminderError");

const simulateFail = document.querySelector("#simulateFail");
const planStatus = document.querySelector("#planStatus");
const planSubmit = document.querySelector("#planSubmit");
const planBack3 = document.querySelector("#planBack3");
const planResult = document.querySelector("#planResult");

const goalNames = { exam: "시험 대비", assignment: "과제 제출", review: "매일 복습" };
const subjectMin = 2;
const subjectMax = 20;

// 13주차: 작성 중인 계획은 sessionStorage(같은 탭에서만 유지)에, 저장한 계획은 localStorage에 둔다
const draftKey = "studymate-plan-draft-v1";
const draftStatus = document.querySelector("#draft-status");
const draftDiscard = document.querySelector("#draft-discard");

let currentStep = 1;     // Number: 지금 보이는 단계
let isSaving = false;    // Boolean: 저장 중인가 (중복 제출 방지)

// ---------- 12. 현재 단계만 보여 주는 함수 ----------
// 13주차: save가 true면 단계를 옮길 때 작성 중인 내용도 임시 보관 (복구할 때는 false로 불러 다시 저장하지 않음)
function showStep(step, save = true) {
  currentStep = step;
  planSteps.forEach(function (item) {
    item.hidden = Number(item.dataset.step) !== step;
  });

  planProgress.textContent = step <= 3
    ? step + " / 3 · 계획 만들기 단계"
    : "계획 완성";
  planProgress.classList.toggle("is-done", step === 4);

  if (save && step <= 3) {
    saveDraft();
  }
}

// ---------- 13. 오류 표시 / 해제를 한 곳에서 처리 ----------
// inputs: 오류를 표시할 입력칸들(라디오는 여러 개), field: 테두리 색을 바꿀 묶음
function showError(inputs, field, errorBox, message) {
  errorBox.textContent = message;
  field.classList.remove("is-valid");
  field.classList.add("has-error");
  inputs.forEach(function (input) {
    input.setAttribute("aria-invalid", "true");
  });
  return false;
}

function clearError(inputs, field, errorBox) {
  errorBox.textContent = "";
  field.classList.remove("has-error");
  inputs.forEach(function (input) {
    input.removeAttribute("aria-invalid");
  });
  return true;
}

// ---------- 14. 항목별 검사 함수 (통과하면 true) ----------
function selectedGoal() {
  const checked = document.querySelector('input[name="goal"]:checked');
  return checked ? checked.value : "";
}

function isDuplicateSubject(subject) {
  return savedPlans.some(function (plan) {
    return plan.subject.toLowerCase() === subject.toLowerCase();
  });
}

// 과목: 빈 값 → 2자 미만 → 이미 저장한 과목 순서로 검사
function validateSubject() {
  const subject = subjectName.value.trim();
  if (subject === "") {
    return showError([subjectName], subjectField, subjectError,
      "과목 이름을 입력해 주세요. 예) 데이터베이스");
  }
  if (subject.length < subjectMin) {
    return showError([subjectName], subjectField, subjectError,
      "과목 이름을 " + subjectMin + "자 이상 입력해 주세요. 지금 " + subject.length + "자예요.");
  }
  if (isDuplicateSubject(subject)) {
    return showError([subjectName], subjectField, subjectError,
      "'" + subject + "'은(는) 이미 내 공부 계획에 있어요. 다른 과목을 적거나, 목록에서 예전 계획을 지운 뒤 다시 시도해 주세요.");
  }
  return clearError([subjectName], subjectField, subjectError);
}

function validateGoal() {
  if (selectedGoal() === "") {
    return showError(goalRadios, goalField, goalError, "이번 주 공부 목표를 하나 골라 주세요.");
  }
  return clearError(goalRadios, goalField, goalError);
}

// 오늘 날짜를 "2026-10-14" 형식으로 (input type="date"와 같은 형식)
function todayText() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return now.getFullYear() + "-" + month + "-" + day;
}

// 숨겨진(disabled) 칸은 검사하지 않음
function validateExamDate() {
  if (examDate.disabled) {
    return clearError([examDate], examArea, examError);
  }
  if (examDate.value === "") {
    return showError([examDate], examArea, examError, "시험 대비를 골랐다면 시험 날짜를 선택해 주세요.");
  }
  if (examDate.value < todayText()) {
    return showError([examDate], examArea, examError, "이미 지난 날짜예요. 오늘(" + todayText() + ") 이후의 날짜를 골라 주세요.");
  }
  return clearError([examDate], examArea, examError);
}

function validateReminder() {
  if (reminderTime.disabled) {
    return clearError([reminderTime], reminderArea, reminderError);
  }
  if (reminderTime.value === "") {
    return showError([reminderTime], reminderArea, reminderError,
      "알림 받을 시간을 골라 주세요. 알림이 필요 없다면 '매일 공부 알림 받기' 체크를 해제해 주세요.");
  }
  return clearError([reminderTime], reminderArea, reminderError);
}

// 한 단계 안의 항목을 모두 검사 (첫 오류에서 멈추지 않고 모든 오류를 표시)
function validateStep(step) {
  if (step === 1) {
    return validateSubject();
  }
  if (step === 2) {
    const goalOk = validateGoal();
    const examOk = validateExamDate();
    const reminderOk = validateReminder();
    return goalOk && examOk && reminderOk;
  }
  return true;
}

// 그 단계의 첫 번째 오류 칸으로 커서 이동
function focusFirstError(step) {
  const stepBox = document.querySelector('.plan-step[data-step="' + step + '"]');
  const firstError = stepBox.querySelector('[aria-invalid="true"]');
  if (firstError) {
    firstError.focus();
  }
}

// ---------- 15. input 이벤트: 입력하는 동안 글자 수와 조건 충족 여부 ----------
// 글자 수는 입력한 그대로 세고, 조건 검사는 앞뒤 공백을 뺀 값으로 한다.
// 오류 문구는 입력할 때마다 새로 띄우지 않고, 이미 오류가 있을 때만 다시 검사해 고쳐지면 해제한다.
function updateSubjectState() {
  const length = subjectName.value.length;
  const subject = subjectName.value.trim();
  subjectCount.textContent = length + " / " + subjectMax + "자";

  const isOk = subject.length >= subjectMin && !isDuplicateSubject(subject);
  if (subject === "") {
    subjectState.textContent = "과목 이름을 2자 이상 입력해 주세요.";
  } else if (subject.length < subjectMin) {
    subjectState.textContent = "조금만 더! " + subjectMin + "자 이상이어야 해요.";
  } else if (!isOk) {
    subjectState.textContent = "이미 저장한 과목이에요.";
  } else {
    subjectState.textContent = "입력 조건을 충족했어요.";
  }
  subjectField.classList.toggle("is-valid", isOk);

  if (subjectName.getAttribute("aria-invalid") === "true") {
    validateSubject();
  }
}

subjectName.addEventListener("input", updateSubjectState);

// ---------- 16. change 이벤트: 선택에 따라 추가 입력 영역 표시 + disabled ----------
// 보이는 상태(hidden) · 입력 가능 상태(disabled) · aria-expanded를 같은 값으로 함께 바꾼다.
// 숨긴 칸은 disabled라 제출값(FormData)에서 빠지고, 값은 남겨 두어 다시 고르면 그대로 보인다.
function toggleArea(area, input, controller, isOpen) {
  area.hidden = !isOpen;
  input.disabled = !isOpen;
  controller.setAttribute("aria-expanded", String(isOpen));
}

function handleGoalChange() {
  toggleArea(examArea, examDate, goalExam, selectedGoal() === "exam");
  clearError(goalRadios, goalField, goalError);
  if (examDate.disabled) {
    clearError([examDate], examArea, examError);
  }
}

goalRadios.forEach(function (radio) {
  radio.addEventListener("change", handleGoalChange);
});

wantReminder.addEventListener("change", function () {
  toggleArea(reminderArea, reminderTime, wantReminder, wantReminder.checked);
  if (reminderTime.disabled) {
    clearError([reminderTime], reminderArea, reminderError);
  }
});

// 오류가 난 칸을 고치면 바로 다시 검사해서 오류를 해제
examDate.addEventListener("change", validateExamDate);
reminderTime.addEventListener("change", validateReminder);

// ---------- 17. 단계 이동 (button) ----------
planStart.addEventListener("click", function () {
  planFlow.hidden = false;
  planStart.setAttribute("aria-expanded", "true");
  showStep(1);
  subjectName.focus();
});

// 다음: 현재 단계를 검사해서 통과하면 다음 단계, 아니면 첫 오류 칸으로
function goNext(step) {
  if (!validateStep(step)) {
    focusFirstError(step);
    return;
  }
  if (step === 2) {
    showSummary();
  }
  showStep(step + 1);
  if (step === 1) {
    goalRadios[0].focus();
  } else {
    planSubmit.focus();
  }
}

document.querySelector("#planNext1").addEventListener("click", function () {
  goNext(1);
});
document.querySelector("#planNext2").addEventListener("click", function () {
  goNext(2);
});

// 이전: 값은 그대로 두고 단계만 이동
document.querySelector("#planBack2").addEventListener("click", function () {
  showStep(1);
  subjectName.focus();
});
planBack3.addEventListener("click", function () {
  showStep(2);
  goalRadios[0].focus();
});

// ---------- 18. 3단계: 입력·선택한 값을 확인 화면에 반영 ----------
function goalText(goal, date) {
  let text = goalNames[goal];
  if (goal === "exam") {
    text += " (시험일 " + date + ")";
  }
  return text;
}

function reminderText(time) {
  if (!time) {
    return "받지 않음";
  }
  return "매일 " + reminderTime.querySelector('option[value="' + time + '"]').text;
}

function showSummary() {
  document.querySelector("#summarySubject").textContent = subjectName.value.trim();
  document.querySelector("#summaryGoal").textContent = goalText(selectedGoal(), examDate.value);
  document.querySelector("#summaryTime").textContent = studyTime.options[studyTime.selectedIndex].text;
  document.querySelector("#summaryReminder").textContent = reminderText(reminderTime.disabled ? "" : reminderTime.value);
}

// ---------- 19. 제출 상태: 기본 / 저장 중 / 실패 ----------
function setSubmitState(state, message) {
  isSaving = state === "loading";
  planSubmit.disabled = isSaving;           // 저장 중에는 버튼을 잠가 중복 제출을 막음
  planBack3.disabled = isSaving;
  draftDiscard.disabled = isSaving;         // 13주차: 저장하는 동안 '처음부터 입력하기'도 잠금
  planForm.setAttribute("aria-busy", String(isSaving));
  planStatus.classList.remove("is-loading", "is-error");

  if (state === "loading") {
    planSubmit.textContent = "저장 중…";
    planStatus.textContent = "계획을 저장하고 있어요. 잠시만 기다려 주세요.";
    planStatus.classList.add("is-loading");
  } else if (state === "error") {
    planSubmit.textContent = "다시 시도";
    planStatus.textContent = message;
    planStatus.classList.add("is-error");
  } else {
    planSubmit.textContent = "계획 만들기";
    planStatus.textContent = "";
  }
}

// ---------- 20. submit: 최종 검사 → 저장 ----------
// '계획 만들기' 버튼 클릭과 입력칸에서 누른 Enter가 모두 이 submit 이벤트로 들어온다.
planForm.addEventListener("submit", function (event) {
  event.preventDefault();

  if (isSaving) {
    return;                                  // 저장 중에 다시 들어온 제출은 무시
  }

  // 1·2단계에서 Enter를 누르면 제출 대신 '다음'과 같이 동작
  if (currentStep < 3) {
    goNext(currentStep);
    return;
  }

  // 모든 단계를 다시 검사하고, 오류가 있으면 그 단계를 열어 첫 오류 칸으로
  for (let step = 1; step <= 2; step += 1) {
    if (!validateStep(step)) {
      showStep(step);
      focusFirstError(step);
      return;
    }
  }

  // 이름(name)이 있고 disabled가 아닌 칸의 값만 모임
  const data = new FormData(planForm);
  console.log("제출값:", Object.fromEntries(data));

  setSubmitState("loading");
  setTimeout(function () {
    savePlan(data);
  }, 1200);                                  // 서버 대신 저장에 걸리는 시간을 흉내
});

// 저장 결과: 성공이면 완료 화면, 실패면 입력값을 그대로 두고 다시 시도 안내
function savePlan(data) {
  if (simulateFail.checked) {
    setSubmitState("error", "저장하지 못했어요. (확인용 실패) 입력한 내용은 그대로 있어요. 체크를 해제하고 '다시 시도'를 눌러 주세요.");
    planSubmit.focus();
    return;
  }
  if (savedPlans.length >= maxPlans) {
    setSubmitState("error", "목록은 최대 " + maxPlans + "개까지라 저장하지 못했어요. 아래 '내 공부 계획'에서 다 끝난 계획을 지운 뒤 '다시 시도'를 눌러 주세요.");
    planSubmit.focus();
    return;
  }

  const plan = {
    id: Date.now(),
    subject: data.get("subject").trim(),
    goal: data.get("goal"),
    examDate: data.get("examDate") || "",            // 숨겨진(disabled) 칸이면 null → 빈 값
    timeText: studyTime.options[studyTime.selectedIndex].text,
    reminderTime: data.get("reminderTime") || "",
    savedDate: todayText(),
    done: false                                     // 12주차: 공부 중(false) / 완료(true)
  };
  savedPlans.push(plan);

  if (!storePlans()) {
    savedPlans.pop();
    setSubmitState("error", "브라우저 저장소에 저장하지 못했어요. 입력한 내용은 그대로 있어요. 잠시 뒤 '다시 시도'를 눌러 주세요.");
    planSubmit.focus();
    return;
  }

  setSubmitState("idle");
  planResult.textContent = plan.subject + " · " + goalText(plan.goal, plan.examDate) + " 계획을 저장했어요. "
    + "매일 " + plan.timeText + "씩 오늘의 할 일로 나눠 드릴게요."
    + (plan.reminderTime ? " 공부 알림은 " + reminderText(plan.reminderTime) + "에 보내 드려요." : "");
  planStart.textContent = "공부 계획 완성";
  planStart.disabled = true;
  showStep(4);

  clearDraft();                   // 13주차: 저장에 성공했으니 임시 보관한 작성 내용은 지움
  newPlanId = plan.id;
  currentFilter = "all";          // 다른 목표로 골라 보던 중이어도 방금 저장한 계획이 보이도록
  renderList("'" + plan.subject + "' 계획을 목록에 추가했어요.");
  document.querySelector("#planRestart").focus();
}

// ---------- 21. 다시 작성: 입력값 · 안내 문구 · 버튼 상태를 함께 초기화 ----------
function resetPlan() {
  clearDraft();                              // 13주차: 새로 쓰기 시작하면 임시 보관한 내용도 지움
  planForm.reset();                          // 입력·선택 값을 처음 값으로
  toggleArea(examArea, examDate, goalExam, false);
  toggleArea(reminderArea, reminderTime, wantReminder, false);
  clearError([subjectName], subjectField, subjectError);
  clearError(goalRadios, goalField, goalError);
  clearError([examDate], examArea, examError);
  clearError([reminderTime], reminderArea, reminderError);
  updateSubjectState();                      // 글자 수 0 / 20자, 안내 문구 처음으로
  setSubmitState("idle");
  planResult.textContent = "";

  planStart.textContent = "첫 공부 계획 만들기";
  planStart.disabled = false;
  showStep(1);
  subjectName.focus();
}

document.querySelector("#planRestart").addEventListener("click", resetPlan);

document.querySelector("#planGoList").addEventListener("click", function () {
  document.querySelector("#planList").scrollIntoView({ behavior: "smooth", block: "start" });
  focusCurrentFilter({ preventScroll: true });
});

// =====================================================================
// 13주차: 새로고침 뒤 이어 쓰기 (작성 중인 계획 임시 보관 · 복구 · 삭제)
//   저장: 입력하거나 선택을 바꿀 때, 1~3단계를 옮길 때
//   복구: 같은 탭에서 새로고침하면 값 → 조건부 칸 → 글자 수 → 단계 → 요약 순서로 되돌림
//   삭제: '처음부터 입력하기' · '새 계획 다시 작성' · 최종 저장 성공
// =====================================================================

// ---------- 21-1. 지금 작성 중인 값 + 단계를 하나로 모으기 ----------
function getDraftValues() {
  return {
    subject: subjectName.value,
    goal: selectedGoal(),
    examDate: examDate.value,
    studyTime: studyTime.value,
    reminder: wantReminder.checked,
    reminderTime: reminderTime.value,
    step: currentStep
  };
}

// 아무것도 쓰거나 고르지 않은 처음 양식이면 보관하지 않음
function hasDraftInput(draft) {
  return Boolean(draft.subject.trim() || draft.goal || draft.examDate ||
    draft.studyTime !== "60" || draft.reminder);
}

// ---------- 21-2. 임시 보관 ----------
function saveDraft() {
  const draft = getDraftValues();
  if (!hasDraftInput(draft)) {
    clearDraft();
    return;
  }
  try {
    sessionStorage.setItem(draftKey, JSON.stringify(draft));
    const savedMessage = "작성 중인 내용을 임시 보관했어요. 새로고침해도 이어서 쓸 수 있어요.";
    if (draftStatus.textContent !== savedMessage) {
      draftStatus.textContent = savedMessage;
    }
    draftDiscard.hidden = false;
  } catch (error) {
    draftStatus.textContent = "작성 중인 내용을 임시 보관하지 못했어요. 새로고침하면 작성 내용이 사라질 수 있어요.";
  }
}

planForm.addEventListener("input", saveDraft);
planForm.addEventListener("change", saveDraft);

// ---------- 21-3. 보관값 안전하게 읽기 (없거나 깨졌으면 null → 빈 양식) ----------
function readDraft() {
  try {
    const draft = JSON.parse(sessionStorage.getItem(draftKey));
    if (!draft || typeof draft.subject !== "string") {
      return null;
    }
    return draft;
  } catch (error) {
    return null;
  }
}

// ---------- 21-4. 값과 화면 상태를 함께 복구 ----------
function restoreDraft() {
  const draft = readDraft();
  if (!draft) {
    return;
  }

  // 1단계: 과목 (최대 20자) + 글자 수 · 조건 안내
  subjectName.value = draft.subject.slice(0, subjectMax);
  updateSubjectState();

  // 2단계: 목표 라디오 → 시험 날짜 칸 열기
  const goal = ["exam", "assignment", "review"].includes(draft.goal) ? draft.goal : "";
  goalRadios.forEach(function (radio) {
    radio.checked = radio.value === goal;
  });
  examDate.value = typeof draft.examDate === "string" ? draft.examDate : "";
  toggleArea(examArea, examDate, goalExam, goal === "exam");

  // 하루 공부 시간 (목록에 있는 값만, 아니면 기본 1시간)
  studyTime.value = ["30", "60", "120"].includes(draft.studyTime) ? draft.studyTime : "60";

  // 알림 체크 → 알림 시간 칸 열기
  wantReminder.checked = draft.reminder === true;
  const times = Array.from(reminderTime.options).map(function (option) { return option.value; });
  reminderTime.value = times.includes(draft.reminderTime) ? draft.reminderTime : "";
  toggleArea(reminderArea, reminderTime, wantReminder, wantReminder.checked);

  // 단계: 1~3만 허용. 과목이 2자 미만이면 1단계, 목표가 없으면 3단계 대신 2단계
  let step = Number.isInteger(draft.step) && draft.step >= 1 && draft.step <= 3 ? draft.step : 1;
  if (subjectName.value.trim().length < subjectMin) {
    step = 1;
  } else if (step === 3 && goal === "") {
    step = 2;
  }
  if (step === 3) {
    showSummary();
  }

  planFlow.hidden = false;
  planStart.setAttribute("aria-expanded", "true");
  showStep(step, false);
  draftStatus.textContent = "작성 중이던 계획을 불러왔어요. " + step + "단계부터 이어서 작성하세요.";
  draftDiscard.hidden = false;
}

// ---------- 21-5. 임시 보관 내용 지우기 / 처음부터 입력하기 ----------
function clearDraft() {
  try {
    sessionStorage.removeItem(draftKey);
  } catch (error) {
    /* 저장소에 접근할 수 없는 경우 — 지울 것도 없음 */
  }
  draftDiscard.hidden = true;
  draftStatus.textContent = "";
}

draftDiscard.addEventListener("click", function () {
  if (isSaving) {
    return;
  }
  resetPlan();                               // 임시값 삭제 + 양식 초기화 + 1단계 표시
  draftStatus.textContent = "처음부터 입력할 수 있어요.";
});

// =====================================================================
// 8주차(중간고사): 내 공부 계획 목록
//   완료 → 목록 카드 → 목표로 찾기 / 자세히 보기 / 삭제
//   (9주차: 저장은 계획 만들기 form의 submit에서 처리 — 위 20번)
// =====================================================================

// ---------- 22. 목록에 쓰는 요소와 상태 ----------
const filterButtons = document.querySelectorAll(".filter-button");   // 10주차: 목표 필터 버튼
const listMessage = document.querySelector("#listMessage");
const planItems = document.querySelector("#planItems");
const listEmpty = document.querySelector("#listEmpty");
const listEmptyTitle = document.querySelector("#listEmptyTitle");
const listEmptyText = document.querySelector("#listEmptyText");
const listShowAll = document.querySelector("#listShowAll");
const listSample = document.querySelector("#listSample");
const listNewPlan = document.querySelector("#listNewPlan");
const deleteConfirm = document.querySelector("#deleteConfirm");
const deleteText = document.querySelector("#deleteText");

const maxPlans = 5;               // 목록에 둘 수 있는 계획 수
const storageKey = "studymate-plans";
let savedPlans = loadPlans();     // Array: 저장한 계획 { id, subject, goal, examDate, timeText, reminderTime, savedDate, done }
let deleteTargetId = null;        // 삭제 팝업에서 지울 계획의 id
let newPlanId = null;             // 방금 저장해서 초록으로 강조할 계획의 id
let currentFilter = "all";        // 10주차: 지금 고른 목표 필터 (all / exam / assignment / review)
const openDetailIds = new Set();  // 12주차: '자세히 보기'를 펼쳐 둔 카드 id (목록을 다시 그려도 펼침 상태 유지)

// 새로고침해도 목록이 남도록 브라우저 저장소(localStorage)에 보관
// (저장소를 쓸 수 없는 브라우저에서는 빈 목록으로 시작)
function loadPlans() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

// 저장에 성공하면 true, 저장소를 쓸 수 없으면 false
function storePlans() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(savedPlans));
    return true;
  } catch (error) {
    console.log("저장소에 저장하지 못했습니다.", error);
    return false;
  }
}

// ---------- 23. 목록 그리기: 목표로 찾기 + 결과 없음 안내 ----------
// 시험 날짜까지 남은 날 (오늘 = 0, 지났으면 음수)
function daysUntil(dateText) {
  const oneDay = 24 * 60 * 60 * 1000;
  return Math.round((new Date(dateText) - new Date(todayText())) / oneDay);
}

function detailText(plan) {
  let text = "목표: " + goalNames[plan.goal];
  if (plan.goal === "exam") {
    const days = daysUntil(plan.examDate);
    if (days > 0) {
      text += " (시험일 " + plan.examDate + ", D-" + days + ")";
    } else if (days === 0) {
      text += " (시험일 " + plan.examDate + ", 오늘이 시험날이에요!)";
    } else {
      text += " (시험일 " + plan.examDate + " — 이미 지났어요. 다 끝난 계획이면 지워 주세요.)";
    }
  }
  text += " · 하루 " + plan.timeText;
  if (plan.reminderTime) {
    text += " · 알림 " + reminderText(plan.reminderTime);
  }
  return text + " · 저장한 날 " + plan.savedDate;
}

// ---------- 12주차: 카드 컴포넌트 ----------
// 태그 · 클래스 · 글을 받아 요소 하나를 만드는 작은 도우미
// (입력값은 textContent로만 넣어서 HTML 코드로 해석되지 않게 함)
function createText(tag, className, text) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  return element;
}

const goalIcons = { exam: "✎", assignment: "▤", review: "↻" };   // 목표별 장식 아이콘

// 카드 아래 한 줄 요약: "하루 2시간 · 알림 저녁 7시"
function metaText(plan) {
  let text = "하루 " + plan.timeText;
  text += plan.reminderTime ? " · 알림 " + reminderText(plan.reminderTime) : " · 알림 없음";
  return text;
}

// 계획 한 건(plan) → 카드 한 장(li). 모든 카드가 같은 구조, 상태만 plan.done 으로 달라짐
function createPlanCard(plan) {
  const isDone = plan.done === true;     // 예전에 저장한 계획(done 없음)은 '공부 중'
  const card = document.createElement("li");
  card.className = isDone ? "plan-card is-done" : "plan-card";
  card.classList.toggle("is-new", plan.id === newPlanId);
  card.dataset.id = plan.id;

  // ① 윗줄: 상태 라벨(색 + 글자) · 저장한 날
  const top = document.createElement("div");
  top.className = "plan-card-top";
  top.append(createText("span", "plan-state", isDone ? "✓ 완료" : "공부 중"));
  // 11주차: 방금 저장한 카드는 초록 테두리(색)만이 아니라 '방금 저장' 글자로도 알려 줌
  if (plan.id === newPlanId) {
    top.append(createText("span", "new-badge", "방금 저장"));
  }
  const date = new Date(plan.savedDate);
  if (!Number.isNaN(date.getTime())) {   // 올바른 날짜일 때만 표시
    const dateText = new Intl.DateTimeFormat("ko-KR", {
      year: "numeric", month: "long", day: "numeric"
    }).format(date);
    const time = createText("time", "plan-date", dateText + " 저장");
    time.dateTime = plan.savedDate;      // 기계가 읽는 값(2026-11-21)과 화면 글자를 나눔
    top.append(time);
  }

  // ② 목표 아이콘(장식) · 과목명 + 목표 이름표 · 요약
  const icon = createText("span", "plan-card-icon", goalIcons[plan.goal] || "•");
  icon.setAttribute("aria-hidden", "true");
  const title = document.createElement("h4");
  title.className = "plan-title";
  title.append(createText("span", "plan-title-text", plan.subject),
               createText("span", "goal-tag is-" + plan.goal, goalNames[plan.goal]));
  card.append(top, icon, title, createText("p", "plan-meta", metaText(plan)));

  // ③ 펼치는 내용(아코디언): 처음엔 접힘, 펼쳐 둔 카드는 다시 그려도 펼친 채로
  const isOpen = openDetailIds.has(plan.id);
  const detail = createText("p", "plan-card-detail", detailText(plan));
  detail.id = "detail-" + plan.id;
  detail.classList.toggle("is-past", plan.goal === "exam" && daysUntil(plan.examDate) < 0);
  detail.hidden = !isOpen;
  card.append(detail);

  // ④ 버튼 세 개: 같은 .button 규칙 + 우선순위만 다른 변형 클래스
  //    data-action = 어떤 행동인지, data-id = 어느 계획인지
  //    aria-label에 과목명을 넣어 카드가 여러 개여도 어느 계획의 버튼인지 구분
  const actions = document.createElement("div");
  actions.className = "plan-card-actions";

  const openButton = createText("button", "button button-secondary button-small",
    isOpen ? "접기" : "자세히 보기");
  openButton.type = "button";
  openButton.dataset.action = "open";
  openButton.dataset.id = plan.id;
  openButton.setAttribute("aria-expanded", String(isOpen));
  openButton.setAttribute("aria-controls", detail.id);
  openButton.setAttribute("aria-label", plan.subject + " 계획 " + openButton.textContent);

  const toggleButton = createText("button", "button button-primary button-small",
    isDone ? "다시 공부 중으로" : "완료로 표시");
  toggleButton.type = "button";
  toggleButton.dataset.action = "toggle";
  toggleButton.dataset.id = plan.id;
  toggleButton.setAttribute("aria-label", plan.subject + " 계획 " + toggleButton.textContent);

  const deleteButton = createText("button", "button button-text is-danger button-small", "삭제");
  deleteButton.type = "button";
  deleteButton.dataset.action = "delete";
  deleteButton.dataset.id = plan.id;
  deleteButton.setAttribute("aria-label", plan.subject + " 계획 삭제");

  actions.append(openButton, toggleButton, deleteButton);
  card.append(actions);
  return card;
}

// 10주차: 저장한 계획 배열에서 지금 고른 목표의 계획만 골라냄 (9주차 데이터 구조 그대로 사용)
function getVisiblePlans() {
  return savedPlans.filter(function (plan) {
    if (currentFilter === "all") return true;
    return plan.goal === currentFilter;
  });
}

// 필터 버튼: 고른 버튼만 is-active + aria-pressed="true", 버튼마다 해당 계획 수 표시
function updateFilterButtons() {
  filterButtons.forEach(function (button) {
    const filter = button.dataset.filter;
    const isSelected = filter === currentFilter;
    button.classList.toggle("is-active", isSelected);
    button.setAttribute("aria-pressed", String(isSelected));

    const count = filter === "all"
      ? savedPlans.length
      : savedPlans.filter(function (plan) { return plan.goal === filter; }).length;
    button.querySelector(".filter-count").textContent = count;
  });
}

function focusCurrentFilter(options) {
  document.querySelector('.filter-button[data-filter="' + currentFilter + '"]').focus(options);
}

// 목록을 지금 상태(savedPlans + 고른 목표)에 맞게 다시 그림
// 목록 · 필터 버튼 · 개수 문구 · 빈 상태를 모두 같은 visiblePlans 기준으로 갱신
// notice: 저장·삭제 직후 함께 보여 줄 문구
function renderList(notice) {
  const visiblePlans = getVisiblePlans();

  planItems.replaceChildren();
  visiblePlans.forEach(function (plan) {
    planItems.append(createPlanCard(plan));   // 12주차: 카드 한 장은 createPlanCard가 만듦
  });
  updateFilterButtons();

  // 개수 문구: 지금 화면에 보이는 계획 수를 안내
  let countText;
  if (savedPlans.length === 0) {
    countText = "저장한 계획 0개";
  } else if (currentFilter === "all") {
    countText = "전체 계획 " + visiblePlans.length + "개를 보여 주고 있어요. (최대 " + maxPlans + "개)";
  } else {
    countText = "'" + goalNames[currentFilter] + "' 계획 " + visiblePlans.length + "개를 보여 주고 있어요. (전체 " + savedPlans.length + "개)";
  }
  // 12주차: 상태별 개수도 함께 (공부 중 / 완료)
  if (visiblePlans.length > 0) {
    const doneCount = visiblePlans.filter(function (plan) { return plan.done === true; }).length;
    countText += " 공부 중 " + (visiblePlans.length - doneCount) + "개 · 완료 " + doneCount + "개.";
  }
  if (notice) {
    countText = notice + " " + countText;
  }
  listMessage.textContent = countText;

  // 결과 없음: ① 저장한 계획이 아예 없을 때  ② 고른 목표에 맞는 계획만 없을 때
  planItems.hidden = visiblePlans.length === 0;
  listEmpty.hidden = visiblePlans.length > 0;
  if (savedPlans.length === 0) {
    listEmptyTitle.textContent = "아직 저장한 계획이 없어요.";
    listEmptyText.textContent = "'첫 공부 계획 만들기'에서 계획을 만들면 여기에 저장돼요. 목록 기능을 먼저 보고 싶다면 예시 계획을 넣어 볼 수도 있어요.";
    listShowAll.hidden = true;
    listSample.hidden = false;
    listNewPlan.textContent = "첫 공부 계획 만들기";
  } else if (visiblePlans.length === 0) {
    listEmptyTitle.textContent = "'" + goalNames[currentFilter] + "' 목표로 저장한 계획이 없어요.";
    listEmptyText.textContent = "위에서 다른 목표를 고르거나 '전체 보기'를 눌러 보세요. 이 목표로 새 계획을 만들 수도 있어요.";
    listShowAll.hidden = false;
    listSample.hidden = true;
    listNewPlan.textContent = "새 계획 만들기";
  }
}

// 필터 버튼 click: 고른 목표를 기억하고 목록을 다시 그림
function setFilter(filter) {
  currentFilter = filter;
  newPlanId = null;
  renderList();
  console.log("선택한 필터: " + filter);
}

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setFilter(button.dataset.filter);
  });
});

// 결과 없음 → 다른 선택 1: 전체 보기
listShowAll.addEventListener("click", function () {
  setFilter("all");
  focusCurrentFilter();
});

// 결과 없음(전체가 빔) → 예시 계획 3개를 넣어 목록 · 필터를 바로 확인
// 과제 제출 예시는 일부러 넣지 않아 '고른 목표에만 결과 없음' 안내도 확인할 수 있게 함
function dateAfter(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return date.getFullYear() + "-" + month + "-" + day;
}

listSample.addEventListener("click", function () {
  const now = Date.now();
  const samples = [
    { id: now, subject: "데이터베이스", goal: "exam", examDate: dateAfter(14), timeText: "2시간", reminderTime: "19:00", savedDate: todayText() },
    { id: now + 1, subject: "운영체제", goal: "exam", examDate: dateAfter(21), timeText: "1시간", reminderTime: "", savedDate: todayText() },
    { id: now + 2, subject: "영어 단어", goal: "review", examDate: "", timeText: "30분", reminderTime: "07:00", savedDate: todayText() }
  ];
  savedPlans = samples;
  if (!storePlans()) {
    savedPlans = [];
    listMessage.textContent = "브라우저 저장소를 쓸 수 없어 예시 계획을 넣지 못했어요.";
    return;
  }
  newPlanId = null;
  currentFilter = "all";
  renderList("예시 계획 3개를 넣었어요.");
  focusCurrentFilter();
});

// 결과 없음 → 다른 선택 2: 계획 만들기 흐름을 1단계부터 다시 열기
// 12주차: 같은 동작을 왼쪽 메뉴의 '＋ 새 공부 계획 만들기' 링크도 쓰므로 함수 하나로 묶음
function openPlanFlow() {
  // 13주차: 작성 중이던 내용이 있으면 지우지 않고 그 화면을 그대로 열어 줌
  // (지우고 싶으면 안내 옆 '처음부터 입력하기'를 누름)
  if (!(currentStep <= 3 && hasDraftInput(getDraftValues()))) {
    resetPlan();
  }
  planFlow.hidden = false;
  planStart.setAttribute("aria-expanded", "true");
  planFlow.scrollIntoView({ behavior: "smooth", block: "start" });
  subjectName.focus({ preventScroll: true });
}

listNewPlan.addEventListener("click", openPlanFlow);

// ---------- 24. 카드 버튼: 자세히 보기 / 완료 표시 / 삭제 ----------
// 카드는 다시 그릴 때마다 새로 만들어지므로 목록(ul) 하나에 click을 연결하고,
// 누른 버튼의 data-action(행동)과 data-id(어느 계획)를 읽어 처리한다.
planItems.addEventListener("click", function (event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }
  const plan = savedPlans.find(function (p) {
    return String(p.id) === button.dataset.id;
  });
  if (!plan) {
    return;
  }

  // 자세히 보기 ↔ 접기 (아코디언): 버튼 글자 · aria-expanded · 내용 표시를 함께 바꿈
  if (button.dataset.action === "open") {
    const detail = document.getElementById(button.getAttribute("aria-controls"));
    const isOpen = detail.hidden;          // 숨겨져 있었으면 이제 연다
    detail.hidden = !isOpen;
    if (isOpen) openDetailIds.add(plan.id);
    else openDetailIds.delete(plan.id);
    button.textContent = isOpen ? "접기" : "자세히 보기";
    button.setAttribute("aria-label", plan.subject + " 계획 " + button.textContent);
    button.setAttribute("aria-expanded", String(isOpen));
    return;
  }

  // 12주차: 완료로 표시 ↔ 다시 공부 중으로 — 데이터를 바꾸고 저장한 뒤 목록을 다시 그림
  if (button.dataset.action === "toggle") {
    const wasDone = plan.done === true;
    plan.done = !wasDone;
    if (!storePlans()) {
      plan.done = wasDone;                 // 저장 실패: 화면도 원래대로
      listMessage.textContent = "브라우저 저장소에 저장하지 못해 상태를 바꾸지 못했어요.";
      return;
    }
    newPlanId = null;
    renderList("'" + plan.subject + "' 계획을 " + (plan.done ? "완료로 표시했어요." : "다시 공부 중으로 바꿨어요."));
    // 다시 그려진 같은 카드의 같은 버튼으로 초점을 돌려 키보드 사용자가 위치를 잃지 않게
    const sameButton = planItems.querySelector('button[data-action="toggle"][data-id="' + plan.id + '"]');
    if (sameButton) sameButton.focus();
    return;
  }

  // 삭제: 바로 지우지 않고 확인 팝업(모달)으로 한 번 더 묻기
  deleteTargetId = plan.id;
  deleteText.textContent = plan.subject + " · " + goalNames[plan.goal] + " · 하루 " + plan.timeText
    + " — 지운 계획은 되돌릴 수 없어요.";
  deleteConfirm.showModal();
});

// 11주차: Esc 키로 팝업을 닫아도 '취소'와 똑같이 처리하고, 커서는 선택한 필터로 돌려놓음
deleteConfirm.addEventListener("cancel", function () {
  deleteTargetId = null;
});

// 취소: 팝업만 닫고 목록은 그대로
document.querySelector("#deleteCancel").addEventListener("click", function () {
  deleteConfirm.close();
  deleteTargetId = null;
});

// 삭제 확정: 목록에서 빼고 다시 그림
document.querySelector("#deleteSubmit").addEventListener("click", function () {
  const target = savedPlans.find(function (plan) {
    return plan.id === deleteTargetId;
  });
  savedPlans = savedPlans.filter(function (plan) {
    return plan.id !== deleteTargetId;
  });
  storePlans();
  deleteConfirm.close();

  openDetailIds.delete(deleteTargetId);
  deleteTargetId = null;
  newPlanId = null;
  renderList("'" + target.subject + "' 계획을 지웠어요.");
  focusCurrentFilter();
});

// 처음 열었을 때 저장돼 있던 목록을 그림
renderList();

// =====================================================================
// 10주차: 내비게이션과 현재 위치
//   메뉴 클릭 · 스크롤 · 새로고침 · 뒤로 가기 후에도
//   주소(#hash) · 메뉴 표시(is-current, aria-current) · 실제 화면이 같은 곳을 가리키게 한다.
//   좁은 화면에서는 '메뉴 열기' 버튼으로 같은 메뉴를 열고 닫는다.
// =====================================================================

// ---------- 25. 메뉴에 쓰는 요소 ----------
const siteHeader = document.querySelector(".site-header");
const mainNav = document.querySelector("#main-nav");
const menuToggle = document.querySelector("#menu-toggle");
const navLinks = document.querySelectorAll(".main-nav a");
const mobileQuery = window.matchMedia("(max-width: 900px)");   // 12주차: 900px 이하 = 접이식 메뉴 (901px 이상 = 왼쪽 메뉴)
const sidebarCta = document.querySelector(".sidebar-cta");

// 12주차: 위에 붙은 머리말이 본문을 가리는 높이. 왼쪽 메뉴(넓은 화면)일 때는 본문을 가리지 않으므로 0
function headerOffset() {
  return mobileQuery.matches ? siteHeader.offsetHeight : 0;
}

// 메뉴가 가리키는 영역들 (메뉴 순서 = 화면 순서)
const navSections = Array.from(navLinks).map(function (link) {
  return document.querySelector(link.getAttribute("href"));
});

// ---------- 26. 현재 메뉴 표시: 한 메뉴만 is-current + aria-current="location" ----------
// 12주차: 한 페이지 안의 위치이므로 "page" 대신 "location"으로 알림
function setCurrentNav(hash) {
  const hasMatch = Array.from(navLinks).some(function (link) {
    return link.getAttribute("href") === hash;
  });

  navLinks.forEach(function (link, index) {
    // 주소에 맞는 메뉴가 없으면(처음 열었을 때 등) 첫 메뉴를 현재 위치로
    const current = hasMatch ? link.getAttribute("href") === hash : index === 0;
    link.classList.toggle("is-current", current);
    if (current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });

  // 11주차: 브라우저 탭 제목도 지금 위치에 맞춤 → 여러 탭을 열어 두거나 화면 읽기 프로그램을 써도 위치를 알 수 있음
  const currentLink = document.querySelector('.main-nav a[aria-current="location"]');
  const pageName = currentLink ? currentLink.textContent.trim() : "서비스 소개";
  document.title = pageName + " | 공부메이트";
}

// ---------- 27. 지금 화면에 보이는 영역 찾기 ----------
// 머리말 바로 아래 선을 지나간 영역 중 마지막 영역 = 지금 보고 있는 영역
// (페이지 맨 아래에 닿으면 짧은 마지막 영역은 위까지 올라올 수 없으므로 따로 처리)
function findSectionInView() {
  const line = headerOffset() + 40;
  const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;

  if (atBottom) {
    // 메뉴로 이동해 온 영역이 화면 안에 보이면 그 영역, 아니면 마지막 영역
    const target = navSections.find(function (section) {
      return "#" + section.id === window.location.hash;
    });
    if (target) {
      const top = target.getBoundingClientRect().top;
      if (top >= 0 && top < window.innerHeight) return target;
    }
    return navSections[navSections.length - 1];
  }

  let found = navSections[0];
  navSections.forEach(function (section) {
    if (section.getBoundingClientRect().top <= line) {
      found = section;
    }
  });
  return found;
}

// 화면 위치 → 메뉴 표시 + 주소를 함께 맞춤
// 주소는 replaceState로만 바꿔서 스크롤할 때마다 방문 기록이 쌓이지 않게 함
function updateCurrentNav() {
  const section = findSectionInView();
  const hash = "#" + section.id;

  if (window.location.hash !== hash && !(window.location.hash === "" && section === navSections[0])) {
    history.replaceState(null, "", hash);
  }
  setCurrentNav(hash);
}

// 스크롤은 아주 자주 일어나므로 화면을 그릴 때 한 번만 계산
let navTicking = false;
window.addEventListener("scroll", function () {
  if (navTicking) return;
  navTicking = true;
  requestAnimationFrame(function () {
    navTicking = false;
    updateCurrentNav();
  });
});

// 메뉴 클릭 · 뒤로/앞으로 가기로 주소가 바뀌면 바로 메뉴 표시를 바꿈
window.addEventListener("hashchange", function () {
  setCurrentNav(window.location.hash);
});

// ---------- 28. 머리말 높이 → 영역 제목이 머리말에 가려지지 않게 (CSS scroll-margin-top) ----------
function updateHeaderHeight() {
  if (mainNav.classList.contains("is-open")) return;   // 메뉴가 펼쳐진 높이는 쓰지 않음
  document.documentElement.style.setProperty("--header-height", headerOffset() + "px");
}

// ---------- 29. 모바일 메뉴 열기 / 닫기 ----------
// 실제 표시(is-open) · 버튼 문구 · aria-expanded를 한 함수에서 함께 바꿈
function setMenuOpen(isOpen) {
  mainNav.classList.toggle("is-open", isOpen);
  menuToggle.textContent = isOpen ? "메뉴 닫기" : "메뉴 열기";
  menuToggle.setAttribute("aria-expanded", String(isOpen));
}

menuToggle.addEventListener("click", function () {
  const isOpen = !mainNav.classList.contains("is-open");
  setMenuOpen(isOpen);
  console.log(isOpen ? "메뉴를 열었습니다." : "메뉴를 닫았습니다.");
});

// 목적지를 고르면: 메뉴를 닫고(작은 화면을 콘텐츠에 돌려줌) 이동은 링크 기본 동작 그대로
navLinks.forEach(function (link) {
  link.addEventListener("click", function () {
    setMenuOpen(false);
    setCurrentNav(link.getAttribute("href"));
  });
});

// 12주차: 왼쪽 메뉴의 '＋ 새 공부 계획 만들기' → 이용 방법 영역으로 가서 계획 만들기 1단계를 바로 엶
sidebarCta.addEventListener("click", function (event) {
  event.preventDefault();
  history.replaceState(null, "", "#steps");
  setCurrentNav("#steps");
  openPlanFlow();
});

// Esc 키로도 닫고, 커서를 버튼으로 돌려줌
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && mainNav.classList.contains("is-open")) {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

// 화면이 넓어지면 펼침 상태를 초기화 (넓은 화면은 항상 메뉴가 보임)
mobileQuery.addEventListener("change", function () {
  setMenuOpen(false);
  updateHeaderHeight();
});
window.addEventListener("resize", updateHeaderHeight);

// ---------- 30. 처음 열 때 · 새로고침 후 ----------
// 주소의 #으로 먼저 표시하고, 브라우저가 스크롤 위치를 되돌린 뒤 실제 화면 기준으로 다시 맞춤
updateHeaderHeight();
setCurrentNav(window.location.hash);
restoreDraft();                     // 13주차: 같은 탭에서 새로고침했다면 작성 중이던 계획을 불러옴 (한 번만 호출)
window.addEventListener("load", function () {
  updateHeaderHeight();
  updateCurrentNav();
});
