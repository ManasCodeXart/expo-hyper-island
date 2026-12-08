# expo-hyper-island

A Dynamic Island-style payment pill that unfolds into a controls card, while a floating bubble morphs between balance and history cards — all driven by measured content and shared Reanimated values.

<img width="1080" height="607" alt="km_20261107_1080p_60f_20261209_035318-ezgif com-video-to-gif-converter" src="https://github.com/user-attachments/assets/e5fcfe06-6cad-4d6a-baed-f66b945ecc07" />


---

## ✨ Features

- 🏝️ **Dynamic Island-style pill** — a black capsule anchored near the top of the screen; on entrance its width springs from the pill height to `verticalScale(160)`, with fade, scale, and translate.
- 💸 **Payment intervention content** — when `recipientName` is set, the pill shows “to {name}” and an amount, alternating every `3 s` with a live “Remaining” countdown.
- ⏳ **Countdown ring** — a Skia-drawn capsule stroke with a purple-to-red gradient follows countdown progress; `paused` freezes it, and `onExpire` fires once at zero.
- 🎛️ **Controls card** — pressing the pill grows a measured card beneath it; width and height animate from `1 × 1` to the measured size, radius from `pillHeight / 2` to `35`, and the four asset actions stagger in.
- 🫧 **Floating bubble** — a second capsule to the right of the pill shows the next window’s avatar and morphs into that card.
- 🔁 **Balance/history switching** — pressing the bubble toggles between balance and history; the current card shrinks into the bubble while the next grows out of it.
- 🧲 **Measured sizing** — balance and history are mounted at zero opacity to measure; controls content reports its own layout; cards animate between those measured dimensions.
- 🎞️ **Staggered actions** — the four asset buttons fade in at `80 ms + 32 ms × index` (`300 ms`) and out over `130 ms`.
- 🪶 **Reduce Motion support** — the system Reduce Motion preference is read live; when enabled, the pill’s amount/timer crossfade drops its `8`-unit vertical travel.
- ♿ **Accessibility states** — the pill and bubble expose button roles, labels, and expanded/disabled state; inactive cards are removed from touch and the accessibility tree.
- 🧠 **TypeScript-first** — strict types, typed props, and a typed `IslandWindow` union.
- 🎛️ **Host-controlled visibility** — `visible` controls entrance/exit; the active card is internal state.

---

## ⚙️ Installation

This isn't published as an npm package yet — copy the source into your project.

```bash
git clone <your-repository-url>
```

Copy these files, preserving the `src/components`, `src/hooks`, and `src/constants` layout:

```text
src/components/
  MorphContentLayer.tsx
  MorphStaggerItem.tsx
  hyper-island/
    HyperIsland.tsx
    IslandBubble.tsx
    IslandGlyphs.tsx
    IslandPill.tsx
    IslandProgressStroke.tsx
    constants/
      island.ts
      motion.ts
    hooks/
      useIslandAnimation.ts
      usePaymentCountdown.ts
      useReduceMotion.ts
    windows/
      BalanceWindow.tsx
      BubbleSwapFrame.tsx
      controlsActions.tsx
      ControlsMorphCard.tsx
      ControlsWindow.tsx
      HistoryWindow.tsx
      IslandWindowHost.tsx
      motion.ts
      primitives.tsx
      styles.ts
      types.ts
      WindowContentPreload.tsx
      WindowGradient.tsx
      WindowMorphFrame.tsx
      windowContent.tsx
src/hooks/
  useMorphBox.ts
  useMorphContent.ts
  useMorphSizeMap.ts
src/constants/
  gradient.ts
  morph.ts
  morphTypes.ts
  scaling.ts
assets/images/
  avatar1.png
  profile1.png
  Bitcoin.png
  UTH.png
  sol.png
  poly.png
```

The demo imports its avatars and asset icons with relative paths. Keep those files in place or swap in your own sources.

Install the runtime dependencies:

```bash
npx expo install react-native-reanimated react-native-worklets react-native-gesture-handler expo-linear-gradient @shopify/react-native-skia expo-font
npm install phosphor-react-native@^3.0.6 @expo-google-fonts/space-grotesk@^0.4.1
```

> Reanimated 4.x ships its worklets runtime as the separate `react-native-worklets` package — it's required alongside `react-native-reanimated`, not optional.

> `@shopify/react-native-skia` is a native module. Run the demo in a development build, not Expo Go.

> With Expo's default Babel preset, you normally don't need to add the worklets plugin manually. If you use a custom Babel setup instead, add `react-native-worklets/plugin` yourself.

> `react-native-gesture-handler` requires a `GestureHandlerRootView` above the screen. The demo mounts one in `src/app/_layout.tsx`; see [Usage](#-usage).

`expo-font` and `@expo-google-fonts/space-grotesk` are only needed for the Space Grotesk family; without them the island falls back to the system font. `expo-router`, `expo-splash-screen`, and `expo-status-bar` are used by the example app, not by `HyperIsland` itself.

---

## 🚀 Usage

Wrap the app root in `GestureHandlerRootView`:

```tsx
// src/app/_layout.tsx
import { Stack } from "expo-router";
import { GestureHandlerRootView } from "react-native-gesture-handler";

export default function Layout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Stack screenOptions={{ headerShown: false }} />
    </GestureHandlerRootView>
  );
}
```

Then mount the island in a full-screen parent:

```tsx
// src/app/index.tsx
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { HyperIsland } from "../components/hyper-island/HyperIsland";

export default function Screen() {
  const [visible, setVisible] = useState(true);

  return (
    <View style={styles.root}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Toggle hyper island"
        onPress={() => setVisible((current) => !current)}
        style={styles.button}
      >
        <Text style={styles.buttonLabel}>toggle hyper island</Text>
      </Pressable>

      <HyperIsland
        visible={visible}
        recipientName="James"
        amount="$329"
        durationMs={10000}
        onTrigger={() => console.log("pill pressed")}
        onBubbleTrigger={() => console.log("bubble pressed")}
        onExpire={() => console.log("countdown expired")}
        onExited={() => console.log("exit finished")}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  button: {
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 999,
    marginTop: "auto",
    marginBottom: "auto",
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  buttonLabel: {
    color: "#000000",
    fontSize: 16,
    fontWeight: "600",
  },
});
```

`HyperIsland` renders a `StyleSheet.absoluteFill` layer. Its island wrapper is centred horizontally, offset `verticalScale(42)` from the top of the parent, and uses `zIndex: 999`. Mount it inside the screen you want it to cover.

`visible` is fully controlled. Setting it to `false` plays the exit animation and calls `onExited`; it does **not** unmount the component. The active card (`controls`, `balance`, or `history`) is internal state — `onTrigger` and `onBubbleTrigger` are notifications, not setters.

While a card is open, a full-screen backdrop is mounted; presses outside the card dismiss the current window instead of reaching the UI underneath.

If `recipientName` is omitted, the pill renders as an empty black capsule. If `recipientName` is set but `amount` is omitted, the amount text is blank. The controls, balance, and history card contents are static demo data and are not driven by these props.

Expiration does not close or disable the pill. Use `onExpire` to change `visible` or handle the state in your screen.

The top offset is fixed at `verticalScale(42)`; the component does not read safe-area insets. Place it inside a container that already accounts for the status bar or notch if needed.

The snippet is an Expo Router route, so it uses a **default export**. If you are not using Expo Router, put the component in any regular file and adjust the relative imports to your layout.

This example omits the demo’s font loading; see [Fonts](#-fonts) if you want Space Grotesk instead of the system font.

### Wiring your own data

The island is not data-driven beyond the pill props. To change the cards, edit the components that render them:

- Controls recipient, amount, and asset buttons: `windows/controlsActions.tsx` and `windows/ControlsWindow.tsx`
- Balance: `windows/BalanceWindow.tsx`
- History: `windows/HistoryWindow.tsx`
- Bubble avatars: `IslandGlyphs.tsx`

Keep each card’s content inside its measured layer; the height is read from layout, so changing copy or rows updates the measured target automatically. There is no `activeWindow` or data prop to wire from the outside.

---

## 🧱 Component Anatomy

```text
<HyperIsland>                        absolute-fill host
  ├─ backdrop Pressable              only while a window is open; inaccessible
  └─ island wrapper                  top offset, centred, zIndex 999
      ├─ IslandWindowHost            width 320, below the pill
      │   ├─ WindowContentPreload    balance/history measured while hidden
      │   ├─ BubbleSwapFrame         bubble ↔ balance/history
      │   ├─ WindowMorphFrame        window ↔ window
      │   └─ ControlsMorphCard       measured controls card
      │       ├─ WindowGradient
      │       └─ MorphContentLayer
      │           └─ ControlsContent
      │               └─ MorphStaggerItem × 4 (asset actions)
      ├─ IslandPill                  black capsule
      │   ├─ PaymentInterventionContent (amount / timer groups)
      │   └─ IslandProgressStroke    Skia progress stroke
      └─ IslandBubble                next-window avatar bubble
```

The rendered surface is derived from an internal `activeWindow` state:

| `activeWindow` | Surface |
|---|---|
| `null` | Collapsed pill + floating bubble |
| `'controls'` | Controls card beneath the pill |
| `'balance'` | Balance card |
| `'history'` | History card |

Accepted input routing is also internal:

| Input | Result |
|---|---|
| Pill press | `null → controls`; `controls → null`; `balance/history → controls` |
| Bubble press | `balance → history`; anything else → `balance` |
| Backdrop press | `controls → null`; `balance/history → null` |

The backdrop only exists while a window is open. It ignores presses while a bubble swap or window-to-window morph is running.

---

## 🧩 API

### `<HyperIsland>`

| Prop | Type | Default | Description |
|---|---|---|---|
| `visible` | `boolean` | `true` | Plays the entrance when `true` and the exit when `false`. Does not unmount the component. |
| `onTrigger` | `() => void` | — | Called after an accepted pill press, including the press that closes the controls card. The internal window update is queued before the callback runs. |
| `onBubbleTrigger` | `() => void` | — | Called after an accepted bubble press. The internal window update is queued before the callback runs. |
| `onExited` | `() => void` | — | Called when the exit animation finishes. |
| `recipientName` | `string` | — | Enables payment content and renders `to {name}`. Does not change the controls card recipient. |
| `amount` | `string` | — | Amount text. Falls back to an empty string when payment mode is active. |
| `durationMs` | `number` | `60000` | Countdown duration in milliseconds. |
| `paused` | `boolean` | `false` | Freezes the countdown. `visible={false}` also pauses it. |
| `onExpire` | `() => void` | — | Called once when the countdown reaches the end. Does not close the pill. |

An accepted pill press requires `visible` and no overlay; an accepted bubble press requires `visible`, no overlay, and no controls-card morph in progress.

### Internal components

These are exported but are wired to internal shared values or fixed demo data. `HyperIsland` is the intended public entry point.

| Component | Responsibility |
|---|---|
| `IslandPill` | Black capsule, payment amount/timer crossfade, press feedback |
| `IslandBubble` | Floating bubble showing the next window’s avatar |
| `IslandWindowHost` | Owns the rendered window and swap/morph orchestration |
| `ControlsMorphCard` | Measured controls card using `useMorphBox` |
| `BubbleSwapFrame` | Bubble ↔ balance/history morph |
| `WindowMorphFrame` | Window ↔ window morph |
| `WindowContentPreload` | Hidden measurement of balance and history |
| `ControlsWindow` / `BalanceWindow` / `HistoryWindow` | Static window content |

### `useMorphBox`

```ts
const { boxH, boxStyle, boxW, openProgress } = useMorphBox({
  activeKey,
  sizes,
  collapsedSize,
  mode: "replace",
  minWidth: 320,
  seedOpen: false,
});
```

| Option | Type | Default | Description |
|---|---|---|---|
| `activeKey` | `string \| null` | — | Key into `sizes` to open, or `null` / `"collapsed"` to collapse. |
| `sizes` | `MorphSizeMap` | — | Measured sizes keyed by content key. |
| `collapsedSize` | `MorphSize` | — | Size to animate back to when collapsed. |
| `mode` | `"stack" \| "replace"` | `"stack"` | `stack` uses `collapsed height + target height`; `replace` uses the target height. |
| `minWidth` | `number` | `0` | Lower bound for the open width. |
| `duration` | `number` | `460` | Box timing duration in ms. |
| `easing` | `EasingFunctionFactory` | `MORPH_EASING` | Box timing easing. |
| `onCollapseComplete` | `() => void` | — | Called after the collapse height animation finishes. |
| `seedOpen` | `boolean` | `false` | Starts at the target size with `openProgress = 1` when the target is already measured. |

Returns `boxW`, `boxH`, `boxStyle` (animated `width`/`height`), and `openProgress` (`0 → 1`). A missing or unmeasured target leaves the box unchanged. When the hook has not been initialized by a collapse pass, its first measured target snaps into place instead of animating; after that, targets animate. `seedOpen` starts already open at a measured target. The collapse progress uses `duration - 80` ms. `boxStyle` is empty while either dimension is `0`.

### `useMorphContent`

```ts
const { progress, style } = useMorphContent({
  active,
  direction: 0,
  duration: 380,
});
```

| Option | Type | Default | Description |
|---|---|---|---|
| `active` | `boolean` | — | Target visibility. |
| `direction` | `-1 \| 0 \| 1` | `0` | Entrance/exit horizontal direction. `0` disables travel. |
| `duration` | `number` | `380` | Opacity timing duration in ms. |
| `easing` | `EasingFunctionFactory` | `MORPH_EASING` | Opacity easing. |
| `slideDistance` | `number` | `verticalScale(36)` | Horizontal travel distance in design units. |

Returns `progress` and an animated style containing opacity, `translateX`, and scale. Scale springs from `0.97` to `1` on enter and back on exit. With `direction={0}`, `translateX` stays at `0`.

### `useMorphSizeMap`

```ts
const { measure, sizes } = useMorphSizeMap();
```

`measure(key, w, h)` ignores non-finite or non-positive sizes and returns the same state object when the stored size is unchanged. `sizes` is a plain `Record<string, MorphSize>`.

### `usePaymentCountdown`

```ts
const { progress, durationMs, expired } = usePaymentCountdown({
  durationMs: 60000,
  paused: false,
  onExpire,
});
```

Returns shared values for progress (`0 → 1`), the active duration, and the expired flag. The countdown uses a Reanimated frame callback with `Date.now()` and catches up when the app returns to the foreground. `onExpire` is guarded so it runs once.

### `useReduceMotion`

Returns a `SharedValue<boolean>` that mirrors the system Reduce Motion preference and updates when the setting changes. It is used by the pill’s amount/timer crossfade.

### `useIslandAnimation`

Internal entrance/exit hook for the pill and bubble. Accepts `visible`, `onEntered`, and `onExited`; returns `pillWidth`, `containerStyle`, `bubbleOpacity`, and `bubbleScale`.

### Motion defaults

| Behavior | Value |
|---|---|
| Pill entrance | `200 ms` opacity; width spring after `20 ms`; container scale/translate springs; bubble starts at `110 ms` |
| Pill exit | `180 ms`; opacity to `0`, scale to `0.97`, translateY to `-4`, width back to pill height |
| Pill press | scale to `0.965` (spring damping `32`, stiffness `520`, mass `0.7`); release damping `30`, stiffness `360`, mass `0.8` |
| Bubble press | scale to `0.9` with the same press springs |
| Amount/timer switch | every `3000 ms`; `250 ms` crossfade; `8`-unit vertical offset |
| Controls card | `460 ms` box timing; `380 ms` content fade; radius `pillHeight / 2 → 35`; stagger `80 + 32 × index` ms (`300 ms` in, `130 ms` out) |
| Bubble ↔ card | spring damping `25`, stiffness `190`, mass `1`; content fades `170 ms` after `72%` progress |
| Card ↔ card | same spring; outgoing fades over `0–48%`, incoming over `34–100%`; `6`-unit offset |
| Fallback window enter/exit | out `150 ms`, in `280 ms`; offsets `6`; scale `0.99` / `0.985` |
| Reduce Motion | removes the `8`-unit vertical travel in the amount/timer crossfade only |

### Demo wiring — read before shipping

- **Card data is static.** The controls recipient (`James cole`, `@jamespoee`, `$329`), balance (`$5674`), and history stats and rows (`$1,840` total, three transactions) are hard-coded in their components. `recipientName` and `amount` only affect the pill.
- **The asset actions are visual only.** The four controls buttons and the balance “add money” / “more” buttons use no-op handlers.
- **History is display-only.** Its transaction rows are not interactive.
- **The active window is internal.** There is no `activeWindow` prop and no `onWindowChange` callback.
- **Backdrop dismissal is internal.** Tapping outside the card is handled by the component’s own backdrop; there is no outside-tap callback.
- **Expiration does not close the pill.** `onExpire` fires, and the pill remains visible showing `0:00`.
- **Reduce Motion is partial.** Only the amount/timer crossfade drops its vertical travel; the other springs and timings still run.
- **No theme prop.** Surfaces, text colors, and the screen gradient are hard-coded for the dark demo.
- **No safe-area handling.** The top offset is a fixed `verticalScale(42)`.
- **Hidden does not mean unmounted.** `visible={false}` animates out and leaves the component mounted at zero opacity.

---

### Types

```ts
import type { EasingFunctionFactory } from "react-native-reanimated";

type IslandWindow = "controls" | "balance" | "history";

type WindowTrigger = "pill" | "bubble" | "dismiss";

type BubbleWindow = "balance" | "history";

interface IslandInteractionState {
  overlay: boolean;
  bubbleLocked: boolean;
}

interface HyperIslandProps {
  visible?: boolean;
  onTrigger?: () => void;
  onBubbleTrigger?: () => void;
  onExited?: () => void;

  recipientName?: string;
  amount?: string;
  durationMs?: number;
  paused?: boolean;
  onExpire?: () => void;
}

interface MorphSize {
  readonly w: number;
  readonly h: number;
}

type MorphSizeMap = Record<string, MorphSize>;

type MorphMeasure = (key: string, w: number, h: number) => void;

type MorphMode = "stack" | "replace";

interface UseMorphBoxOptions {
  activeKey: string | null;
  sizes: MorphSizeMap;
  collapsedSize: MorphSize;
  mode?: MorphMode;
  minWidth?: number;
  duration?: number;
  easing?: EasingFunctionFactory;
  onCollapseComplete?: () => void;
  seedOpen?: boolean;
}

interface UseMorphContentOptions {
  active: boolean;
  direction?: -1 | 0 | 1;
  duration?: number;
  easing?: EasingFunctionFactory;
  slideDistance?: number;
}

interface PaymentCountdown {
  progress: SharedValue<number>;
  durationMs: SharedValue<number>;
  expired: SharedValue<boolean>;
}
```

`SharedValue` comes from `react-native-reanimated`.

---

## 🔤 Fonts

Most of the component’s text styles use the **Space Grotesk** family under the name `SpaceGrotesk`, with weights `300` through `700`. The demo loads the Google Fonts package in `src/app/_layout.tsx`:

```tsx
const [fontsLoaded, fontError] = useFonts([
  {
    fontFamily: "SpaceGrotesk",
    fontDefinitions: [
      { path: SpaceGrotesk_300Light, weight: 300 },
      { path: SpaceGrotesk_400Regular, weight: 400 },
      { path: SpaceGrotesk_500Medium, weight: 500 },
      { path: SpaceGrotesk_600SemiBold, weight: 600 },
      { path: SpaceGrotesk_700Bold, weight: 700 },
    ],
  },
]);
```

The demo keeps the splash screen visible until the fonts load or fail. If you don't register `SpaceGrotesk` yourself, React Native falls back to the system font silently — everything still renders, you'll just get system-font weights instead of Space Grotesk.

---

## 📄 License

MIT — see [LICENSE](./LICENSE).

---

## 🧱 Stack

[Expo SDK 58](https://expo.dev/changelog) · [React Native 0.88](https://reactnative.dev/) · [React 19.3](https://react.dev/) · [Reanimated 4.7](https://docs.swmansion.com/react-native-reanimated/) · [React Native Worklets 0.13](https://docs.swmansion.com/react-native-reanimated/) · [React Native Gesture Handler 3.3](https://docs.swmansion.com/react-native-gesture-handler/) · [React Native Skia 2.14](https://shopify.github.io/react-native-skia/) · [phosphor-react-native 3.0](https://github.com/phosphor-icons/react-native) · TypeScript 6.0
