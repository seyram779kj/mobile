import { StatusBar } from 'expo-status-bar';
import { NativeWindStyleSheet } from 'nativewind';
import { Provider } from 'react-redux';
import { store } from './src/store';
import AppNavigator from './src/navigation/AppNavigator';
import { useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { refresh } from './src/store/slices/authSlice';

NativeWindStyleSheet.setOutput({
  default: 'native',
});

function AppContent() {
  useEffect(() => {
    const checkAuth = async () => {
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      if (refreshToken) {
        store.dispatch(refresh());
      }
    };
    checkAuth();
  }, []);

  return <AppNavigator />;
}

export default function App() {
  return (
    <Provider store={store}>
      <AppContent />
      <StatusBar style="auto" />
    </Provider>
  );
}
