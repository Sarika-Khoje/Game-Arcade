const gameTabs = document.querySelectorAll(".game-tab");
const gameViews = document.querySelectorAll(".game-view");

gameTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    const selected = tab.dataset.game;

    if (window.snakeGame) window.snakeGame.stop();
    if (window.jungleRun) window.jungleRun.stop();
    gameTabs.forEach(item => item.classList.toggle("active", item === tab));
    gameViews.forEach(view => view.classList.remove("active"));
    document.getElementById(`${selected}-game`).classList.add("active");
  });
});
