const API_URL = "http://localhost:8081/api/email/generate";

const emailContentEl = document.getElementById("emailContent");
const modeEl = document.getElementById("mode");
const toneEl = document.getElementById("tone");
const generateBtn = document.getElementById("generateBtn");
const statusEl = document.getElementById("status");
const outputEl = document.getElementById("output");
const copyBtn = document.getElementById("copy-btn");

// Optional: load last used mode & tone from storage
chrome.storage.sync.get(["ewa_mode", "ewa_tone"], (data) => {
  if (data.ewa_mode) modeEl.value = data.ewa_mode;
  if (data.ewa_tone !== undefined) toneEl.value = data.ewa_tone;
});

generateBtn.addEventListener("click", async () => {
  const emailContent = emailContentEl.value.trim();
  const mode = modeEl.value;
  const tone = toneEl.value;

  if (!emailContent) {
    statusEl.textContent = "Please paste some email content.";
    return;
  }

  statusEl.textContent = "Generating...";
  outputEl.style.display = "none";
  copyBtn.style.display = "none";
  outputEl.textContent = "";

  // save preferences
  chrome.storage.sync.set({ ewa_mode: mode, ewa_tone: tone });

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ emailContent, tone, mode })
    });

    if (!res.ok) {
      throw new Error("Server returned " + res.status);
    }

    const text = await res.text(); // backend returns plain String
    outputEl.textContent = text;
    outputEl.style.display = "block";
    copyBtn.style.display = "inline-block";
    statusEl.textContent = "Done ✔";
  } catch (err) {
    console.error(err);
    statusEl.textContent =
      "Error: " + (err.message || "Could not connect to backend.");
  }
});

copyBtn.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(outputEl.textContent);
    statusEl.textContent = "Copied to clipboard. Paste it in Gmail!";
  } catch (err) {
    statusEl.textContent = "Could not copy – please copy manually.";
  }
});
