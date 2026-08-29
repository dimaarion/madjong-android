import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useColorScheme } from '@/hooks/use-color-scheme';
import * as SystemUI from 'expo-system-ui';

export default function RootLayout() {
  const colorScheme = useColorScheme();
    SystemUI.setBackgroundColorAsync('transparent');
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
          <Stack.Screen  name="index" options={{
              presentation: 'fullScreenModal',
              headerShown: false, }} />
      </Stack>
      <StatusBar hidden={true}  style="dark" />
    </ThemeProvider>
  );
}
