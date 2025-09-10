import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { register, clearError } from '../store/slices/authSlice';
import { RootState, AppDispatch } from '../store';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigation = useNavigation();
  const dispatch = useDispatch<AppDispatch>();
  const { loading, error, user } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (user) {
      navigation.navigate('Main' as never);
    }
  }, [user, navigation]);

  const handleRegister = () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    dispatch(register({ name, email, password }));
  };

  const handleNameChange = (text: string) => {
    setName(text);
    if (error) dispatch(clearError());
  };

  const handleEmailChange = (text: string) => {
    setEmail(text);
    if (error) dispatch(clearError());
  };

  const handlePasswordChange = (text: string) => {
    setPassword(text);
    if (error) dispatch(clearError());
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 16, backgroundColor: 'white' }}>
      <Text style={{ fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 32 }}>Register for GIST</Text>
      <TextInput
        style={{ borderWidth: 1, borderColor: '#d1d5db', padding: 12, marginBottom: 16, borderRadius: 8 }}
        placeholder="Name"
        value={name}
        onChangeText={handleNameChange}
      />
      <TextInput
        style={{ borderWidth: 1, borderColor: '#d1d5db', padding: 12, marginBottom: 16, borderRadius: 8 }}
        placeholder="Email"
        value={email}
        onChangeText={handleEmailChange}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      <TextInput
        style={{ borderWidth: 1, borderColor: '#d1d5db', padding: 12, marginBottom: 16, borderRadius: 8 }}
        placeholder="Password"
        secureTextEntry
        value={password}
        onChangeText={handlePasswordChange}
      />
      {error && <Text style={{ color: 'red', marginBottom: 16, textAlign: 'center' }}>{error}</Text>}
      <TouchableOpacity
        style={{ backgroundColor: '#3b82f6', padding: 12, borderRadius: 8, marginBottom: 16 }}
        onPress={handleRegister}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={{ color: 'white', textAlign: 'center', fontWeight: 'bold' }}>Register</Text>
        )}
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Login' as never)}>
        <Text style={{ textAlign: 'center', color: '#3b82f6' }}>Already have an account? Login</Text>
      </TouchableOpacity>
    </View>
  );
}