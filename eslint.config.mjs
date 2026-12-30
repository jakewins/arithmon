import eslint from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  eslint.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["src/game/**"],
    ignores: ["src/game/sceneEvents.ts"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          selector:
            "CallExpression[callee.property.name='on'][callee.object.property.name='events']",
          message: "A restarted scene keeps this listener and adds another. Use onSceneEvent.",
        },
      ],
    },
  },
  {
    ignores: ["dist/", "vite/", "node_modules/"],
  },
);
