This is an Expo/React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/`
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Routing

- Use **Expo Router** for all navigation. Routes live in `src/app/` — every file there is a screen, `_layout.tsx` files define navigators. Keep non-route code (components, hooks, utils) outside `src/app/`.
- Import `Link`, `router`, and `useLocalSearchParams` from `expo-router`.
- Docs: https://docs.expo.dev/router/introduction.md

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Rules

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, the app needs a development build: `npx expo run:ios|android` locally, or `eas build --profile development`.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md

## Styling & UI

- Use NativeWind as the primary styling solution. Prefer `className` over inline styles and StyleSheet.
- Check the installed NativeWind and Tailwind CSS versions before implementing styling features. Never mix v4 and v5 configuration or APIs.
- Use complete, statically detectable Tailwind class names. Avoid dynamic class interpolation such as `bg-${color}-500`.
- Centralize design tokens (colors, spacing, typography and border radius) in the Tailwind configuration.
- Avoid hardcoded colors and arbitrary values when an existing design token is available.
- Use inline styles only when necessary for dynamic values, animations or unsupported properties.
- Build reusable UI components and maintain visual consistency across screens.
- Use Lucide React Native for all icons. Do not use emojis as UI icons.
- Use React Native Reanimated for animations and Expo Haptics for meaningful tactile feedback.
- Respect safe areas, keyboard visibility, accessibility and different screen sizes.
- Prioritize one-handed interaction and touch targets of at least 48x48 dp.

## Architecture & State Management

- Use functional components, React Hooks and strict TypeScript.
- Prefer local state with useState and useReducer. Use Context for shared state when necessary.
- Do not introduce external state management libraries.
- Keep business logic separate from presentation components.
- Extract reusable logic into custom hooks and pure utility functions.
- Avoid premature abstractions, unnecessary dependencies and overengineering.
- Avoid unnecessary useEffect, useMemo and useCallback. Prefer derived state whenever possible.
- Never use `any` unless explicitly justified.

## Data & Persistence

- The application must work entirely offline, without a backend.
- Use AsyncStorage for persistent user data.
- Keep the training program immutable and separate from user progress.
- Persist workout progress after every completed set.
- Restore unfinished workouts when reopening the application.
- Never overwrite persisted data before initial hydration is complete.
- Preserve existing user data when modifying data structures.

## User Experience

- Prioritize simplicity, readability and minimal interaction during workouts.
- Minimize the number of taps required to complete common actions.
- Provide clear visual feedback for interactive elements and state changes.
- Use appropriate numeric keyboards for weight and repetition inputs.
- Keep animations subtle, purposeful and performant.
- Avoid unnecessary confirmation dialogs and disruptive interactions.

## Development Guidelines

- Inspect existing components, utilities and patterns before creating new ones.
- Do not introduce new dependencies without a clear justification.
- Verify library APIs against their installed versions and official documentation.
- Keep changes focused on the requested task. Avoid unrelated refactoring.
- Never modify the original training program unless explicitly requested.
- Update or add tests when modifying critical business logic.

## Agent Skills

- Use the installed official Expo skills whenever relevant.
- Use expo-native-ui and expo-design-system when creating or
  modifying user interfaces.
- Use expo-animation when implementing animations or gestures.
- Use expo-router when modifying navigation.
- Prefer NativeWind for styling, adapting skill recommendations
  to the project's existing technology stack.
- Always verify compatibility with installed package versions.

## Commit Messages

Whenever asked to generate a commit message, follow the Conventional Commits 1.0.0 specification.

- Use the format `<type>(<optional scope>): <description>`.
- Choose the appropriate type: `feat`, `fix`, `refactor`, `perf`, `style`, `docs`, `test`, `build`, `ci`, `chore` or `revert`.
- Include a scope only when it adds meaningful context.
- Use `!` before the colon to indicate breaking changes.
- Write in English using the imperative mood.
- Keep messages brief, concise and representative of the actual changes.
- Prefer a single line of up to 72 characters.
- Focus on the main purpose of the changes, avoiding implementation details and vague descriptions.
- Use lowercase descriptions without a trailing period.
- Review the relevant changes before generating the message.
- Return only the commit message unless explicitly asked for an explanation or alternatives.

Examples:
- `feat(auth): add Google sign-in`
- `fix(workout): prevent duplicate exercise entries`
- `refactor: simplify navigation structure`
- `chore: configure NativeWind`
- `perf(workout): optimize exercise list rendering`
- `feat(api)!: change workout response structure`