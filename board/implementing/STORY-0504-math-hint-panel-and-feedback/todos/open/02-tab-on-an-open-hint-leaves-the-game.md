# Todo: Tab on an open hint can move the focus out of the game

In a tens-and-ones problem, Tab goes to the second box. With a hint open, Tab closes the hint, but the scene returns before the widget calls `preventDefault()`. The browser then does its own Tab, which can go to the address bar. The digits typed next do not reach the game.

Measured with `qa/local/math-review/tab.ts`: `defaultPrevented` is true without a hint and false with a hint open.

## Done when

- Tab never does the browser's own action while a math problem is open, also when it is held or closes a hint.
- `qa/math-keys.ts` checks this with a dual input and an open hint.
