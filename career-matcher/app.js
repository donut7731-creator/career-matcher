document.addEventListener("DOMContentLoaded", () => {
  // 1. ระบบสลับโหมด 2 โหมด
  const tabBtns = document.querySelectorAll(".tab-btn");
  const sections = document.querySelectorAll(".mode-section");

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(b => b.classList.remove("active"));
      sections.forEach(s => s.classList.remove("active"));

      btn.classList.add("active");
      const targetMode = btn.getAttribute("data-mode");
      document.getElementById(`${targetMode}-section`).classList.add("active");
    });
  });

  // 2. ฟังก์ชันสร้างการ์ดอาชีพ (ใช้ร่วมกันทั้ง 2 โหมด)
  function createCareerCard(career, matchScore = null) {
    const card = document.createElement("div");
    card.className = "career-card";

    const matchBadge = matchScore !== null
      ? `<span class="badge badge-match">ความเหมาะสม ${matchScore}%</span>`
      : `<span class="badge badge-match">งบ: ${career.budgetLabel}</span>`;

    card.innerHTML = `
      <div>
        <div class="card-top-badges">
          <span class="badge badge-age">วัย ${career.ages.join(", ")} ปี</span>
          ${matchBadge}
        </div>
        <h4>${career.title}</h4>
        <p class="career-desc">${career.description}</p>
        <div class="struggle-preview">
          <strong>⚠️ ความท้าทายหลัก:</strong> ${career.difficulties[0]}
        </div>
      </div>
      <button class="detail-btn" data-id="${career.id}">อ่านวิธีเริ่มต้น & เจาะลึกความยากลำบาก</button>
    `;

    card.querySelector(".detail-btn").addEventListener("click", () => openCareerModal(career));
    return card;
  }

  // 3. ระบบโหมด 1: จับคู่อาชีพ (Career Matcher)
  const matchBtn = document.getElementById("match-btn");
  const resetBtn = document.getElementById("reset-btn");
  const resultsContainer = document.getElementById("match-results-container");
  const matchCardsGrid = document.getElementById("match-cards-grid");
  const matchSummaryText = document.getElementById("match-summary-text");

  matchBtn.addEventListener("click", () => {
    const selectedAge = document.querySelector('input[name="age"]:checked')?.value;
    const selectedBudget = document.querySelector('input[name="budget"]:checked')?.value;
    const selectedSkills = Array.from(document.querySelectorAll('input[name="skills"]:checked'))
      .map(cb => cb.value);

    // คำนวณคะแนนความเหมาะสมของแต่ละอาชีพ
    const scoredCareers = CAREERS_DATA.map(career => {
      let score = 0;

      // ตรงช่วงอายุ (+40 คะแนน)
      if (career.ages.includes(selectedAge)) score += 40;

      // ตรงงบประมาณ (+30 คะแนน)
      if (career.budgets.includes(selectedBudget)) score += 30;

      // ตรงความสามารถ (+30 คะแนน แบ่งตามสัดส่วนทักษะที่ตรง)
      if (selectedSkills.length > 0) {
        const matchedSkillsCount = career.skills.filter(s => selectedSkills.includes(s)).length;
        const skillScore = Math.round((matchedSkillsCount / Math.max(selectedSkills.length, 1)) * 30);
        score += Math.min(skillScore + (matchedSkillsCount > 0 ? 10 : 0), 30);
      } else {
        score += 15; // กรณีไม่ได้ติ๊กเลือกทักษะเลย
      }

      return { career, score: Math.min(score, 100) };
    });

    // กรองเฉพาะที่ได้คะแนน 50% ขึ้นไป และเรียงจากมากไปน้อย
    const topMatches = scoredCareers
      .filter(item => item.score >= 50)
      .sort((a, b) => b.score - a.score);

    matchCardsGrid.innerHTML = "";
    resultsContainer.classList.remove("hidden");

    if (topMatches.length === 0) {
      matchSummaryText.textContent = "ยังไม่พบอาชีพที่ตรงเงื่อนไขทั้งหมด ลองปรับเปลี่ยนงบประมาณหรือเลือกความสามารถเพิ่มเติมนะคะ";
    } else {
      matchSummaryText.textContent = `พบ ${topMatches.length} อาชีพที่เป็นไปได้สำหรับวัย ${selectedAge} ปี (งบ ${selectedBudget} บาท)`;
      topMatches.forEach(item => {
        matchCardsGrid.appendChild(createCareerCard(item.career, item.score));
      });
    }

    resultsContainer.scrollIntoView({ behavior: "smooth" });
  });

  resetBtn.addEventListener("click", () => {
    document.querySelectorAll('input[name="skills"]').forEach(cb => cb.checked = false);
    resultsContainer.classList.add("hidden");
  });

  // 4. ระบบโหมด 2: คลังสำรวจอาชีพทั้งหมด (Career Encyclopedia)
  const encyclopediaGrid = document.getElementById("encyclopedia-grid");
  const searchInput = document.getElementById("search-input");
  const filterAgeSelect = document.getElementById("filter-age-select");
  const filterBudgetSelect = document.getElementById("filter-budget-select");
  const totalCountSpan = document.getElementById("total-count");

  function renderEncyclopedia() {
    const keyword = searchInput.value.trim().toLowerCase();
    const ageFilter = filterAgeSelect.value;
    const budgetFilter = filterBudgetSelect.value;

    const filtered = CAREERS_DATA.filter(career => {
      const matchKeyword =
        career.title.toLowerCase().includes(keyword) ||
        career.description.toLowerCase().includes(keyword) ||
        career.difficulties.some(d => d.toLowerCase().includes(keyword));

      const matchAge = ageFilter === "all" || career.ages.includes(ageFilter);
      const matchBudget = budgetFilter === "all" || career.budgets.includes(budgetFilter);

      return matchKeyword && matchAge && matchBudget;
    });

    totalCountSpan.textContent = filtered.length;
    encyclopediaGrid.innerHTML = "";

    filtered.forEach(career => {
      encyclopediaGrid.appendChild(createCareerCard(career));
    });
  }

  searchInput.addEventListener("input", renderEncyclopedia);
  filterAgeSelect.addEventListener("change", renderEncyclopedia);
  filterBudgetSelect.addEventListener("change", renderEncyclopedia);

  // แสดงรายการทั้งหมดทันทีเมื่อเปิดหน้าเว็บ
  renderEncyclopedia();

  // 5. ระบบเปิด-ปิด Modal รายละเอียดอาชีพ
  const modal = document.getElementById("career-modal");
  const modalBody = document.getElementById("modal-body");
  const closeModalBtn = document.getElementById("close-modal-btn");

  function openCareerModal(career) {
    modalBody.innerHTML = `
      <div class="card-top-badges">
        <span class="badge badge-age">ช่วงวัยที่เหมาะสม: ${career.ages.join(", ")} ปี</span>
        <span class="badge badge-match">งบประมาณตั้งต้น: ${career.budgetLabel}</span>
      </div>
      <h2 style="margin-top: 8px; color: #2e8b6e;">${career.title}</h2>
      <p style="margin-top: 8px;">${career.description}</p>

      <div class="modal-section">
        <h4>🚀 สิ่งที่ต้องทำเพื่อให้เกิดผล (Step-by-Step)</h4>
        <ul>
          ${career.actionSteps.map(step => `<li>${step}</li>`).join("")}
        </ul>
      </div>

      <div class="modal-section pain-box">
        <h4>⚠️ ความยากลำบากและอุปสรรคที่คนทำอาชีพนี้ต้องเจอ</h4>
        <ul>
          ${career.difficulties.map(diff => `<li>${diff}</li>`).join("")}
        </ul>
      </div>

      <div class="modal-section">
        <h4>💡 แนวทางรับมือและคำแนะนำเพิ่มเติม</h4>
        <p>${career.advice}</p>
      </div>
    `;
    modal.classList.remove("hidden");
  }

  closeModalBtn.addEventListener("click", () => modal.classList.add("hidden"));
  modal.querySelector(".modal-backdrop").addEventListener("click", () => modal.classList.add("hidden"));
});