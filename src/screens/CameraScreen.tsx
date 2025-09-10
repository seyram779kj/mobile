import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, Alert, Image, ActivityIndicator, StyleSheet } from 'react-native';
import { CameraView, CameraType, useCameraPermissions, FlashMode } from 'expo-camera';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { sendMessage } from '../store/slices/messagesSlice';
import { createStory } from '../store/slices/storiesSlice';
import apiService from '../services/api';
import * as FileSystem from 'expo-file-system';

interface CameraScreenParams {
  chatId?: string;
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  center: { justifyContent: 'center', alignItems: 'center' },
  permissionContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 16 },
  permissionText: { textAlign: 'center', marginBottom: 16 },
  button: { backgroundColor: '#3b82f6', padding: 8, borderRadius: 4 },
  buttonText: { color: 'white' },
  image: { flex: 1 },
  overlay: { position: 'absolute', bottom: 0, left: 0, right: 0, padding: 16, backgroundColor: 'rgba(0,0,0,0.5)', flexDirection: 'row', justifyContent: 'space-around' },
  retakeButton: { backgroundColor: '#6b7280', padding: 8, borderRadius: 4 },
  sendButton: { backgroundColor: '#3b82f6', padding: 8, borderRadius: 4 },
  captureButton: { backgroundColor: 'white', borderRadius: 32, width: 64, height: 64, alignSelf: 'center', marginBottom: 16 },
  controlButton: { backgroundColor: 'white', borderRadius: 24, width: 48, height: 48, justifyContent: 'center', alignItems: 'center' },
  controlText: { color: 'black', fontWeight: 'bold' },
});

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [cameraType, setCameraType] = useState<CameraType>('back');
  const [flash, setFlash] = useState<FlashMode>('off');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const cameraRef = useRef<any>(null);
  const navigation = useNavigation();
  const route = useRoute();
  const dispatch = useDispatch<AppDispatch>();
  const { chatId } = (route.params as CameraScreenParams) || {};

  useEffect(() => {
    if (!permission) {
      requestPermission();
    }
  }, [permission]);

  // Cleanup captured image on unmount
  useEffect(() => {
    return () => {
      if (capturedImage) {
        FileSystem.deleteAsync(capturedImage, { idempotent: true }).catch(() => {});
      }
    };
  }, [capturedImage]);

  if (!permission) {
    return <View style={styles.center}><Text>Requesting permissions...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.permissionContainer}>
        <Text style={styles.permissionText}>Camera permission is required to use this feature.</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const takePicture = async () => {
    if (cameraRef.current) {
      try {
        const photo = await cameraRef.current.takePictureAsync({
          quality: 0.7,
          base64: false,
        });
        setCapturedImage(photo.uri);
      } catch (error) {
        Alert.alert('Error', 'Failed to capture photo');
      }
    }
  };

  const handleSend = async () => {
    if (!capturedImage) return;

    setUploading(true);
    try {
      if (chatId) {
        // Send to current chat
        await dispatch(sendMessage({
          chatId,
          data: {
            content: '',
            type: 'image',
            fileUri: capturedImage,
          }
        }));
        // Cleanup file
        await FileSystem.deleteAsync(capturedImage, { idempotent: true });
        navigation.goBack();
      } else {
        // Add to story
        const uploadResult = await apiService.uploadMedia(capturedImage, 'story.jpg', 'image/jpeg', 1024 * 1024);
        await dispatch(createStory({
          mediaUrl: uploadResult.url,
          type: 'image'
        }));
        // Cleanup file
        await FileSystem.deleteAsync(capturedImage, { idempotent: true });
        navigation.goBack();
      }
    } catch (error) {
      Alert.alert('Error', chatId ? 'Failed to send media' : 'Failed to add to story');
    } finally {
      setUploading(false);
    }
  };

  const retake = async () => {
    if (capturedImage) {
      await FileSystem.deleteAsync(capturedImage, { idempotent: true }).catch(() => {});
    }
    setCapturedImage(null);
  };

  if (capturedImage) {
    return (
      <View style={styles.container}>
        <Image source={{ uri: capturedImage }} style={styles.image} />
        <View style={styles.overlay}>
          <TouchableOpacity style={styles.retakeButton} onPress={retake}>
            <Text style={styles.buttonText}>Retake</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.sendButton} onPress={handleSend} disabled={uploading}>
            {uploading ? <ActivityIndicator color="white" /> : <Text style={styles.buttonText}>{chatId ? 'Send' : 'Add to Story'}</Text>}
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        ref={cameraRef}
        style={styles.container}
        facing={cameraType}
        flash={flash}
      />
      <View style={styles.overlay}>
        <TouchableOpacity style={styles.captureButton} onPress={takePicture} />
        <View style={{ flexDirection: 'row', justifyContent: 'space-around' }}>
          <TouchableOpacity style={styles.controlButton} onPress={() => setCameraType(cameraType === 'back' ? 'front' : 'back')}>
            <Text style={styles.controlText}>↻</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={() => setFlash(flash === 'off' ? 'on' : 'off')}>
            <Text style={styles.controlText}>{flash === 'off' ? '⚡' : '⚡'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}