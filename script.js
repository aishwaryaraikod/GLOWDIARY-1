const PRODUCT_NAMES = {
  Low: {
    Cleanser: "Simple Daily Gentle Cleanser",
    Serum: "The Ordinary Target Serum",
    Moisturizer: "Pond's Light Hydration Gel",
    Sunscreen: "Minimalist SPF 50 Sunscreen",
    "Face Mask": "DIY Oatmeal and Aloe Mask",
  },
  Medium: {
    Cleanser: "Cetaphil Skin Friendly Cleanser",
    Serum: "Minimalist Active Care Serum",
    Moisturizer: "Neutrogena Hydro Boost Gel",
    Sunscreen: "Aqualogica SPF 50 Sunscreen",
    "Face Mask": "Plum Green Tea Face Mask",
  },
  High: {
    Cleanser: "La Roche-Posay Toleriane Cleanser",
    Serum: "Clinique Smart Clinical Serum",
    Moisturizer: "CeraVe Advanced Moisturizing Cream",
    Sunscreen: "Bioderma Photoderm SPF 50",
    "Face Mask": "Laneige Water Sleeping Mask",
  },
};

const WEEKLY_PLANNER = {
  Mon: "Basic",
  Tue: "Hydrate",
  Wed: "Exfoliate",
  Thu: "Repair",
  Fri: "Mask",
  Sat: "Recovery",
  Sun: "Hydrate",
};

function field(name) {
  return document.querySelector(`[name="${name}"]`);
}

function clean(text) {
  return String(text || "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[char]));
}

function titleCase(text) {
  return String(text || "")
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function estimateSkinType(profile) {
  const scores = { Oily: 0, Dry: 0, Combination: 0, Sensitive: 0 };
  if (profile.quizOily) {
    scores.Oily += 2;
    scores.Combination += 1;
  }
  if (profile.quizTight) {
    scores.Dry += 2;
    scores.Sensitive += 1;
  }
  if (profile.quizIrritated) {
    scores.Sensitive += 3;
  }
  if (!profile.quizOily && !profile.quizTight && !profile.quizIrritated) {
    scores.Combination += 1;
  }
  return Object.entries(scores).sort((a, b) => b[1] - a[1])[0][0];
}

function ageAdvice(age) {
  if (age < 20) {
    return {
      group: "Under 20",
      recommendation: "Focus on gentle cleansing, moisturizer, and daily sunscreen.",
      active: "Barrier support",
    };
  }
  if (age < 30) {
    return {
      group: "20-30",
      recommendation: "Add Vitamin C in the morning for glow and antioxidant support.",
      active: "Vitamin C",
    };
  }
  if (age < 40) {
    return {
      group: "30+",
      recommendation: "Add a beginner-friendly retinol at night two to three times weekly.",
      active: "Retinol",
    };
  }
  return {
    group: "40+",
    recommendation: "Use peptides for firmness and pair them with gentle retinol if tolerated.",
    active: "Peptides",
  };
}

function cleanserFor(skinType) {
  return {
    Oily: "Gel cleanser with niacinamide or salicylic acid",
    Dry: "Cream cleanser with glycerin or ceramides",
    Combination: "Balanced low-pH foaming cleanser",
    Sensitive: "Fragrance-free soothing cleanser",
  }[skinType];
}

function serumFor(concern, ageActive, timeOfDay) {
  if (concern === "Acne") return timeOfDay === "Night" ? "Salicylic acid serum" : "Niacinamide serum";
  if (concern === "Pigmentation") return timeOfDay === "Night" ? "Alpha arbutin serum" : "Vitamin C serum";
  if (concern === "Anti-aging") return timeOfDay === "Night" ? "Retinol serum" : "Peptide or Vitamin C serum";
  if (ageActive === "Vitamin C" && timeOfDay === "Morning") return "Vitamin C serum";
  if (ageActive === "Retinol" && timeOfDay === "Night") return "Gentle retinol serum";
  if (ageActive === "Peptides") return "Peptide serum";
  return "Hydrating hyaluronic acid serum";
}

function moisturizerFor(skinType) {
  return {
    Oily: "Lightweight oil-free gel moisturizer",
    Dry: "Rich ceramide moisturizer",
    Combination: "Light lotion for balanced hydration",
    Sensitive: "Calming fragrance-free moisturizer",
  }[skinType];
}

function sunscreenFor(skinType) {
  return {
    Oily: "Matte gel sunscreen SPF 50",
    Dry: "Hydrating cream sunscreen SPF 50",
    Combination: "Lightweight hybrid sunscreen SPF 50",
    Sensitive: "Mineral sunscreen SPF 50",
  }[skinType];
}

function scoreProfile(profile) {
  let score = 70;
  if (profile.skinType === "Sensitive") score -= 5;
  if (profile.concern === "Acne") score -= 8;
  else if (profile.concern === "Pigmentation") score -= 6;
  else if (profile.concern === "Anti-aging") score -= 4;
  else score += 8;

  if (profile.age < 20) score += 8;
  else if (profile.age < 30) score += 5;
  else if (profile.age < 40) score += 1;
  else score -= 2;

  if (profile.budget === "High") score += 5;
  else if (profile.budget === "Medium") score += 3;

  return Math.max(35, Math.min(100, score));
}

function listItems(items) {
  return Object.entries(items)
    .map(([step, detail]) => `<li><span>${clean(step)}</span><b>${clean(detail)}</b></li>`)
    .join("");
}

function productCards(profile, morning) {
  const products = PRODUCT_NAMES[profile.budget] || PRODUCT_NAMES.Medium;
  const cards = [
    ["Cleanser", products.Cleanser],
    ["Serum", products.Serum],
    ["Moisturizer", products.Moisturizer],
    ["Sunscreen", products.Sunscreen],
    ["Face Mask", products["Face Mask"]],
  ];

  return cards
    .map(([category, name]) => {
      const reason = category === "Sunscreen" ? morning["Sunscreen SPF 50"] : morning[category] || "Weekly support";
      return `<div><i>${clean(category.charAt(0))}</i><b>${clean(category)}</b><span>${clean(name)} - ${clean(reason)}</span></div>`;
    })
    .join("");
}

function tips(profile) {
  const dos = ["Drink enough water.", "Apply sunscreen daily.", "Maintain a skincare routine."];
  const donts = ["Sleep with makeup.", "Skip moisturizer.", "Over-exfoliate."];

  if (profile.skinType === "Sensitive") {
    dos.push("Patch test new products first.");
    donts.push("Use strongly fragranced products.");
  }
  if (profile.concern === "Acne") {
    dos.push("Keep pillow covers and phone screens clean.");
    donts.push("Pick or squeeze pimples.");
  }
  if (profile.concern === "Pigmentation") {
    dos.push("Reapply sunscreen when outdoors.");
    donts.push("Ignore dark spots without sun protection.");
  }
  if (profile.concern === "Anti-aging") {
    dos.push("Introduce retinol slowly at night.");
    donts.push("Use retinol without daytime sunscreen.");
  }

  return { dos, donts };
}

function renderTips(items) {
  return items.map((item) => `<p>${clean(item)}</p>`).join("");
}

window.generate = function () {
  const report = document.querySelector(".report");
  const profile = {
    name: titleCase(field("name").value) || "Friend",
    age: Number.parseInt(field("age").value, 10) || 20,
    skinType: field("skin_type").value || "Combination",
    concern: field("concern").value || "None",
    budget: field("budget").value || "Medium",
    quizOily: field("quiz_oily").checked,
    quizTight: field("quiz_tight").checked,
    quizIrritated: field("quiz_irritated").checked,
  };

  profile.age = Math.max(8, Math.min(100, profile.age));
  const estimatedSkinType = estimateSkinType(profile);
  const advice = ageAdvice(profile.age);
  const morning = {
    Cleanser: cleanserFor(profile.skinType),
    Serum: serumFor(profile.concern, advice.active, "Morning"),
    Moisturizer: moisturizerFor(profile.skinType),
    "Sunscreen SPF 50": sunscreenFor(profile.skinType),
  };
  const night = {
    Cleanser: cleanserFor(profile.skinType),
    Serum: serumFor(profile.concern, advice.active, "Night"),
    Moisturizer: moisturizerFor(profile.skinType),
  };
  const weekly = Object.entries(WEEKLY_PLANNER)
    .map(([day, task]) => `<span>${clean(day)}<br><b>${clean(task)}</b></span>`)
    .join("");
  const skinTips = tips(profile);
  const score = scoreProfile(profile);

  report.innerHTML = `
    <div class="report-head">
      <div>
        <p>Personalized glow report for ${clean(profile.name)}</p>
        <h2>Your Skincare Routine</h2>
        <p class="hint">Quiz estimate: ${clean(estimatedSkinType)} skin. ${clean(advice.recommendation)}</p>
      </div>
      <div class="score">
        <strong>${score}</strong>
        <span>/100</span>
      </div>
    </div>

    <div class="grid">
      <article class="card">
        <h3>Morning Routine</h3>
        <ul class="steps">${listItems(morning)}</ul>
      </article>
      <article class="card">
        <h3>Night Routine</h3>
        <ul class="steps">${listItems(night)}</ul>
      </article>
    </div>

    <article class="card">
      <h3>Product Recommendations</h3>
      <div class="products">${productCards(profile, morning)}</div>
    </article>

    <article class="card">
      <h3>Weekly Skincare Planner</h3>
      <div class="week">${weekly}</div>
    </article>

    <div class="grid">
      <article class="card tips">
        <h3>Do's</h3>
        ${renderTips(skinTips.dos)}
      </article>
      <article class="card tips">
        <h3>Don'ts</h3>
        ${renderTips(skinTips.donts)}
      </article>
    </div>
  `;
};
