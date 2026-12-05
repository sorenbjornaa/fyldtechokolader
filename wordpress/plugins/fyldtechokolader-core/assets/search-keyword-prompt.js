document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-ft-copy-prompt]");
  if (!button) return;

  const panel = button.closest("[data-ft-keyword-prompt]");
  const prompt = panel.querySelector("textarea");
  const status = panel.querySelector("[data-ft-copy-status]");

  try {
    await navigator.clipboard.writeText(prompt.value);
    status.textContent = "Prompten er kopieret.";
  } catch {
    prompt.closest("details").open = true;
    prompt.focus();
    prompt.select();
    status.textContent = "Markér og kopiér prompten manuelt.";
  }
});
