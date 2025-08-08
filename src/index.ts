import "./styles/style.css";
import { Game } from "./game";

window.addEventListener("DOMContentLoaded", () => {
  const game = new Game();
  game.init();
});
