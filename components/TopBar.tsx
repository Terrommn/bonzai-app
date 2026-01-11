import { View, Text } from 'react-native';
import { Zap } from 'lucide-react-native';

interface TopBarProps {
  leftText?: string;
  rightElement?: React.ReactNode;
}

export function TopBar({ leftText = 'Bonzai', rightElement }: TopBarProps) {
  return (
    <View className='flex-row justify-between items-center px-6 py-5 bg-skeleton z-50'>
      <Text className='text-royal-black text-2xl font-extrabold uppercase tracking-wide'>{leftText}</Text>
      <View className='flex-row items-center bg-white/10 rounded-full px-3 py-1'>
        {rightElement || (
          <>
            <Zap size={24} color="#A80017" />
            <Text className='text-royal-black text-lg font-bold ml-2'>0 days</Text>
          </>
        )}
      </View>
    </View>
  );
}