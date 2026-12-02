import type { ComponentType } from "react";
import { BASE_GRADIENT } from "./kit/sceneTokens";
import Flappy from "./game/Flappy";
import Minesweeper from "./game/Minesweeper";
import Pacman from "./game/Pacman";
import Snake from "./game/Snake";

interface CoverSceneProps {
   tint: string;
   variant?: string;
}

const GAMES: Record<string, ComponentType<{ tint: string }>> = {
   pacman: Pacman,
   minesweeper: Minesweeper,
   snake: Snake,
   flappy: Flappy,
};
const DEFAULT_GAME = "pacman";

const GameScene = ({ tint, variant = DEFAULT_GAME }: CoverSceneProps) => {
   const Game = GAMES[variant] ?? Pacman;
   if (import.meta.env.DEV && !Object.hasOwn(GAMES, variant)) {
      console.warn(
         `GameScene: unknown variant "${variant}", rendering "${DEFAULT_GAME}"`,
      );
   }

   return (
      <div
         aria-hidden="true"
         style={{
            position: "absolute",
            inset: 0,
            overflow: "hidden",
            background: BASE_GRADIENT,
         }}
      >
         <Game tint={tint} />
      </div>
   );
};

export default GameScene;
