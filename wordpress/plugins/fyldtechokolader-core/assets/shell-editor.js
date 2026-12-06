wp.domReady(() => {
  const editor = wp.data?.dispatch("core/editor");
  editor?.removeEditorPanel?.("taxonomy-panel-chokolade_typer");
  editor?.removeEditorPanel?.("taxonomy-panel-chokolade_skaltype");
});

document.addEventListener("change", (event) => {
  const checkbox = event.target.closest("[data-ft-shell-types] input[type=checkbox]");
  if (!checkbox?.checked) return;

  const checked = checkbox.closest("fieldset").querySelectorAll("input:checked");
  if (checked.length > 2) checkbox.checked = false;
});
