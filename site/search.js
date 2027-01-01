// Shows only the entries that fit what was typed. Without this script the whole list stays.
const form = document.querySelector("[data-search]");
const input = form.querySelector("input");
const entries = [...document.querySelectorAll("[data-words]")];
const none = document.querySelector("[data-none]");
form.hidden = false;
form.addEventListener("submit", (event) => event.preventDefault());
input.addEventListener("input", () => {
  const words = input.value.toLowerCase().split(/\s+/u).filter(Boolean);
  for (const entry of entries)
    entry.hidden = !words.every((word) => entry.dataset.words.includes(word));
  none.hidden = entries.some((entry) => !entry.hidden);
});
