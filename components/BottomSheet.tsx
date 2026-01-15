import React, { useEffect } from 'react';
import { View, Text, Dimensions, Pressable } from 'react-native';
import { GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, withSpring, withTiming, runOnJS, SharedValue, useSharedValue, withDecay } from 'react-native-reanimated';
import { X } from 'lucide-react-native';

const { height: screenHeight } = Dimensions.get('window');

interface BottomSheetProps {
  isOpen: boolean;
  onClose: () => void;
  progress: SharedValue<number>;
  children: React.ReactNode;
  title?: string;
}

export function BottomSheet({ isOpen, onClose, progress, children, title }: BottomSheetProps) {
  const translateY = useSharedValue(0);
  const context = useSharedValue({ y: 0 });

  useEffect(() => {
    if (isOpen) {
      progress.value = withTiming(1, { duration: 350 });
      translateY.value = withTiming(0);
    } else {
      progress.value = withTiming(0, { duration: 300 });
      translateY.value = withTiming(screenHeight);
    }
  }, [isOpen]);

  const sheetStyle = useAnimatedStyle(() => {
    const sheetTranslate = (1 - progress.value) * screenHeight;
    return {
      transform: [{ translateY: Math.max(0, sheetTranslate + translateY.value) }],
    };
  });

  const gesture = Gesture.Pan()
    .onStart(() => {
      context.value = { y: translateY.value };
    })
    .onUpdate((event) => {
      // Only allow dragging down
      if (event.translationY > 0) {
        translateY.value = event.translationY;
        // Sync progress for background scaling effect
        // 1 = open (translateY = 0), 0 = closed (translateY = screenHeight)
        const currentSheetY = event.translationY;
        progress.value = 1 - (currentSheetY / screenHeight);
      }
    })
    .onEnd((event) => {
      if (event.translationY > screenHeight * 0.15 || event.velocityY > 500) {
        // Dragged down enough or flicked down -> Close
        runOnJS(onClose)();
      } else {
        // Snap back up
        translateY.value = withSpring(0, { damping: 50 });
        progress.value = withTiming(1);
      }
    });

  if (!isOpen && progress.value === 0) {
    // Optimization: Don't render if fully closed (handled by App conditionally usually, but good to have)
    // Note: We need it rendered during animation.
  }

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[{
          position: 'absolute',
          top: screenHeight * 0.1, // Top gap
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: '#F8F5E4',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: 24,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 10,
          elevation: 5,
        }, sheetStyle]}
      >
        {/* Handle Bar */}
        <View className='w-full items-center pb-6'>
            <View className='w-12 h-1.5 bg-royal-black/10 rounded-full' />
        </View>

        {title && (
          <Text className='text-royal-black text-3xl font-black text-center mb-8'>{title}</Text>
        )}

        {children}

      </Animated.View>
    </GestureDetector>
  );
}
