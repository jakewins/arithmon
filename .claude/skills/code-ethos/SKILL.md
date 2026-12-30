---
name: code-ethos
description: Use when you are planning, writing or reviewing Arithmon TypeScript code, including tests and QA scripts
user-invocable: true
---

# Code Ethos

We are a TypeScript shop: Phaser for the game, Vite to build it, falling back to Bash for small scripts.

We write *pragmatic* maintainable code, in the spirit of the Go Proverbs, modified as:

- Clear is better than clever.
- A little copying is better than a little dependency.
- Pure until it hurts, impure until it works
- Don't communicate by sharing memory, share memory by communicating.
- The bigger the interface, the weaker the abstraction.
- Errors are values.
- Don't just check errors, handle them gracefully.

We delay factoring when writing new code - start if possible with a single function and, perhaps, some interfaces or type aliases solving our problem; as that gets unwieldy we factor out another function, interface, class as needed.
Adding modules means we need to name things, and that's hard; prefer keeping the modules a bit chunky so we don't need to decide on major structure too early.
Modules of up to 800 or so LoC are fine, past that we do need to start breaking things up.

Name a function for what it does or returns; functions that do something should have verb-like names, trivial functions that just return something should have noun-like names.

Choose names for where they will be read: there, the name must tell its subject apart from the names around it.
Leave out what the context already makes clear, and include what it does not.
A local in a small function can be just `hp`; the same concept used more broadly may need `currentHp`, and across the app `enemyCurrentHp`.
Union members and fields sit beside siblings, so they usually need their subject too (`"capture_success"`, not `"success"`).

## Tests

Write tests. Not too many. Mostly integration.

Every test we keep is a liability that must pay for itself.
Fast integration tests that hold *domain rules* and *external behavior* in place are better than dozens of near-identical unit tests.
They cover a lot of ground with little maintenance, require fewer stubs and focus on defining the game's behavior.
They help refactoring confidently, unlike unit tests that change when refactoring internals.

For example, you might write a test suite for combat that runs the full `CombatMachine` with real monsters and techniques and does 99% of the testing and assertion through `submitAction` and the events it returns; if you have this you'll need nearly no other testing.

Some of the work we do is already held in place by a broad suite, like `upstream-compat.test.ts`, which checks that every event action and condition the upstream campaign uses is registered.
If something is covered by a suite like that, we generally don't need to duplicate test coverage again ourselves - that's just more work and more maintenance cost for no gain.

When testing things that have lots of test cases that could be covered by the same test boilerplate, like state machines with dozens of "given this state / when this event / then this state" cases, use table tests (`it.each`).

## Comments & technical prose

Our approach to writing English can be summarized by two Orwell quotes:

- Never use a long word where a short one will do.
- If it is possible to cut a word out, always cut it out.

Tight, simple English prose where readers need context to understand the design, none if the code is obvious.
Use /ste for any prose in code: comments, TSDoc, log and error messages.

Keep comments under 200 characters (two lines at our 100-column Prettier width); any comment longer than that requires human approval so it's much faster to keep comments short.

## TypeScript

We lean heavily on the type system, but write TypeScript as if it's Go:

- For most things, interfaces, unions, functions and the odd class are all you need
- npm, Prettier, ESLint, tsc, Vitest tool stack, green before committing: `npm run format:check && npm run lint && npx tsc --noEmit && npm test`
- Named interfaces over `Record<string, unknown>` & tuples
- `switch` statements on the discriminant
- Composition over inheritance
- Interfaces over subclasses; Phaser makes us extend `Scene`, stop there
- Algebraic datatypes via discriminated unions, like `PlayerAction`
- Branded types, in reasonable amounts (often a "naked" primitive is fine, see pragmatism)
- Factory functions in the `fromXxx`, `toXxx` style; constructors should if possible be infallible
- Parse, don't validate
- Be wary of over-optimizing, it's ok to start out with a spread copy (`{ ...state }`) and optimize where needed
- Put tests in `src/__tests__/`, `foo.ts` is tested by `foo.test.ts`
- Prefer fast "broad" tests at system edges, letting us lean on the test suite for refactoring rather than tests breaking anytime innards change.
- Avoid mocking libraries (`vi.mock`, `vi.fn`), stub in plain TypeScript. This promotes test harnesses that don't break when we refactor & makes debugging tests easier
