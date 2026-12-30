import { parse } from "yaml";
import type { EventDef, ConditionDef, ActionDef } from "./types";

/** The text lines of an event, with the keys of a YAML file or of a Tiled object. */
type EventText = Record<string, unknown>;

interface EventBox {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

interface YamlFile {
  events: Record<string, EventBox & { type?: string }>;
}

/** An object of a map's object layer, as Tiled writes it to JSON. Positions are in pixels. */
export interface TiledObject {
  name: string;
  type?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  properties?: { name: string; value: unknown }[];
}

/** `actions` in a YAML file, or `act1`, `act2`, ..., `act10` on a Tiled object. */
function linesOf(text: EventText, prefix: "cond" | "act" | "behav"): string[] {
  return Object.keys(text)
    .filter((key) => key.startsWith(prefix))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .flatMap((key) => text[key] ?? [])
    .map(String);
}

function parseConditionString(s: string): ConditionDef {
  const parts = s.trim().split(/\s+/);
  const operator = parts[0] as "is" | "not";
  const type = parts[1];
  const rest = parts.slice(2).join(" ");
  const args = rest ? rest.split(",").map((a) => a.trim()) : [];
  return { operator, type, args };
}

function parseActionString(s: string): ActionDef {
  const spaceIdx = s.indexOf(" ");
  if (spaceIdx === -1) {
    return { type: s.trim(), args: [] };
  }
  const type = s.slice(0, spaceIdx).trim();
  const rest = s.slice(spaceIdx + 1).trim();
  const args = rest.split(",").map((a) => a.trim());
  return { type, args };
}

function toEventDef(id: number, name: string, text: EventText, box: EventBox): EventDef {
  const conditions = linesOf(text, "cond").map(parseConditionString);
  const actions = linesOf(text, "act").map(parseActionString);
  for (const behav of linesOf(text, "behav").reverse()) {
    const [kind, npc] = behav.trim().split(/\s+/);
    if (kind !== "talk") {
      console.error(`Event "${name}": unknown behavior "${kind}"`);
      continue;
    }
    conditions.unshift(
      { operator: "is", type: "char_facing_char", args: ["player", npc] },
      { operator: "is", type: "button_pressed", args: ["INTERACT"] },
    );
    actions.unshift({ type: "char_face", args: [npc, "player"] });
  }
  const { x, y, width, height } = box;
  return {
    id,
    name,
    x,
    y,
    width,
    height,
    type: text.type === "init" ? "init" : "event",
    conditions,
    actions,
  };
}

export function loadEventsFromYaml(yamlText: string): EventDef[] {
  const { events } = parse(yamlText) as YamlFile;
  return Object.entries(events).map(([name, entry], i) =>
    toEventDef(i + 1, name, entry as EventText, entry),
  );
}

/** The events that a map file holds itself, as objects of type `event` or `init`. */
export function loadEventsFromTiled(objects: TiledObject[], tileSize: number): EventDef[] {
  return objects
    .filter((object) => object.type === "event" || object.type === "init")
    .map((object, i) => {
      const text = Object.fromEntries((object.properties ?? []).map((p) => [p.name, p.value]));
      const [x, y, width, height] = [object.x, object.y, object.width, object.height].map((v) =>
        Math.trunc(v / tileSize),
      );
      return toEventDef(
        i + 1,
        object.name,
        { ...text, type: object.type },
        { x, y, width, height },
      );
    });
}
