function loadOptionalPhotos() {
  document.querySelectorAll(".optional-photo[data-photo-sources]").forEach((image) => {
    const frame = image.closest("[data-photo-frame]");
    const candidates = image.dataset.photoSources.split("|").filter(Boolean);
    let candidateIndex = 0;

    const tryNextPhoto = () => {
      if (candidateIndex >= candidates.length) {
        image.hidden = true;
        frame.classList.remove("has-photo");
        return;
      }
      image.src = candidates[candidateIndex];
      candidateIndex += 1;
    };

    image.addEventListener("load", () => {
      image.hidden = false;
      frame.classList.add("has-photo");
      if (frame.dataset.photoFrame === "dining-room") {
        frame.parentElement.querySelector('[data-photo-credit="available"]').hidden = false;
        frame.parentElement.querySelector('[data-photo-credit="pending"]').hidden = true;
      } else {
        frame.querySelector("[data-illustration-label]").hidden = true;
        frame.querySelector("[data-photo-label]").hidden = false;
      }
    });
    image.addEventListener("error", tryNextPhoto);
    tryNextPhoto();
  });
}

document.addEventListener("DOMContentLoaded", loadOptionalPhotos);
