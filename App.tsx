import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '~/components/ui/card';
import { Text } from '~/components/ui/text';
import './global.css';

export default function App() {
  return (
    <View className='flex-1 justify-center items-center bg-background p-6'>
      <Card className='w-full max-w-sm'>
        <CardHeader>
          <CardTitle>Bonzai + RNR</CardTitle>
          <CardDescription>
            React Native Reusables is now configured in your project.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Text>
            You can now use Shadcn-like components in your React Native app with NativeWind v4.
          </Text>
        </CardContent>
        <CardFooter>
          <Button className='w-full'>
            <Text className='text-primary-foreground font-medium'>Get Started</Text>
          </Button>
        </CardFooter>
      </Card>
      <StatusBar style="auto" />
    </View>
  );
}
