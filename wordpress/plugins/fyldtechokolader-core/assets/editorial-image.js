document.addEventListener("click", (event) => {
  const button = event.target.closest("[data-ft-choose-image], [data-ft-remove-image]");
  if (!button) return;

  const field = button.closest("[data-ft-editorial-image]");
  const input = field.querySelector("input");
  const preview = field.querySelector("[data-ft-image-preview]");
  const image = preview.querySelector("img");
  const remove = field.querySelector("[data-ft-remove-image]");

  const setImage = (id, url) => {
    input.value = id;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    image.src = url || "data:,";
    preview.hidden = !url;
    remove.hidden = !id;
  };

  if (button === remove) {
    setImage("", "");
    field.querySelector("[data-ft-choose-image]").focus();
    return;
  }

  const library = wp.media({
    title: "Vælg billede",
    button: { text: "Brug billede" },
    library: { type: "image" },
    multiple: false,
  });
  library.on("select", () => {
    const selection = library.state().get("selection").first()?.toJSON();
    if (selection) setImage(selection.id, selection.sizes?.thumbnail?.url ?? selection.url);
  });
  library.open();
});
