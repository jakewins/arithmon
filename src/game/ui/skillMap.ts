/** Works out where the skill screen draws each skill and the lines between them. */

export const BOX_W = 16;
export const BOX_H = 12;
/** From one column to the next. */
const COLUMN_STEP = 28;
/** Clear space between two boxes in a column, and beside a line that goes past them. */
const BOX_GAP = 4;
const LINE_GAP = 3;
/** Enough for the order and the places to settle with 36 skills. */
const ORDER_SWEEPS = 24;
const PLACE_SWEEPS = 200;

export interface Point {
  x: number;
  y: number;
}

export interface SkillBox<Id> {
  id: Id;
  column: number;
  /** The top left corner. */
  x: number;
  y: number;
}

export interface SkillLink<Id> {
  from: Id;
  to: Id;
  points: Point[];
}

export interface SkillMap<Id> {
  boxes: SkillBox<Id>[];
  links: SkillLink<Id>[];
  width: number;
  height: number;
}

interface Skill<Id> {
  id: Id;
  prerequisites: Id[];
}

/** A box, or a place where a line goes through a column. */
interface Slot<Id> {
  id: Id | null;
  before: Slot<Id>[];
  after: Slot<Id>[];
  centerY: number;
}

function mean(values: number[]): number {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/** Each skill is one column to the right of its last prerequisite. */
export function layOutSkills<Id extends string>(skills: Skill<Id>[]): SkillMap<Id> {
  const byId = new Map(skills.map((skill) => [skill.id, skill]));
  const columnOf = new Map<Id, number>();
  const findColumn = (id: Id): number => {
    const known = columnOf.get(id);
    if (known !== undefined) return known;
    const column = Math.max(-1, ...byId.get(id)!.prerequisites.map(findColumn)) + 1;
    columnOf.set(id, column);
    return column;
  };
  const needs = (id: Id, other: Id): boolean =>
    byId.get(id)!.prerequisites.some((direct) => direct === other || needs(direct, other));

  const columns: Slot<Id>[][] = [];
  const slotOf = new Map<Id, Slot<Id>>();
  const addSlot = (id: Id | null, column: number): Slot<Id> => {
    const slot: Slot<Id> = { id, before: [], after: [], centerY: 0 };
    (columns[column] ??= []).push(slot);
    return slot;
  };
  for (const { id } of skills) slotOf.set(id, addSlot(id, findColumn(id)));

  const paths = skills.flatMap(({ id, prerequisites }) =>
    prerequisites
      // A line that other lines already make needs no drawing.
      .filter((from) => !prerequisites.some((other) => other !== from && needs(other, from)))
      .map((from) => {
        const slots = [slotOf.get(from)!];
        for (let i = findColumn(from) + 1; i < findColumn(id); i++) slots.push(addSlot(null, i));
        slots.push(slotOf.get(id)!);
        for (const [i, slot] of slots.slice(1).entries()) {
          slots[i].after.push(slot);
          slot.before.push(slots[i]);
        }
        return { from, to: id, slots };
      }),
  );

  uncross(columns);
  spread(columns);

  const centers = columns.flat().map(({ centerY }) => centerY);
  const top = Math.min(...centers) - BOX_H / 2;
  const bottom = Math.max(...centers) + BOX_H / 2;
  const pointOf = (slot: Slot<Id>, column: number): Point => ({
    x: column * COLUMN_STEP,
    y: Math.round(slot.centerY - top),
  });
  return {
    boxes: skills.map(({ id }) => {
      const column = findColumn(id);
      const { x, y } = pointOf(slotOf.get(id)!, column);
      return { id, column, x, y: y - BOX_H / 2 };
    }),
    links: paths.map(({ from, to, slots }) => ({
      from,
      to,
      points: slots.flatMap((slot, i) => {
        const left = pointOf(slot, findColumn(from) + i);
        // Flat past the boxes of a column, so that it touches none.
        const right = { x: left.x + BOX_W, y: left.y };
        if (i === 0) return [right];
        return i === slots.length - 1 ? [left] : [left, right];
      }),
    })),
    width: (columns.length - 1) * COLUMN_STEP + BOX_W,
    height: Math.round(bottom - top),
  };
}

function countCrossings<Id>(columns: Slot<Id>[][]): number {
  let count = 0;
  for (const [i, column] of columns.slice(1).entries()) {
    const rowOf = new Map(columns[i].map((slot, row) => [slot, row]));
    const lines = column.flatMap(({ before }, to) =>
      before.map((slot) => ({ from: rowOf.get(slot)!, to })),
    );
    for (const [j, a] of lines.entries()) {
      for (const b of lines.slice(j + 1)) {
        if ((a.from - b.from) * (a.to - b.to) < 0) count++;
      }
    }
  }
  return count;
}

/** Orders each column by the places of its neighbours, and keeps the best order found. */
function uncross<Id>(columns: Slot<Id>[][]): void {
  let best = columns.map((column) => [...column]);
  let fewest = countCrossings(columns);
  const keepIfBetter = () => {
    const count = countCrossings(columns);
    if (count < fewest) [best, fewest] = [columns.map((column) => [...column]), count];
    return count;
  };
  const sortBy = (column: Slot<Id>[], next: Slot<Id>[], side: "before" | "after") => {
    const rowOf = new Map(next.map((slot, row) => [slot, row]));
    const wish = new Map(
      column.map((slot, row) => {
        const rows = slot[side].map((other) => rowOf.get(other)!);
        return [slot, rows.length > 0 ? mean(rows) : row];
      }),
    );
    column.sort((a, b) => wish.get(a)! - wish.get(b)!);
  };
  for (let sweep = 0; sweep < ORDER_SWEEPS; sweep++) {
    // Turns the order of slots with equal wishes, to try more orders.
    for (const [i, column] of columns.entries()) if ((sweep + i) % 2 === 0) column.reverse();
    for (let i = 1; i < columns.length; i++) sortBy(columns[i], columns[i - 1], "before");
    keepIfBetter();
    for (let i = columns.length - 2; i >= 0; i--) sortBy(columns[i], columns[i + 1], "after");
    // Swap neighbours while that helps.
    let count = keepIfBetter();
    for (const column of columns) {
      for (let row = 1; row < column.length; row++) {
        const swap = () => ([column[row - 1], column[row]] = [column[row], column[row - 1]]);
        swap();
        const swapped = keepIfBetter();
        if (swapped < count) count = swapped;
        else swap();
      }
    }
  }
  for (const [i, column] of best.entries()) columns[i] = column;
}

/** The least space between the centers of two slots in a column. */
function spaceBetween<Id>(a: Slot<Id>, b: Slot<Id>): number {
  const boxes = [a, b].filter(({ id }) => id !== null).length;
  if (boxes === 2) return BOX_H + BOX_GAP;
  return boxes === 1 ? BOX_H / 2 + LINE_GAP : LINE_GAP;
}

/** Moves each slot towards its neighbours, without a change of order, so that lines are straight. */
function spread<Id>(columns: Slot<Id>[][]): void {
  for (let sweep = 0; sweep < PLACE_SWEEPS; sweep++) {
    const order = sweep % 2 === 0 ? columns : [...columns].reverse();
    for (const column of order) {
      const offsets = [0];
      for (const [i, slot] of column.slice(1).entries()) {
        offsets.push(offsets[i] + spaceBetween(column[i], slot));
      }
      // Slots that want to be too close form a group, which goes to the middle of their wishes.
      const groups: number[][] = [];
      for (const [row, slot] of column.entries()) {
        const others = [...slot.before, ...slot.after];
        const wish = others.length > 0 ? mean(others.map(({ centerY }) => centerY)) : slot.centerY;
        let group = [wish - offsets[row]];
        while (groups.length > 0 && mean(groups[groups.length - 1]) > mean(group)) {
          group = [...groups.pop()!, ...group];
        }
        groups.push(group);
      }
      const starts = groups.flatMap((group) => group.map(() => mean(group)));
      for (const [row, slot] of column.entries()) slot.centerY = starts[row] + offsets[row];
    }
  }
}
