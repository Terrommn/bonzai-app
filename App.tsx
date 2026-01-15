import { StatusBar } from 'expo-status-bar';
import { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, Dimensions, Pressable, Animated as RNAnimated } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Zap, Hand, Brain, MessageCircle, RotateCcw, Plus, User, Flame, Leaf, AlertTriangle, Phone, ChevronRight, Moon, Smile, Wallet, Banknote, ArrowRight } from 'lucide-react-native';
import { GestureHandlerRootView, GestureDetector, Gesture } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming, Easing, useDerivedValue, runOnJS, withRepeat, withSequence, withDelay } from 'react-native-reanimated';
import { TopBar } from './components/TopBar';
import { BottomSheet } from './components/BottomSheet';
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

// Money Confetti Component
function MoneyConfetti({ onComplete }: { onComplete: () => void }) {
  const [items] = useState(() => Array.from({ length: 30 }).map((_, i) => ({
    id: i,
    x: Math.random() * (screenWidth - 40),
    delay: Math.random() * 500,
    duration: 1500 + Math.random() * 1000,
    rotation: Math.random() * 360,
    color: Math.random() > 0.5 ? '#A80017' : '#050505', // Randomly Red or Black
  })));

  useEffect(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000 }} pointerEvents="none">
      {items.map((item) => (
        <MoneyParticle key={item.id} {...item} />
      ))}
    </View>
  );
}

function MoneyParticle({ x, delay, duration, rotation, color }: any) {
  const translateY = useSharedValue(-50);
  const rotate = useSharedValue(Math.random() * 180);
  
  useEffect(() => {
    translateY.value = withDelay(delay, withTiming(screenHeight, { duration, easing: Easing.bezier(0.25, 0.1, 0.25, 1) }));
    rotate.value = withDelay(delay, withTiming(rotation + 360, { duration }));
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: x },
      { translateY: translateY.value },
      { rotate: `${rotate.value}deg` }
    ],
  }));

  return (
    <Animated.View style={[animatedStyle, { position: 'absolute' }]}>
      <Banknote size={24} color={color} fill={color + '20'} />
    </Animated.View>
  );
}

// Meditation Component
function MeditationSession({ onComplete }: { onComplete: () => void }) {
  const [timeLeft, setTimeLeft] = useState(60);
  const [phase, setPhase] = useState<'Inhale' | 'Exhale'>('Inhale');
  const scale = useSharedValue(1);
  const progress = useSharedValue(0); // 0 to 1 over 60 seconds

  useEffect(() => {
    // Breathing Animation (4s in, 4s out = 8s cycle)
    scale.value = withRepeat(
      withSequence(
        withTiming(1.5, { duration: 4000, easing: Easing.inOut(Easing.quad) }), // Inhale
        withTiming(1, { duration: 4000, easing: Easing.inOut(Easing.quad) })  // Exhale
      ),
      -1,
      true // Reverse? No, sequence handles it. Wait, sequence is 1 -> 1.5 -> 1. So reverse is false.
      // Actually withSequence(in, out) goes 1->1.5->1. So set reverse to false.
    );

    // Text Phase Sync
    const phaseInterval = setInterval(() => {
      setPhase((p) => (p === 'Inhale' ? 'Exhale' : 'Inhale'));
    }, 4000);

    // Countdown Timer
    const timerInterval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerInterval);
          clearInterval(phaseInterval);
          onComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(phaseInterval);
      clearInterval(timerInterval);
    };
  }, []);

  const animatedCircleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const animatedTextStyle = useAnimatedStyle(() => ({
    opacity: withTiming(phase === 'Inhale' ? 1 : 0.7, { duration: 2000 }),
  }));

  return (
    <View className='items-center justify-center py-10'>
      <View className='items-center justify-center w-64 h-64'>
        {/* Outer Glow/Ripple */}
        <Animated.View
           style={[
             animatedCircleStyle,
             {
               position: 'absolute',
               width: 200,
               height: 200,
               borderRadius: 100,
               backgroundColor: '#A80017', // Majestic Red
               opacity: 0.2,
             }
           ]}
        />
        {/* Inner Circle */}
        <Animated.View
           style={[
             animatedCircleStyle,
             {
               width: 160,
               height: 160,
               borderRadius: 80,
               backgroundColor: '#A80017', // Majestic Red
               alignItems: 'center',
               justifyContent: 'center',
               shadowColor: "#A80017",
               shadowOffset: { width: 0, height: 0 },
               shadowOpacity: 0.5,
               shadowRadius: 20,
               elevation: 10,
             }
           ]}
        >
            <View className='w-full h-full rounded-full border-4 border-white/20' />
        </Animated.View>
        
        {/* Text Overlay */}
        <View className='absolute items-center'>
            <Animated.Text className='text-white text-2xl font-bold mb-1 tracking-widest uppercase' style={animatedTextStyle}>
                {phase === 'Inhale' ? 'Breathe In' : 'Breathe Out'}
            </Animated.Text>
            <Text className='text-white/80 text-lg font-medium'>{timeLeft}</Text>
        </View>
      </View>
      
      <Text className='text-royal-black/50 text-sm mt-8 font-medium tracking-widest uppercase'>Relax & Focus</Text>
    </View>
  );
}

export default function App() {
  const [daysSober, setDaysSober] = useState(0);
  const scrollX = useRef(new RNAnimated.Value(0)).current; 
  const [sobrietyStart] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 14); // Start at Day 14 for testing
    return date;
  });
  const [secondsSober, setSecondsSober] = useState(0);
  const [showConfetti, setShowConfetti] = useState(false);

  // FAB State
  const [fabOpen, setFabOpen] = useState(false);
  const fabAnim = useRef(new RNAnimated.Value(0)).current;

  const topHeight = useSharedValue(INITIAL_TOP_HEIGHT);
  const context = useSharedValue({ y: 0 });

  const [activeSheet, setActiveSheet] = useState<string | null>(null);
  const sheetProgress = useSharedValue(0); // 0: Closed, 1: Open

  useEffect(() => {
    // If we have an active sheet (and it's not null), we should animate background
    // But BottomSheet component drives the 'sheetProgress' shared value for its own Y-translation?
    // Actually, in the architecture I planned: 
    // App keeps 'sheetProgress'. BottomSheet uses it.
    // BottomSheet logic: when isOpen changes, it animates progress.
    // So App just needs to render the sheet.
    // The mainContentStyle depends on sheetProgress.
  }, [activeSheet]);

  const openSheet = (sheetName: string) => {
    setActiveSheet(sheetName);
    // Auto-close FAB if it's open (except for Profile which is not in FAB)
    if (fabOpen) toggleFab();
  };

  const closeSheet = () => {
    setActiveSheet(null);
  };

  const mainContentStyle = useAnimatedStyle(() => {
    const scale = 1 - (sheetProgress.value * 0.08); // Scale down to 0.92
    const borderRadius = sheetProgress.value * 20; // Round corners
    const opacity = 1 - (sheetProgress.value * 0.1); // Subtle dim
    return {
      transform: [{ scale }],
      borderRadius,
      opacity,
      overflow: 'hidden',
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
    const updateTimer = () => {
      const now = new Date();
      const diff = now.getTime() - sobrietyStart.getTime();
      setSecondsSober(diff / 1000);
      setElapsedTime(calculateElapsedTime());
      setDaysSober(Math.floor(diff / (1000 * 60 * 60 * 24)));
    };

    const interval = setInterval(updateTimer, 1000);
    updateTimer();
    return () => clearInterval(interval);
  }, [sobrietyStart]);

  const toggleFab = () => {
    const toValue = fabOpen ? 0 : 1;
    RNAnimated.timing(fabAnim, {
      toValue,
      duration: 300,
      useNativeDriver: true,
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

  // Pan Gesture for dragging the divider
  const panGesture = Gesture.Pan()
    .onStart(() => {
      context.value = { y: topHeight.value };
    })
    .onUpdate((event) => {
      const newHeight = context.value.y + event.translationY;
      topHeight.value = Math.max(TOP_HEIGHT_SMALL, Math.min(TOP_HEIGHT_BIG, newHeight));
    })
    .onEnd((event) => {
      const velocity = event.velocityY;
      const currentHeight = topHeight.value;
      const midpoint = (TOP_HEIGHT_BIG + TOP_HEIGHT_SMALL) / 2;
      
      // Determine target based on position and velocity
      let targetHeight;
      if (velocity > 500) {
        // Fast downward swipe - expand top
        targetHeight = TOP_HEIGHT_BIG;
      } else if (velocity < -500) {
        // Fast upward swipe - expand bottom
        targetHeight = TOP_HEIGHT_SMALL;
      } else {
        // Slow drag - snap to nearest
        targetHeight = currentHeight > midpoint ? TOP_HEIGHT_BIG : TOP_HEIGHT_SMALL;
      }
      
      topHeight.value = withTiming(targetHeight, {
        duration: 400,
        easing: Easing.bezier(0.25, 0.1, 0.25, 1),
      });
    });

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
    const progress = (topHeight.value - TOP_HEIGHT_SMALL) / (TOP_HEIGHT_BIG - TOP_HEIGHT_SMALL);
    const scale = 1 + 0.4 * (1 - progress);

    // progress = 1: Panel is SMALL (Timer is at bottom)
    // progress = 0: Panel is BIG (Timer is expanded)
    const paddingLeft = progress * 32; // Reduced from 48 to 32 to move it closer to the edge
    
    // Expanded (0): Needs ~80px to clear the top radius
    // Collapsed (1): Needs ~16px as requested before
    const paddingTop = 40 * (1 - progress) + 16 * progress;

    return {
      transform: [{ scale }],
      paddingTop,
      justifyContent: 'flex-start', // Always align to top, use padding for offset
    };
  });

  const animatedSpacerStyle = useAnimatedStyle(() => {
    const progress = (topHeight.value - TOP_HEIGHT_SMALL) / (TOP_HEIGHT_BIG - TOP_HEIGHT_SMALL);
    return {
      flex: 1 - progress, // 0 when Collapsed (Left), 1 when Expanded (Center)
    };
  });

  const animatedMoneyStyle = useAnimatedStyle(() => {
    const progress = (topHeight.value - TOP_HEIGHT_SMALL) / (TOP_HEIGHT_BIG - TOP_HEIGHT_SMALL);
    const opacity = Math.max(0, (1 - progress) - 0.2) / 0.8; // Fade in when nearly expanded
    
    return {
      opacity,
      transform: [{ translateY: progress * 50 }],
      height: (1 - progress) * 400, // Increased height for three rows
      marginTop: (1 - progress) * 40,
      overflow: 'hidden',
    };
  });

  const animatedHeaderStyle = useAnimatedStyle(() => {
    const progress = (topHeight.value - TOP_HEIGHT_SMALL) / (TOP_HEIGHT_BIG - TOP_HEIGHT_SMALL);
    // Hide when unexpanded (progress = 1)
    return {
      opacity: Math.max(0, (1 - progress) - 0.2) / 0.8,
      height: (1 - progress) * 20, 
      marginBottom: (1 - progress) * 4,
      overflow: 'hidden'
    };
  });

  const dailySavings = 20;
  const totalMoney = (secondsSober * dailySavings) / 86400;
  const gramsAvoided = (secondsSober * 2) / 86400; // Assuming 2g per day ($10/g)

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: '#000' }}>
      <StatusBar style="light" />
      <SafeAreaProvider>
        {/* Main Content Animated Wrapper */}
        <Animated.View style={[{ flex: 1, backgroundColor: '#F8F5E4' }, mainContentStyle]}>
          <SafeAreaView className='flex-1 bg-skeleton'>
            <TopBar
              rightElement={
                <View className='flex-row items-center'>
                  <View className='flex-row items-center mr-6'>
                    <Flame size={24} color="#A80017" fill="#A80017" />
                    <Text className='text-royal-black text-xl font-bold ml-1.5'>{daysSober}</Text>
                  </View>
                  <Pressable onPress={() => openSheet('profile')} className='w-10 h-10 rounded-full bg-royal-black items-center justify-center border-2 border-white/20 active:opacity-80'>
                    <User size={20} color="#F8F5E4" />
                  </Pressable>
                </View>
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

                <Animated.View style={[animatedCardsOpacity, { flex: 1, backgroundColor: '#F8F5E4', justifyContent: 'flex-start' }]}>
                  <View style={{ zIndex: 10, overflow: 'visible', paddingBottom: 16 }}>
                  <RNAnimated.ScrollView  
                    horizontal
                    snapToAlignment="start"
                    snapToInterval={CARD_FULL_WIDTH}
                    decelerationRate="fast"
                    disableIntervalMomentum={true}
                    showsHorizontalScrollIndicator={false}
                    style={{ overflow: 'visible' }}
                    contentContainerStyle={{
                      paddingHorizontal: (screenWidth - CARD_FULL_WIDTH) / 2,
                      paddingBottom: 20,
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
                      // Determinar si la card está desbloqueada basado en daysSober
                      const isUnlocked = daysSober >= cardDays[i];
                      // Opacidad base: 0.3 si está bloqueada, 1 si está desbloqueada
                      const unlockOpacity = isUnlocked ? 1 : 0.3;
                      
                      // Combinar opacidad del scroll con opacidad de desbloqueo
                      // Multiplicar los valores del outputRange por el factor de desbloqueo
                      const opacity = scrollX.interpolate({
                        inputRange,
                        outputRange: [0.6 * unlockOpacity, 1 * unlockOpacity, 0.6 * unlockOpacity],
                        extrapolate: 'clamp',
                      });

                      // Calcular tiempo restante para desbloquear (si está bloqueada)
                      const targetSeconds = cardDays[i] * 24 * 3600;
                      const remainingSeconds = Math.max(0, targetSeconds - secondsSober);
                      const remainingDays = Math.floor(remainingSeconds / (24 * 3600));
                      const remainingHours = Math.floor((remainingSeconds % (24 * 3600)) / 3600);

                      return (
                        <View key={i} style={{ width: CARD_FULL_WIDTH, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 20 }}>
                          <RNAnimated.View
                            className='h-64 rounded-2xl flex-col justify-between items-center p-6'
                            style={{
                              width: CARD_WIDTH,
                              backgroundColor: `hsl(${i * 40}, 70%, 60%)`,
                              shadowColor: '#000',
                              shadowOffset: { width: 0, height: 8 },
                              shadowOpacity: 0.25,
                              shadowRadius: 12,
                              elevation: 8,
                              transform: [{ scale }],
                              opacity,
                            }}
                          >
                            <View />
                            <Text className='text-white text-4xl font-bold text-center'>{bonsaiTypes[i]}</Text>
                            <Text className='text-white text-xl font-semibold'>{cardDays[i]} Days</Text>
                            
                            {/* Overlay con countdown para cards bloqueadas */}
                            {!isUnlocked && (
                              <View 
                                style={{
                                  position: 'absolute',
                                  top: 0,
                                  left: 0,
                                  right: 0,
                                  bottom: 0,
                                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                                  borderRadius: 16,
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  padding: 16,
                                }}
                              >
                                <Text className='text-white/80 text-xs font-bold uppercase tracking-wider mb-2 text-center'>
                                  Desbloquea en
                                </Text>
                                <View className='flex-row items-baseline gap-1'>
                                  <Text className='text-white text-3xl font-black'>{remainingDays}</Text>
                                  <Text className='text-white/80 text-sm font-bold'>d</Text>
                                  <Text className='text-white/60 text-lg font-bold mx-1'>•</Text>
                                  <Text className='text-white text-3xl font-black'>{remainingHours}</Text>
                                  <Text className='text-white/80 text-sm font-bold'>h</Text>
                                </View>
                              </View>
                            )}
                          </RNAnimated.View>
                        </View>
                      );
                    })}
                  </RNAnimated.ScrollView>
                  </View>

                  {/* Metrics Dashboard Header (Fixed) */}
                  <View className='mx-6 mt-4 mb-4' style={{ zIndex: 20 }}>
                    <View className='flex-row justify-between items-center px-1'>
                       <Text className='text-royal-black/40 font-black text-[10px] uppercase tracking-[2px]'>Progress</Text>
                       <Pressable 
                         onPress={() => openSheet('metrics')} 
                         className='flex-row items-center bg-royal-black/5 px-3 py-1.5 rounded-full active:bg-royal-black/10'
                       >
                         <Text className='text-royal-black/80 font-bold text-[10px] uppercase tracking-wider mr-1'>Details</Text>
                         <ChevronRight size={12} color="#050505" opacity={0.5} />
                       </Pressable>
                    </View>
                  </View>

                  {/* Scrollable Progress Bars */}
                  <ScrollView className='flex-1' showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 24 }}>
                    {/* Brain Rewire */}
                    <View className='mb-6'>
                       <View className='flex-row justify-between items-end mb-2.5'>
                          <View className='flex-row items-center gap-2'>
                             <Brain size={14} color="#A80017" className='opacity-30' />
                             <Text className='text-royal-black/50 font-bold text-[10px] uppercase tracking-widest'>Brain Rewire</Text>
                          </View>
                          <Text className='text-royal-black font-black text-[10px]'>
                            {Math.min((secondsSober / (90 * 24 * 3600)) * 100, 100).toFixed(6)}%
                          </Text>
                       </View>
                       <View className='h-1.5 bg-royal-black/5 rounded-full overflow-hidden'>
                          <View 
                            className='h-full bg-majestic-red rounded-full' 
                            style={{ width: `${Math.min((secondsSober / (90 * 24 * 3600)) * 100, 100)}%` }} 
                          />
                       </View>
                    </View>

                    {/* Next Bonsai */}
                    <View className='mb-6'>
                      {(() => {
                        const nextLevelIndex = cardDays.findIndex(d => d > daysSober);
                        const isMaxed = nextLevelIndex === -1;
                        const prevDays = isMaxed ? 0 : (nextLevelIndex > 0 ? cardDays[nextLevelIndex - 1] : 0);
                        const targetDays = isMaxed ? 100 : cardDays[nextLevelIndex];
                        const label = isMaxed ? "Zen Master" : bonsaiTypes[nextLevelIndex];
                        
                        // Calculate progress based on seconds for smoothness
                        const prevSeconds = prevDays * 24 * 3600;
                        const targetSeconds = targetDays * 24 * 3600;
                        const progress = isMaxed ? 100 : Math.max(0, Math.min(100, ((secondsSober - prevSeconds) / (targetSeconds - prevSeconds)) * 100));

                        return (
                          <>
                            <View className='flex-row justify-between items-end mb-2.5'>
                               <View className='flex-row items-center gap-2'>
                                 <Leaf size={14} color="#A80017" className='opacity-30' />
                                 <Text className='text-royal-black/50 font-bold text-[10px] uppercase tracking-widest'>{isMaxed ? 'Bonzai master' : 'Next Bonzai'}</Text>
                               </View>
                               <Text className='text-royal-black font-black text-[10px]'>{progress.toFixed(6)}%</Text>
                            </View>
                            <View className='h-1.5 bg-royal-black/5 rounded-full overflow-hidden'>
                              <View 
                                className='h-full bg-majestic-red rounded-full' 
                                style={{ width: `${progress}%` }} 
                              />
                            </View>
                          </>
                        );
                      })()}
                    </View>

                    {/* Recovery Milestones */}
                    {[
                      { label: "11-OH-THC Cleared", days: 2, icon: Zap },
                      { label: "Receptors Recovering", days: 2, icon: Brain },
                      { label: "Headaches Peak", days: 4, icon: AlertTriangle },
                      { label: "Night Sweats", days: 7, icon: Flame },
                      { label: "Anger Peak", days: 10, icon: Zap },
                      { label: "Appetite Returns", days: 14, icon: Leaf },
                      { label: "Anxiety Eases", days: 14, icon: Smile },
                      { label: "Receptors Restored", days: 28, icon: Brain },
                      { label: "REM Rebound", days: 30, icon: Moon },
                      { label: "Metabolites Cleared", days: 30, icon: Leaf },
                    ].sort((a, b) => a.days - b.days).map((item, i) => {
                      const targetSeconds = item.days * 24 * 3600;
                      const progress = Math.min((secondsSober / targetSeconds) * 100, 100);
                      const isComplete = progress >= 100;
                      
                      return (
                      <View key={i} className='mb-6'>
                         <View className='flex-row justify-between items-end mb-2.5'>
                            <View className='flex-row items-center gap-2'>
                               <View className={`w-3.5 h-3.5 items-center justify-center ${isComplete ? '' : 'opacity-30'}`}>
                                 <item.icon size={14} color="#A80017" />
                               </View>
                               <Text className={`text-[10px] uppercase tracking-widest font-bold ${isComplete ? 'text-majestic-red' : 'text-royal-black/50'}`}>
                                 {item.label}
                               </Text>
                            </View>
                            <Text className={`font-black text-[10px] ${isComplete ? 'text-majestic-red' : 'text-royal-black'}`}>
                              {isComplete ? 'COMPLETED' : `${progress.toFixed(6)}%`}
                            </Text>
                         </View>
                         <View className='h-1.5 bg-royal-black/5 rounded-full overflow-hidden'>
                            <View 
                              className={`h-full rounded-full ${isComplete ? 'bg-majestic-red' : 'bg-royal-black/20'}`}
                              style={{ width: `${progress}%` }} 
                            />
                         </View>
                      </View>
                    )})}

                  </ScrollView>
                </Animated.View>
              </Animated.View>

              {/* Divider (No Gesture) */}
              <View className='w-full h-20 items-center justify-center bg-royal-black z-0' style={{ marginTop: -24, marginBottom: -24 }}>
                <GestureDetector gesture={panGesture}>
                  <Animated.View className='w-16 h-2 bg-white/30 rounded-full' />
                </GestureDetector>
              </View>

              {/* Bottom Pane: Timer */}
              <Pressable onPress={expandBottom} style={{ flex: 1, backgroundColor: '#F8F5E4', borderTopLeftRadius: 32, borderTopRightRadius: 32, overflow: 'hidden' }}>
                 <View style={{ paddingHorizontal: 24, flex: 1 }}>
                    <Animated.View style={animatedTimerScale}>
                        <View style={{ flexDirection: 'row', width: '100%' }}>
                          {/* Left Spacer - Animates from 0 to 1 */}
                          <Animated.View style={animatedSpacerStyle} />
                          
                          {/* Content */}
                          <View>
                            <View className='pt-4'>
                              <Text className='text-royal-black text-sm font-bold mb-2 tracking-widest uppercase opacity-60 text-left'>Days Sober:</Text>
                              <View className='flex-row items-end gap-1'>
                                <Text className='text-royal-black text-6xl font-black tracking-tighter'>{elapsedTime.days}</Text>
                                <Text className='text-royal-black text-xl font-bold mb-2 mr-4'>DAYS</Text>
                                <Text className='text-royal-black text-2xl font-bold mb-2 opacity-40'>{elapsedTime.hours}h {elapsedTime.minutes}m {elapsedTime.seconds}s</Text>
                              </View>
                            </View>
                          </View>

                          {/* Right Spacer - Always 1 to balance the center or push to left */}
                          <View style={{ flex: 1 }} />
                        </View>
                    </Animated.View>

                    {/* Money Saved Section (Visible only when Expanded) */}
                    <Animated.View style={[{ width: '100%', alignItems: 'center' }, animatedMoneyStyle]}>
                       <View className='w-full max-w-sm px-6 py-4 gap-4'>
                          {/* Lifetime Savings Card */}
                          <View 
                            className='bg-white rounded-3xl p-5 flex-row items-center justify-between'
                            style={{
                              shadowColor: '#000',
                              shadowOffset: { width: 0, height: 2 },
                              shadowOpacity: 0.05,
                              shadowRadius: 8,
                              elevation: 2,
                            }}
                          >
                             <View className='flex-row items-center gap-4 flex-1'>
                                <View className='w-14 h-14 rounded-2xl bg-majestic-red/10 items-center justify-center'>
                                   <Wallet size={28} color="#A80017" />
                                </View>
                                <View className='flex-1'>
                                   <Text className='text-royal-black/50 font-bold text-[11px] uppercase tracking-wider mb-1'>Total Savings</Text>
                                   <Text className='text-royal-black font-black text-2xl leading-tight'>${totalMoney.toFixed(4)}</Text>
                                </View>
                             </View>
                          </View>

                          {/* Checkout Money Card */}
                          <View 
                            className='bg-white rounded-3xl p-5 flex-row items-center justify-between'
                            style={{
                              shadowColor: '#000',
                              shadowOffset: { width: 0, height: 2 },
                              shadowOpacity: 0.05,
                              shadowRadius: 8,
                              elevation: 2,
                            }}
                          >
                             <View className='flex-row items-center gap-4 flex-1'>
                                <View className='w-14 h-14 rounded-2xl bg-royal-black/10 items-center justify-center'>
                                   <Banknote size={28} color="#050505" />
                                </View>
                                <View className='flex-1'>
                                   <Text className='text-royal-black/50 font-bold text-[11px] uppercase tracking-wider mb-1'>Available to Checkout</Text>
                                   <Text className='text-royal-black font-black text-2xl leading-tight'>${totalMoney.toFixed(4)}</Text>
                                </View>
                             </View>
                          </View>

                          {/* Weed Avoided Card */}
                          <View 
                            className='bg-white rounded-3xl p-5 flex-row items-center justify-between'
                            style={{
                              shadowColor: '#000',
                              shadowOffset: { width: 0, height: 2 },
                              shadowOpacity: 0.05,
                              shadowRadius: 8,
                              elevation: 2,
                            }}
                          >
                             <View className='flex-row items-center gap-4 flex-1'>
                                <View className='w-14 h-14 rounded-2xl bg-majestic-red/10 items-center justify-center'>
                                   <Leaf size={28} color="#A80017" />
                                </View>
                                <View className='flex-1'>
                                   <Text className='text-royal-black/50 font-bold text-[11px] uppercase tracking-wider mb-1'>Total Weed Avoided</Text>
                                   <Text className='text-royal-black font-black text-2xl leading-tight'>{gramsAvoided.toFixed(4)}g</Text>
                                </View>
                             </View>
                          </View>
                       </View>
                    </Animated.View>
                  </View>
                  {/* End of Bottom Pane Content */}
              </Pressable>
            </View>

            {/* Confetti Overlay */}
            {showConfetti && <MoneyConfetti onComplete={() => setShowConfetti(false)} />}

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
              style={{ position: 'absolute', bottom: 40, right: 24, alignItems: 'center', zIndex: 70, height: 400, justifyContent: 'flex-end' }} 
              pointerEvents="box-none"
            >
              <View className='items-center w-full h-full justify-end' pointerEvents="box-none"> 
              {[
                { icon: AlertTriangle, color: '#A80017', delay: 0, x: 0, y: -325, sheet: 'panic' },
                { icon: Hand, color: '#A80017', delay: 100, x: 0, y: -260, sheet: 'pledge' }, 
                { icon: Brain, color: '#050505', delay: 200, x: 0, y: -195, sheet: 'meditate' }, 
                { icon: MessageCircle, color: '#050505', delay: 300, x: 0, y: -130, sheet: 'message' }, 
                { icon: RotateCcw, color: '#A80017', delay: 400, x: 0, y: -65, sheet: 'reset' }, 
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
                      bottom: 4, // Center over the main button (64px - 56px)/2
                      transform: [{ translateY }, { translateX }, { scale }],
                      opacity,
                      zIndex: 1,
                      alignItems: 'center', 
                      justifyContent: 'center',
                    }}
                  >
                    <Pressable
                      onPress={() => openSheet(item.sheet)}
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
                style={{ width: 64, height: 64, borderRadius: 32, zIndex: 10 }}
              >
                <RNAnimated.View style={{ transform: [{ rotate: fabAnim.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '45deg'] }) }] }}>
                  <Plus size={32} color="white" />
                </RNAnimated.View>
              </Pressable>
              </View>
            </View>
            
            {/* Sheet Cover for Main Content (Prevents interaction when sheet is open) */}
             {activeSheet && (
                <Pressable onPress={closeSheet} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, zIndex: 100 }} />
             )}
          </SafeAreaView>
        </Animated.View>

        {/* Reusable Bottom Sheet */}
        <BottomSheet 
          isOpen={!!activeSheet} 
          onClose={closeSheet} 
          progress={sheetProgress}
          title={activeSheet === 'profile' ? 'Profile' : 
                 activeSheet === 'pledge' ? 'Daily Pledge' : 
                 activeSheet === 'meditate' ? 'Meditate' : 
                 activeSheet === 'message' ? 'Community' : 
                 activeSheet === 'panic' ? 'Panic Button' :
                 activeSheet === 'reset' ? 'Reset Streak' : 
                 activeSheet === 'metrics' ? 'Detailed Progress' : ''}
        >
          {activeSheet === 'metrics' && (
            <View className='px-6'>
              <Text className='text-royal-black/60 text-center mb-8'>Your journey in numbers.</Text>
              
              {/* Stats Grid */}
              <View className='flex-row flex-wrap justify-between mb-8'>
                {[
                  { label: 'Days Sober', value: elapsedTime.days, icon: Flame, color: '#A80017' },
                  { label: 'Hours Saved', value: elapsedTime.days * 3, icon: Zap, color: '#F59E0B' },
                  { label: 'Money Saved', value: `$${totalMoney.toFixed(2)}`, icon: Leaf, color: '#10B981' },
                  { label: 'Health Gain', value: `${Math.min(elapsedTime.days * 2, 100)}%`, icon: Brain, color: '#3B82F6' },
                ].map((stat, i) => (
                  <View key={i} className='w-[48%] bg-white rounded-3xl p-5 mb-4 shadow-sm border border-black/5'>
                    <View style={{ backgroundColor: stat.color + '15' }} className='w-10 h-10 rounded-2xl items-center justify-center mb-4'>
                       <stat.icon size={20} color={stat.color} />
                    </View>
                    <Text className='text-royal-black font-black text-2xl mb-1'>{stat.value}</Text>
                    <Text className='text-royal-black/40 font-bold text-[10px] uppercase tracking-wider'>{stat.label}</Text>
                  </View>
                ))}
              </View>

              {/* Milestones Preview */}
              <View className='bg-royal-black/5 rounded-3xl p-6 mb-4'>
                 <Text className='text-royal-black font-bold mb-4 uppercase text-[10px] tracking-widest opacity-40'>Upcoming Milestone</Text>
                 <View className='flex-row items-center justify-between'>
                    <View>
                       <Text className='text-royal-black text-xl font-black'>30 Day Blossom</Text>
                       <Text className='text-royal-black/60 text-sm'>14 days remaining</Text>
                    </View>
                    <View className='w-12 h-12 rounded-full bg-white items-center justify-center shadow-sm'>
                       <Leaf size={24} color="#050505" />
                    </View>
                 </View>
              </View>
            </View>
          )}

          {activeSheet === 'profile' && (
            <>
              <Text className='text-royal-black/60 text-center mb-8'>Keep up the majestic work!</Text>
              
              <View className='bg-white rounded-2xl p-4 mb-4 shadow-sm'>
                <Text className='text-royal-black font-bold mb-1'>Display Name</Text>
                <Text className='text-royal-black/80'>Bonzai Master</Text>
              </View>
              
              <View className='bg-white rounded-2xl p-4 mb-4 shadow-sm'>
                <Text className='text-royal-black font-bold mb-1'>Sobriety Date</Text>
                <Text className='text-royal-black/80'>{sobrietyStart.toDateString()}</Text>
              </View>
            </>
          )}

          {activeSheet === 'pledge' && (
             <View className='items-center'>
               <Text className='text-xl text-royal-black text-center mb-4'>I pledge to stay sober today.</Text>
               <View className='w-full h-40 bg-white rounded-2xl mb-4' />
             </View>
          )}

          {activeSheet === 'meditate' && (
             <MeditationSession onComplete={() => {
                // Optional: Show completion state before closing
                closeSheet();
             }} />
          )}

          {activeSheet === 'message' && (
            <View className='items-center'>
               <Text className='text-xl text-royal-black text-center mb-4'>Connect with the tribe.</Text>
               <View className='w-full bg-white rounded-2xl p-4 mb-4 shadow-sm'>
                  <Text className='text-royal-black font-bold mb-2'>Recent Activity</Text>
                  <Text className='text-royal-black/60'>No new messages today.</Text>
               </View>
            </View>
          )}

          {activeSheet === 'panic' && (
             <View className='items-center'>
               <View className='w-20 h-20 rounded-full bg-majestic-red/10 items-center justify-center mb-6'>
                  <AlertTriangle size={40} color="#A80017" />
               </View>
               <Text className='text-2xl text-majestic-red text-center mb-2 font-bold'>Panic Mode</Text>
               <Text className='text-royal-black/60 text-center mb-8 px-4'>
                 Take a deep breath. The urge will pass. Reach out for help if you need it.
               </Text>
               
               <Pressable className='w-full h-14 bg-majestic-red rounded-2xl items-center justify-center mb-4 active:opacity-90 flex-row gap-2' onPress={() => alert('Calling Sponsor...')}>
                  <Phone size={20} color="white" />
                  <Text className='text-white font-bold text-lg'>Call Sponsor</Text>
               </Pressable>

               <Pressable className='w-full h-14 bg-white border border-gray-200 rounded-2xl items-center justify-center mb-4 active:bg-gray-50 flex-row gap-2' onPress={() => openSheet('message')}>
                  <MessageCircle size={20} color="#A80017" />
                  <Text className='text-majestic-red font-bold text-lg'>Chat with Community</Text>
               </Pressable>
             </View>
          )}

          {activeSheet === 'reset' && (
             <View className='items-center'>
               <Text className='text-xl text-majestic-red text-center mb-6 font-bold'>Warning: Reset Streak?</Text>
               <Text className='text-royal-black/60 text-center mb-8'>This will reset your progress to day 0. Are you sure you want to continue?</Text>
               
               <Pressable onPress={() => { setDaysSober(0); closeSheet(); }} className='w-full h-12 bg-majestic-red rounded-xl items-center justify-center mb-4 active:opacity-80'>
                  <Text className='text-white font-bold'>Yes, Reset My Streak</Text>
               </Pressable>
             </View>
          )}
          
          {/* Default Close Button */}
          <Pressable onPress={closeSheet} className='mt-auto h-14 bg-royal-black rounded-2xl items-center justify-center mb-10'>
            <Text className='text-white font-bold text-lg'>Close</Text>
          </Pressable>
        </BottomSheet>

      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
