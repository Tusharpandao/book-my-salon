import { Redirect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { ActivityIndicator, View } from 'react-native';

export default function Index() {
  const { isAuthenticated, userProfile, loading } = useAuth();

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/login" />;
  }

  if (userProfile?.role === 'customer') {
    return <Redirect href="/(customer)/home" />;
  }

  if (userProfile?.role === 'owner') {
    return <Redirect href="/(owner)/dashboard" />;
  }

  return <Redirect href="/login" />;
}
