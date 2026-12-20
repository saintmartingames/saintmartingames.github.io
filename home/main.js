"use strict";

const soon = document.querySelector("#soon");
document.querySelector("#profile").addEventListener("click", () => soon.showModal());
soon.addEventListener("click", event => {
  if (event.target === soon) soon.close();
});

document.querySelector("#random").addEventListener("click", () => {
  const games = document.querySelectorAll(".games a.game");
  const selected = games[Math.floor(Math.random() * games.length)];
  window.location.assign(selected.href);
});
document.querySelector(".tools").hidden = false;
