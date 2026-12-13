import { useEffect, useRef, type ComponentRef } from "react";
import { AccessibilityInfo, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView, type View } from "react-native";
import { rowScrollTarget } from "@/training/row-scroll";

type Row = ComponentRef<typeof View>;
export type FocusRow = (row: Row | null) => void;

export function useWorkoutScroll() {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const focused = useRef<Row | null>(null);
  const viewport = useRef(0);
  const offset = useRef(0);
  const reduceMotion = useRef(false);

  useEffect(() => {
    const update = (enabled: boolean) => { reduceMotion.current = enabled; };
    void AccessibilityInfo.isReduceMotionEnabled().then(update);
    const listener = AccessibilityInfo.addEventListener("reduceMotionChanged", update);
    return () => listener.remove();
  }, []);

  function reveal() {
    const row = focused.current;
    const content = scroll.current?.getInnerViewRef();
    if (!row || !content) return;

    row.measureLayout(content, (_, top, __, height) => {
      if (focused.current !== row) return;
      const y = rowScrollTarget(offset.current, viewport.current, top, height);
      if (Math.abs(y - offset.current) >= 1) {
        scroll.current?.scrollTo({ y, animated: !reduceMotion.current });
      }
    });
  }

  function focusRow(row: Row | null) {
    focused.current = row;
    if (row) reveal();
  }

  function onLayout(event: LayoutChangeEvent) {
    const previous = viewport.current;
    viewport.current = event.nativeEvent.layout.height;
    // El espacio visible ya descuenta el teclado, el encabezado y el reloj de descanso.
    if (viewport.current < previous) reveal();
  }

  function onScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    offset.current = event.nativeEvent.contentOffset.y;
  }

  return { scroll, focusRow, onLayout, onScroll };
}
