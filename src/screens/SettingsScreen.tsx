import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { RootState, AppDispatch } from '../store';

export default function SettingsScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { loading } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', onPress: () => dispatch(logout()) },
      ]
    );
  };

  return (
    <View style={{ flex: 1, backgroundColor: 'white', padding: 16 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 16 }}>Settings</Text>
      <TouchableOpacity style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
        <Text>Profile</Text>
      </TouchableOpacity>
      <TouchableOpacity style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
        <Text>Privacy</Text>
      </TouchableOpacity>
      <TouchableOpacity style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}>
        <Text>Notifications</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: '#e5e7eb' }}
        onPress={handleLogout}
        disabled={loading}
      >
        <Text style={{ color: loading ? '#9ca3af' : '#ef4444' }}>
          {loading ? 'Logging out...' : 'Logout'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}