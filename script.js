// Base mapping of moods to color groups (inspired by color psychology)
const moodColorMap = {
  happy: ["Yellow", "Orange", "Pink", "Peach", "Bright Gold"],
  energetic: ["Red", "Maroon", "Coral", "Crimson"],
  calm: ["Blue", "Baby Blue", "Green", "Mint", "Olive"],
  romantic: ["Pink", "Red", "Maroon", "Coral"],
  confident: ["Black", "Navy", "Dark Grey", "Bright Gold"],
  relaxed: ["Blue", "Green", "Yellow"],
  sad: ["Dark Grey", "Black", "Blue"],
  playful: ["Orange", "Bright Gold", "Pink", "Coral"],
};

const dayColorMap = {
  Sunday: ["Orange", "Crimson", "Bright Gold"],
  Monday: ["White", "Cream", "Silver"],
  Tuesday: ["Red", "Maroon", "Coral"],
  Wednesday: ["Green", "Olive", "Mint"],
  Thursday: ["Yellow", "Mustard", "Gold"],
  Friday: ["Pink", "Peach", "Baby Blue"],
  Saturday: ["Black", "Navy", "Dark Grey"],
};

const skinToneMap = {
  fair: ["White", "Pink", "Blue", "Baby Blue", "Peach", "Silver"],
  medium: ["Yellow", "Green", "Olive", "Coral", "Gold", "Mustard"],
  dark: ["Red", "Maroon", "Crimson", "Orange", "Mint", "Navy", "Black"],
};

const skinToneGroups = {
  very_fair: "fair",
  fair: "fair",
  light_medium: "medium",
  medium: "medium",
  olive: "medium",
  dark: "dark",
  deep_dark: "dark",
  ebony: "dark",
  mahogany: "dark",
};

function getBasicSkinToneGroup(skinTone) {
  return skinToneGroups[skinTone] || "medium";
}

// Returns ordered suggestions based on skin tone, day, mood, and owned colors
function getSuggestedColors(skinTone, ownedColors, day, mood) {
  const basicSkinTone = getBasicSkinToneGroup(skinTone);
  const dayColors = dayColorMap[day] || [];
  const skinColors = skinToneMap[basicSkinTone] || [];
  const moodColors = moodColorMap[mood] || [];

  // Combine moodColors with dayColors and skinColors; prioritize intersection sets
  let suggestionsSet = new Set();

  // Priority 1: Intersection of mood + day + skin tone + owned
  ownedColors.forEach((color) => {
    if (
      moodColors.includes(color) &&
      dayColors.includes(color) &&
      skinColors.includes(color)
    ) {
      suggestionsSet.add(color);
    }
  });

  // Priority 2: Intersection of mood + day + owned
  ownedColors.forEach((color) => {
    if (moodColors.includes(color) && dayColors.includes(color)) {
      suggestionsSet.add(color);
    }
  });

  // Priority 3: Intersection of mood + skin tone + owned
  ownedColors.forEach((color) => {
    if (moodColors.includes(color) && skinColors.includes(color)) {
      suggestionsSet.add(color);
    }
  });

  // Priority 4: Mood + owned
  ownedColors.forEach((color) => {
    if (moodColors.includes(color)) {
      suggestionsSet.add(color);
    }
  });

  // Priority 5: Day + owned
  ownedColors.forEach((color) => {
    if (dayColors.includes(color)) {
      suggestionsSet.add(color);
    }
  });

  // Priority 6: Skin tone + owned
  ownedColors.forEach((color) => {
    if (skinColors.includes(color)) {
      suggestionsSet.add(color);
    }
  });

  // Priority 7: all owned colors
  ownedColors.forEach((color) => {
    suggestionsSet.add(color);
  });

  // Convert set to array preserving order of ownedColors
  let suggestions = [];
  ownedColors.forEach((color) => {
    if (suggestionsSet.has(color)) suggestions.push(color);
  });

  return suggestions;
}

// UI elements
const step1 = document.getElementById("step1");
const step2 = document.getElementById("step2");
const skinToneSelect = document.getElementById("skinTone");
const ownedColorsInput = document.getElementById("ownedColors");
const startBtn = document.getElementById("startBtn");

const daySelect = document.getElementById("daySelect");
const moodSelect = document.getElementById("moodSelect");
const getSuggestionBtn = document.getElementById("getSuggestionBtn");
const suggestionArea = document.getElementById("suggestionArea");
const nextSuggestionBtn = document.getElementById("nextSuggestionBtn");
const restartBtn = document.getElementById("restartBtn");

let currentSkinTone = "";
let currentOwnedColors = [];
let currentDay = "";
let currentMood = "";
let suggestedColors = [];
let suggestionIndex = 0;

startBtn.onclick = () => {
  currentSkinTone = skinToneSelect.value;
  const colorsRaw = ownedColorsInput.value.trim();
  if (!currentSkinTone) {
    alert("Please select your skin tone.");
    return;
  }
  if (!colorsRaw) {
    alert("Please enter your owned dress colors.");
    return;
  }
  currentOwnedColors = colorsRaw
    .split(",")
    .map((c) => c.trim())
    .filter((c) => c);

  if (currentOwnedColors.length === 0) {
    alert("Please enter at least one owned color.");
    return;
  }

  step1.classList.add("hidden");
  step2.classList.remove("hidden");

  suggestionArea.innerHTML = "";
  nextSuggestionBtn.classList.add("hidden");
  restartBtn.classList.add("hidden");
};

getSuggestionBtn.onclick = () => {
  currentDay = daySelect.value;
  currentMood = moodSelect.value;
  if (!currentDay) {
    alert("Please select a day.");
    return;
  }
  if (!currentMood) {
    alert("Please select a mood.");
    return;
  }

  suggestedColors = getSuggestedColors(
    currentSkinTone,
    currentOwnedColors,
    currentDay,
    currentMood
  );
  suggestionIndex = 0;

  if (suggestedColors.length === 0) {
    suggestionArea.innerHTML =
      "Sorry, no matching colors found based on your input.";
    nextSuggestionBtn.classList.add("hidden");
    restartBtn.classList.remove("hidden");
    return;
  }
  showSuggestion();

  nextSuggestionBtn.classList.remove("hidden");
  restartBtn.classList.add("hidden");
};

nextSuggestionBtn.onclick = () => {
  suggestionIndex++;
  if (suggestionIndex >= suggestedColors.length) {
    suggestionArea.innerHTML =
      "No more alternative colors available.<br>Have a great and stylish day!";
    nextSuggestionBtn.classList.add("hidden");
    restartBtn.classList.remove("hidden");
    return;
  }
  showSuggestion();
};

function showSuggestion() {
  suggestionArea.innerHTML = `Suggested color for <b>${currentDay}</b> when you're feeling <b>${currentMood}</b>: <span style="color:#1976d2; font-weight:bold;">${suggestedColors[suggestionIndex]}</span>`;
}

restartBtn.onclick = () => {
  currentSkinTone = "";
  currentOwnedColors = [];
  currentDay = "";
  currentMood = "";
  suggestedColors = [];
  suggestionIndex = 0;

  skinToneSelect.selectedIndex = 0;
  ownedColorsInput.value = "";
  daySelect.selectedIndex = 0;
  moodSelect.selectedIndex = 0;

  step2.classList.add("hidden");
  step1.classList.remove("hidden");

  suggestionArea.innerHTML = "";
  nextSuggestionBtn.classList.add("hidden");
  restartBtn.classList.add("hidden");
};
