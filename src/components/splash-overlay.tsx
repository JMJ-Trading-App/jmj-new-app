import { Image } from 'expo-image';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { Platform, StyleSheet, View } from 'react-native';

export const SplashColors = {
  yellow: '#F5C518',
} as const;

type SplashOverlayProps = {
  ready: boolean;
};

/**
 * Native splash cover. Avoid Reanimated here — fading/unmounting an Animated.View
 * while home mounts has crashed Android release APKs (New Arch + Reanimated 4).
 */
export function SplashOverlay({ ready }: SplashOverlayProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!ready) return;

    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    void SplashScreen.hideAsync()
      .catch(() => undefined)
      .finally(() => {
        if (cancelled) return;
        // Instant hide on Android; short delay elsewhere so native splash fade can finish.
        const delay = Platform.OS === 'android' ? 0 : 350;
        timer = setTimeout(() => {
          if (!cancelled) setVisible(false);
        }, delay);
      });

    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, [ready]);

  if (!visible) {
    return null;
  }

  return (
    <View pointerEvents={ready ? 'none' : 'auto'} style={styles.overlay}>
      <Image
        source={require('@/assets/images/splash-screen.png')}
        style={styles.image}
        contentFit="cover"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    backgroundColor: SplashColors.yellow,
  },
  image: {
    width: '100%',
    height: '100%',
  },
});
