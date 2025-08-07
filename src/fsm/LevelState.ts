import { Game } from "../game";
import { State } from "./State";

export abstract class LevelState extends State {
  constructor(game: Game) {
    super(game);
  }
}
