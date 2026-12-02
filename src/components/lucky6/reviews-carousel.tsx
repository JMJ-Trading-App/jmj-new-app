import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Linking,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  Text,
  useWindowDimensions,
  View,
  type LayoutChangeEvent,
} from 'react-native';

import {
  fetchActiveReviews,
  isValidTelegramUrl,
  type JmjReview,
} from '@/lib/reviews';

const AUTO_SLIDE_MS = 1500;
const WEB_MAX_WIDTH = 430;

export function ReviewsCarousel() {
  const { width: windowWidth } = useWindowDimensions();
  const [reviews, setReviews] = useState<JmjReview[] | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [cardWidth, setCardWidth] = useState(0);
  const listRef = useRef<FlatList<JmjReview>>(null);
  const activeIndexRef = useRef(0);

  const load = useCallback(async () => {
    const rows = await fetchActiveReviews();
    setReviews(rows);
    setActiveIndex(0);
    activeIndexRef.current = 0;
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  useEffect(() => {
    if (!reviews || reviews.length <= 1 || cardWidth <= 0) return;

    const timer = setInterval(() => {
      const nextIndex = (activeIndexRef.current + 1) % reviews.length;
      listRef.current?.scrollToOffset({
        offset: nextIndex * cardWidth,
        animated: true,
      });
      activeIndexRef.current = nextIndex;
      setActiveIndex(nextIndex);
    }, AUTO_SLIDE_MS);

    return () => clearInterval(timer);
  }, [reviews, cardWidth, activeIndex]);

  function handleLayout(event: LayoutChangeEvent) {
    const next = event.nativeEvent.layout.width;
    if (next > 0 && next !== cardWidth) setCardWidth(next);
  }

  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    if (cardWidth <= 0) return;
    const index = Math.round(event.nativeEvent.contentOffset.x / cardWidth);
    if (index !== activeIndex && index >= 0) {
      setActiveIndex(index);
    }
  }

  async function openTelegram(url: string) {
    if (!isValidTelegramUrl(url)) return;
    try {
      await Linking.openURL(url.trim());
    } catch {
      // Invalid or blocked URL — fail silently for visitors.
    }
  }

  if (reviews === null) {
    return (
      <View className="items-center rounded-[20px] bg-white px-5 py-8">
        <ActivityIndicator color="#C4A015" />
      </View>
    );
  }

  if (reviews.length === 0) {
    return null;
  }

  const slideWidth =
    cardWidth > 0
      ? cardWidth
      : Math.min(windowWidth - 40, WEB_MAX_WIDTH - 40);

  return (
    <View
      className="overflow-hidden rounded-[20px] bg-white py-5"
      onLayout={handleLayout}>
      <View className="px-5">
        <Text className="font-geist-semibold text-[15px] text-stone-title">
          See What Users Are Saying
        </Text>
      </View>

      <FlatList
        ref={listRef}
        className="mt-4"
        data={reviews}
        horizontal
        pagingEnabled
        bounces={false}
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item.id}
        getItemLayout={(_, index) => ({
          length: slideWidth,
          offset: slideWidth * index,
          index,
        })}
        onMomentumScrollEnd={handleScroll}
        onScroll={handleScroll}
        scrollEventThrottle={16}
        renderItem={({ item }) => (
          <View style={{ width: slideWidth }} className="px-5">
            <Text className="font-geist text-[15px] leading-[22px] text-stone-title">
              “{item.text}”
            </Text>
            <Text className="mt-3 font-geist-medium text-[13px] text-stone-body">
              — {item.displayName}
            </Text>
            {isValidTelegramUrl(item.telegramUrl) ? (
              <Pressable
                accessibilityRole="link"
                className="mt-3 self-start"
                onPress={() => void openTelegram(item.telegramUrl)}>
                <Text className="font-geist-medium text-[13px] text-[#C4A015]">
                  See original Telegram post
                </Text>
              </Pressable>
            ) : (
              <Text className="mt-3 font-geist text-[12px] text-muted">
                Original post unavailable
              </Text>
            )}
          </View>
        )}
      />

      {reviews.length > 1 ? (
        <View className="mt-4 flex-row items-center justify-center gap-1.5">
          {reviews.map((item, index) => (
            <View
              key={item.id}
              className={`h-1.5 rounded-full ${
                index === activeIndex
                  ? 'w-4 bg-stone-title'
                  : 'w-1.5 bg-[#D1D5DB]'
              }`}
            />
          ))}
        </View>
      ) : null}

      <Text className="mt-4 px-5 text-center font-geist text-[13px] text-muted">
        More JMJ user reviews
      </Text>
    </View>
  );
}
