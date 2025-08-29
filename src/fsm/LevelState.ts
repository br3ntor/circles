import { Game } from "../game";
import { State } from "./State";
import { IGameContext } from "../core/GameContext";

export abstract class LevelState extends State {
  constructor(game: Game, context: IGameContext) {
    super(game, context);
  }
}
