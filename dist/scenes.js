"use strict";

const cover = document.querySelector(".home-cover");
const scenes = [...cover.querySelectorAll(".scene")];
const controls = cover.querySelector(".scene-controls");
const choices = [...controls.querySelectorAll(".scene-choice")];
const playback = controls.querySelector(".scene-playback");
const caption = cover.querySelector(".scene-caption");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let currentScene = 0;
let autoplay = !motionPreference.matches;
let onScreen = true;
let timer;

function selectScene(index) {
  scenes[currentScene].classList.remove("is-current");
  choices[currentScene].setAttribute("aria-pressed", "false");
  currentScene = index;
  scenes[index].classList.add("is-current");
  choices[index].setAttribute("aria-pressed", "true");
  caption.textContent = scenes[index].dataset.caption;
}

function scheduleScene() {
  window.clearTimeout(timer);
  const running = autoplay && onScreen && !document.hidden;
  cover.dataset.playing = String(running);
  playback.classList.toggle("is-paused", !autoplay);
  playback.setAttribute("aria-label", autoplay ? "背景の自動切り替えを停止" : "背景の自動切り替えを再生");
  if (running) {
    timer = window.setTimeout(() => {
      selectScene((currentScene + 1) % scenes.length);
      scheduleScene();
    }, 8000);
  }
}

choices.forEach((choice, index) => {
  choice.addEventListener("click", () => {
    autoplay = false;
    selectScene(index);
    scheduleScene();
  });
});
playback.addEventListener("click", () => {
  autoplay = !autoplay;
  scheduleScene();
});
cover.addEventListener("focusin", event => {
  if (autoplay && event.target.matches(":focus-visible")) {
    autoplay = false;
    scheduleScene();
  }
});
motionPreference.addEventListener("change", () => {
  autoplay = !motionPreference.matches;
  scheduleScene();
});
document.addEventListener("visibilitychange", scheduleScene);
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    scheduleScene();
  });
  observer.observe(cover);
}
controls.hidden = false;
scheduleScene();
