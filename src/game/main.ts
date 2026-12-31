import { AUTO, Core, Game, Scale } from "phaser";
import { SCREEN_W, SCREEN_H } from "./screen";
import { ensureUiFontLoaded, refreshCrispResolution } from "./ui/textStyle";
import { IntroScene } from "./scenes/IntroScene";
import { TitleScene } from "./scenes/TitleScene";
import { OverworldScene } from "./scenes/OverworldScene";
import { CombatScene } from "./scenes/CombatScene";
import { MathProblemScene } from "./scenes/MathProblemScene";
import { CutsceneScene } from "./scenes/CutsceneScene";
import { PictureScene } from "./scenes/PictureScene";
import { MapWaitScene } from "./scenes/MapWaitScene";
import { PauseMenuScene } from "./scenes/PauseMenuScene";
import { PartyScreen } from "./scenes/PartyScreen";
import { JournalScene } from "./scenes/JournalScene";
import { PickMonsterScene } from "./scenes/PickMonsterScene";
import { TradeScene } from "./scenes/TradeScene";
import { MonsterInfoScene } from "./scenes/MonsterInfoScene";
import { PartyMonsterScene } from "./scenes/PartyMonsterScene";
import { DaycareScene } from "./scenes/DaycareScene";
import { EvolutionScene } from "./scenes/EvolutionScene";
import { MissionScene } from "./scenes/MissionScene";
import { PhoneScene } from "./scenes/PhoneScene";
import { RadioScene } from "./scenes/RadioScene";
import { PlayerCardScene } from "./scenes/PlayerCardScene";
import { TechniquesScene } from "./scenes/TechniquesScene";
import { LevelUpPopupScene } from "./scenes/LevelUpPopupScene";
import { StorageScene } from "./scenes/StorageScene";
import { ShopScene } from "./scenes/ShopScene";
import { BagScene } from "./scenes/BagScene";
import { unlockAudioOnInput } from "./audio";
import { OptionsScene } from "./scenes/OptionsScene";
import { SaveSlotsScene } from "./scenes/SaveSlotsScene";
import { SkillTreeScene } from "./scenes/SkillTreeScene";
import { debugBridge } from "./debug";
import { countPlaytime } from "./playtime";

const config: Phaser.Types.Core.GameConfig = {
  type: AUTO,
  width: SCREEN_W,
  height: SCREEN_H,
  parent: "game-container",
  backgroundColor: "#1a1a2e",
  pixelArt: true,
  // audio.ts plays all sound. Phaser would open a second audio context.
  audio: { noAudio: true },
  // WindowCanvas puts dialogs and choice menus on top of the game canvas.
  dom: { createContainer: true },
  scale: {
    // We size the canvas ourselves on every parent resize (see
    // snapToIntegerZoom below) so pixel art lands on whole pixels.
    // FIT would otherwise pick a fractional zoom (e.g. 7.5× at 1920×1080).
    mode: Scale.NONE,
    autoCenter: Scale.CENTER_BOTH,
  },
  // Phaser starts the first one on boot.
  scene: [
    IntroScene,
    TitleScene,
    OverworldScene,
    CombatScene,
    MathProblemScene,
    CutsceneScene,
    PauseMenuScene,
    PartyScreen,
    PickMonsterScene,
    TradeScene,
    JournalScene,
    StorageScene,
    DaycareScene,
    MonsterInfoScene,
    PartyMonsterScene,
    TechniquesScene,
    EvolutionScene,
    PlayerCardScene,
    PhoneScene,
    MissionScene,
    RadioScene,
    LevelUpPopupScene,
    ShopScene,
    BagScene,
    SaveSlotsScene,
    OptionsScene,
    SkillTreeScene,
    // Last, so that they are in front of the others.
    PictureScene,
    MapWaitScene,
  ],
};

/**
 * Snap the canvas to the largest integer zoom that still fits the viewport.
 * Phaser's FIT mode would pick a fractional scale (e.g. 7.5× at 1920×1080),
 * which causes shimmering on tile-edge pixels and inconsistent text rendering
 * for pixel-art games. We compute floor(min(W/256, H/144)) and call setZoom
 * directly; a small letterbox at the edges is the acceptable cost.
 */
function snapToIntegerZoom(game: Game) {
  const baseW = game.scale.gameSize.width;
  const baseH = game.scale.gameSize.height;
  // Use the actual window — Phaser's parent measurements lag behind window
  // resize on some browsers, and a "parent" element only exists if the host
  // page provided one.
  const winW = window.innerWidth;
  const winH = window.innerHeight;
  const fitZoom = Math.min(winW / baseW, winH / baseH);
  const intZoom = Math.max(1, Math.floor(fitZoom));
  if (game.scale.zoom !== intZoom) {
    game.scale.setZoom(intZoom);
    // Text objects rasterise their internal canvas at construction time
    // against the then-current zoom. When the user resizes the window
    // into a new integer-zoom band, every existing Text would render its
    // old canvas at the new scale and pick up the same gray AA halo we
    // worked around in textStyle.addText. Re-snap them to the new zoom.
    refreshCrispResolution(intZoom);
  }
}

const StartGame = async (parent: string): Promise<Game> => {
  // PressStart2P must be in the FontFaceSet before Phaser's first paint,
  // otherwise the title screen briefly renders in the fallback Arial. The
  // browser is already fetching the .ttf via `@font-face` in style.css; we
  // just need to await that handle here. `finally` so a font-fetch failure
  // still boots the game (with a fallback face).
  await ensureUiFontLoaded();

  unlockAudioOnInput();
  const game = new Game({ ...config, parent });
  countPlaytime(game);

  const apply = () => snapToIntegerZoom(game);
  game.events.once(Core.Events.READY, () => {
    apply();
    window.addEventListener("resize", apply);
  });

  if (import.meta.env.DEV) {
    window.A = debugBridge;
  }

  return game;
};

export default StartGame;
