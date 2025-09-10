import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TextInput, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { useNavigation, RouteProp, NavigationProp } from '@react-navigation/native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { fetchMessages, sendMessage } from '../store/slices/messagesSlice';
import { Message } from '../store/types';

type ChatScreenRouteProp = RouteProp<{ Chat: { chatId: string } }, 'Chat'>;
type ChatScreenNavigationProp = NavigationProp<{ Camera: { chatId?: string } }>;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  messageContainer: { padding: 12, margin: 8, borderRadius: 8, maxWidth: '75%' },
  myMessage: { backgroundColor: '#3b82f6', alignSelf: 'flex-end' },
  otherMessage: { backgroundColor: '#d1d5db', alignSelf: 'flex-start' },
  messageText: { fontSize: 16 },
  myText: { color: 'white' },
  otherText: { color: 'black' },
  timeText: { fontSize: 12, marginTop: 4 },
  myTime: { color: '#bfdbfe' },
  otherTime: { color: '#6b7280' },
  inputContainer: { flexDirection: 'row', padding: 16, borderTopWidth: 1, borderTopColor: '#e5e7eb' },
  textInput: { flex: 1, borderWidth: 1, borderColor: '#d1d5db', padding: 8, borderRadius: 4, marginRight: 8 },
  sendButton: { backgroundColor: '#3b82f6', padding: 8, borderRadius: 4 },
  sendText: { color: 'white' },
  cameraButton: { backgroundColor: '#10b981', padding: 8, borderRadius: 4, marginRight: 8 },
  cameraText: { color: 'white' },
  mediaImage: { width: 200, height: 200, borderRadius: 8, marginTop: 8 },
});

export default function ChatScreen({ route, navigation }: { route: ChatScreenRouteProp; navigation: ChatScreenNavigationProp }) {
  const { chatId } = route.params;
  const [message, setMessage] = useState('');
  const dispatch = useDispatch<AppDispatch>();
  const { messages, loading } = useSelector((state: RootState) => state.messages);

  useEffect(() => {
    dispatch(fetchMessages(chatId));
  }, [chatId, dispatch]);

  const renderMessage = ({ item }: { item: Message }) => {
    const isMyMessage = item.senderId === 'currentUser'; // Replace with actual user ID check
    return (
      <View style={[styles.messageContainer, isMyMessage ? styles.myMessage : styles.otherMessage]}>
        {item.type === 'image' && item.mediaMeta ? (
          <Image source={{ uri: item.mediaMeta.url }} style={styles.mediaImage} />
        ) : (
          <Text style={[styles.messageText, isMyMessage ? styles.myText : styles.otherText]}>{item.content}</Text>
        )}
        <Text style={[styles.timeText, isMyMessage ? styles.myTime : styles.otherTime]}>
          {new Date(item.timestamp).toLocaleTimeString()}
        </Text>
      </View>
    );
  };

  const handleSendMessage = () => {
    if (message.trim()) {
      dispatch(sendMessage({ chatId, data: { content: message, type: 'text' } }));
      setMessage('');
    }
  };

  const openCamera = () => {
    navigation.navigate('Camera', { chatId });
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={messages}
        keyExtractor={(item) => item.id}
        renderItem={renderMessage}
        inverted
      />
      <View style={styles.inputContainer}>
        <TouchableOpacity style={styles.cameraButton} onPress={openCamera}>
          <Text style={styles.cameraText}>📷</Text>
        </TouchableOpacity>
        <TextInput
          style={styles.textInput}
          placeholder="Type a message"
          value={message}
          onChangeText={setMessage}
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
          <Text style={styles.sendText}>Send</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}