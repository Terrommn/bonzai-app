import { StatusBar } from 'expo-status-bar';
import { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Dimensions, Pressable, Animated as RNAnimated } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Zap, Hand, Brain, MessageCircle, RotateCcw, Plus, User } from 'lucide-react-native';
import { GestureHandlerRootView, GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, Easing, useDerivedValue, runOnJS } from 'react-native-reanimated';
import { TopBar } from './components/TopBar';
import './global.css';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');
const CARD_WIDTH = screenWidth * 0.5;
const SPACING = 16;
const CARD_FULL_WIDTH = CARD_WIDTH + SPACING; 
const SIDE_SPACER_WIDTH = (screenWidth - CARD_WIDTH) / 2;

// Split Pane Configurations
// BIG: Top pane takes 65% of screen (Bottom takes 35%)
const TOP_HEIGHT_BIG = screenHeight * 0.65;
// SMALL: Top pane takes 20% of screen (Bottom takes 80%)
const TOP_HEIGHT_SMALL = screenHeight * 0.20;
// INITIAL: Starting position
const INITIAL_TOP_HEIGHT = TOP_HEIGHT_BIG;

export default function App() {
  const [daysSober, setDaysSober] = useState(0);
  const scrollX = useRef(new RNAnimated.Value(0)).current; 
  const [sobrietyStart] = useState(new Date());

  // FAB State
  const [fabOpen, setFabOpen] = useState(false);
  const fabAnim = useRef(new RNAnimated.Value(0)).current;

  const topHeight = useSharedValue(INITIAL_TOP_HEIGHT);
  const context = useSharedValue({ y: 0 });

  // Profile Sheet State
  const [profileOpen, setProfileOpen] = useState(false);
  const profileAnim = useSharedValue(0); // 0: Closed, 1: Open

  const toggleProfile = () => {
    if (profileOpen) {
      profileAnim.value = withTiming(0, { duration: 350, easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
    } else {
      profileAnim.value = withTiming(1, { duration: 350, easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
    }
    setProfileOpen(!profileOpen);
  };

  const mainContentStyle = useAnimatedStyle(() => {
    const scale = 1 - (profileAnim.value * 0.08); // Scale down to 0.92
    const borderRadius = profileAnim.value * 20; // Round corners
    const opacity = 1 - (profileAnim.value * 0.1); // Subtle dim
    return {
      transform: [{ scale }],
      borderRadius,
      opacity,
      overflow: 'hidden',
    };
  });

  const sheetStyle = useAnimatedStyle(() => {
    const translateY = (1 - profileAnim.value) * screenHeight;
    return {
      transform: [{ translateY }],
    };
  });

  const cardDays = [0, 5, 7, 10, 14, 30, 45, 60, 90];
  const bonsaiTypes = ["🌿 Mini Zen", "🌸 Blossom", "🌳 Mighty Oak", "🍃 Whisper", "🌺 Lotus", "🏔️ Summit", "🌞 Radiant", "🌙 Tranquil", "✨ Eternal"];

  // Timer Logic
  const calculateElapsedTime = () => {
    const now = new Date();
    const diff = now.getTime() - sobrietyStart.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    return { days, hours, minutes, seconds };
  };
  const [elapsedTime, setElapsedTime] = useState(calculateElapsedTime());

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedTime(calculateElapsedTime());
      setDaysSober(calculateElapsedTime().days);
    }, 1000);
    return () => clearInterval(interval);
  }, [sobrietyStart]);

  const toggleFab = () => {
    const toValue = fabOpen ? 0 : 1;
    RNAnimated.spring(fabAnim, {
      toValue,
      useNativeDriver: true,
      friction: 5,
      tension: 40
    }).start();
    setFabOpen(!fabOpen);
  };

  // Expand/Collapse Logic
  const expandTop = () => {
    topHeight.value = withTiming(TOP_HEIGHT_BIG, { duration: 400, easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
  };

  const expandBottom = () => {
    topHeight.value = withTiming(TOP_HEIGHT_SMALL, { duration: 400, easing: Easing.bezier(0.25, 0.1, 0.25, 1) });
  };

  const [isTopSmall, setIsTopSmall] = useState(false);

  useDerivedValue(() => {
    const small = topHeight.value < (TOP_HEIGHT_BIG + TOP_HEIGHT_SMALL) / 2;
    runOnJS(setIsTopSmall)(small);
  });

  const animatedTopStyle = useAnimatedStyle(() => {
    return {
      height: topHeight.value,
    };
  });

  // Derived content animations
  const animatedCardsOpacity = useAnimatedStyle(() => {
    return {
      opacity: (topHeight.value - TOP_HEIGHT_SMALL) / (TOP_HEIGHT_BIG - TOP_HEIGHT_SMALL),
    };
  });
  
  // Removed overlayStyle, using pointerEvents instead

  const animatedTimerScale = useAnimatedStyle(() => {
    const scale = 1 + 0.4 * (1 - (topHeight.value - TOP_HEIGHT_SMALL) / (TOP_HEIGHT_BIG - TOP_HEIGHT_SMALL));
    return {
      transform: [{ scale }],
    };
  });

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar style="light" />
      <SafeAreaProvider>
        {/* Main Content Animated Wrapper */}
        <Animated.View style={[{ flex: 1, backgroundColor: '#F8F5E4' }, mainContentStyle]}>
          <SafeAreaView className='flex-1 bg-skeleton'>
            <TopBar
              rightElement={
                <Pressable onPress={toggleProfile} className='w-10 h-10 rounded-full bg-royal-black items-center justify-center border-2 border-white/20 active:opacity-80'>
                  <User size={20} color="#F8F5E4" />
                </Pressable>
              }
            />

            {/* Split Pane Container */}
            <View style={{ flex: 1, backgroundColor: '#050505' }}>
              
              {/* Top Pane: Cards */}
              <Animated.View style={[animatedTopStyle, { overflow: 'hidden', borderBottomLeftRadius: 32, borderBottomRightRadius: 32, backgroundColor: '#F8F5E4', zIndex: 1 }]}>
                 {/* Tap Area for Expanding (Active when small, moves away when big) */}
                 <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 }} pointerEvents={isTopSmall ? 'auto' : 'none'}>
                    <Pressable 
                        onPress={expandTop}
                        style={{ flex: 1 }}
                    />
                 </View>

                <Animated.View style={[animatedCardsOpacity, { flex: 1, backgroundColor: '#F8F5E4', zIndex: 1 }]}>
                  <RNAnimated.ScrollView  
                    horizontal
                    snapToAlignment="start"
                    snapToInterval={CARD_FULL_WIDTH}
                    decelerationRate="fast"
                    disableIntervalMomentum={true}
                    showsHorizontalScrollIndicator={false}
                    className='py-6'
                    contentContainerStyle={{
                      paddingHorizontal: (screenWidth - CARD_FULL_WIDTH) / 2,
                    }}
                    onScroll={RNAnimated.event(
                      [{ nativeEvent: { contentOffset: { x: scrollX } } }],
                      { useNativeDriver: false }
                    )}
                    scrollEventThrottle={16}
                  >
                    {Array.from({ length: 9 }, (_, i) => {
                      const inputRange = [
                        (i - 1) * CARD_FULL_WIDTH,
                        i * CARD_FULL_WIDTH,
                        (i + 1) * CARD_FULL_WIDTH,
                      ];
                      const scale = scrollX.interpolate({
                        inputRange,
                        outputRange: [0.9, 1, 0.9],
                        extrapolate: 'clamp',
                      });
                      const opacity = scrollX.interpolate({
                        inputRange,
                        outputRange: [0.6, 1, 0.6],
                        extrapolate: 'clamp',
                      });

                      return (
                        <View key={i} style={{ width: CARD_FULL_WIDTH, alignItems: 'center', justifyContent: 'center' }}>
                          <RNAnimated.View
                            className='h-64 rounded-2xl shadow-lg flex-col justify-between items-center p-6'
                            style={{
                              width: CARD_WIDTH,
                              backgroundColor: `hsl(${i * 40}, 70%, 60%)`,
                              shadowColor: '#000',
                              shadowOffset: { width: 0, height: 4 },
                              shadowOpacity: 0.3,
                              shadowRadius: 8,
                              elevation: 5,
                              transform: [{ scale }],
                              opacity,
                            }}
                          >
                            <View />
                            <Text className='text-white text-4xl font-bold text-center'>{bonsaiTypes[i]}</Text>
                            <Text className='text-white text-xl font-semibold'>{cardDays[i]} Days</Text>
                          </RNAnimated.View>
                        </View>
                      );
                    })}
                  </RNAnimated.ScrollView>
                </Animated.View>
              </Animated.View>

              {/* Divider (No Gesture) */}
              <View className='w-full h-20 items-center justify-center bg-royal-black z-0' style={{ marginTop: -24, marginBottom: -24 }}>
                <View className='w-16 h-2 bg-white/30 rounded-full' />
              </View>

              {/* Bottom Pane: Timer */}
              <Pressable onPress={expandBottom} style={{ flex: 1, backgroundColor: '#F8F5E4', borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' }}>
                 <Animated.View style={[{ alignItems: 'center', paddingHorizontal: 24, flex: 1, justifyContent: 'center' }, animatedTimerScale]}>
                    <View className='w-full'>
                      <Text className='text-royal-black text-sm font-bold text-center mb-2 tracking-widest uppercase opacity-60'>Days Sober:</Text>
                      <View className='flex-row justify-center items-end gap-1'>
                         <Text className='text-royal-black text-6xl font-black tracking-tighter'>{elapsedTime.days}</Text>
                         <Text className='text-royal-black text-xl font-bold mb-2 mr-4'>DAYS</Text>
                         <Text className='text-royal-black text-2xl font-bold mb-2 opacity-40'>{elapsedTime.hours}h {elapsedTime.minutes}m {elapsedTime.seconds}s</Text>
                      </View>
                    </View>
                  </Animated.View>
              </Pressable>
            </View>

            {/* FAB Backdrop (Dims background & disables interaction) */}
            <RNAnimated.View
              style={{
                position: 'absolute',
                top: 0, left: 0, right: 0, bottom: 0,
                backgroundColor: '#000',
                opacity: fabAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, 0.6], 
                }),
                zIndex: 60, // Above TopBar (50)
              }}
              pointerEvents={fabOpen ? 'auto' : 'none'}
            >
               <Pressable style={{ flex: 1 }} onPress={toggleFab} />
            </RNAnimated.View>

            {/* FAB Container (Right Aligned) */}
            <View 
              style={{ position: 'absolute', bottom: 40, right: 24, alignItems: 'center', zIndex: 70 }} 
              pointerEvents="box-none"
            >
              <View className='items-center'> 
              {[
                { icon: Hand, color: '#A80017', delay: 0, x: -70, y: -135 }, // Top Left
                { icon: Brain, color: '#050505', delay: 100, x: 0, y: -135 }, // Top Right (Above FAB)
                { icon: MessageCircle, color: '#050505', delay: 200, x: -70, y: -75 }, // Bottom Left
                { icon: RotateCcw, color: '#A80017', delay: 300, x: 0, y: -75 }, // Bottom Right (Above FAB)
              ].map((item, index) => {
                const translateY = fabAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, item.y],
                });
                const translateX = fabAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0, item.x],
                });
                const opacity = fabAnim.interpolate({
                  inputRange: [0, 0.5, 1],
                  outputRange: [0, 0, 1],
                });
                const scale = fabAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.5, 1],
                });

                return (
                  <RNAnimated.View
                    key={index}
                    style={{
                      position: 'absolute',
                      transform: [{ translateY }, { translateX }, { scale }],
                      opacity,
                      zIndex: -1,
                    }}
                  >
                    <Pressable
                      className='w-14 h-14 rounded-full items-center justify-center shadow-lg'
                      style={{ backgroundColor: item.color }}
                    >
                      <item.icon size={24} color="white" />
                    </Pressable>
                  </RNAnimated.View>
                );
              })}

              <Pressable
                onPress={toggleFab}
                className='bg-majestic-red items-center justify-center shadow-xl active:scale-95 transition-transform'
                style={{ width: 64, height: 64, borderRadius: 32 }}
              >
                <RNAnimated.View style={{ transform: [{ rotate: fabAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) }] }}>
                  <Plus size={32} color="white" />
                </RNAnimated.View>
              </Pressable>
              </View>
            </View>
            
            {/* Sheet Cover for Main Content (Prevents interaction when sheet is open) */}
             {profileOpen && (
                <Pressable onPress={toggleProfile} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 }} />
             )}
          </SafeAreaView>
        </Animated.View>

        {/* Profile Bottom Sheet */}
        <Animated.View 
          style={[{ 
            position: 'absolute', 
            top: screenHeight * 0.1, // Start 10% from top
            left: 0, 
            right: 0, 
            bottom: 0,
            backgroundColor: '#F8F5E4', 
            borderTopLeftRadius: 24, 
            borderTopRightRadius: 24,
            padding: 24,
            overflow: 'hidden',
          }, sheetStyle]}
        >
          <View className='w-12 h-1.5 bg-royal-black/10 rounded-full self-center mb-8' />
          <Text className='text-royal-black text-3xl font-black text-center mb-2'>Profile</Text>
          <Text className='text-royal-black/60 text-center mb-8'>Keep up the majestic work!</Text>
          
          <View className='bg-white rounded-2xl p-4 mb-4 shadow-sm'>
            <Text className='text-royal-black font-bold mb-1'>Display Name</Text>
            <Text className='text-royal-black/80'>Bonzai Master</Text>
          </View>
          
          <View className='bg-white rounded-2xl p-4 mb-4 shadow-sm'>
            <Text className='text-royal-black font-bold mb-1'>Sobriety Date</Text>
            <Text className='text-royal-black/80'>{sobrietyStart.toDateString()}</Text>
          </View>

          <Pressable onPress={toggleProfile} className='mt-auto h-14 bg-royal-black rounded-2xl items-center justify-center mb-10'>
            <Text className='text-white font-bold text-lg'>Close</Text>
          </Pressable>
        </Animated.View>

      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
