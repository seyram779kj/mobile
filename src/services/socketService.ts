import { io, Socket } from 'socket.io-client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { config } from '../config/config';
import { store } from '../store';
import { Message } from '../store/types';

const TOKEN_KEY = 'access_token';

class SocketService {
  private socket: Socket | null = null;
  private serverUrl: string;

  constructor() {
    // Remove /api for socket connection
    this.serverUrl = config.SERVER_URL.replace('/api', '');
  }

  async connect(): Promise<void> {
    if (this.socket?.connected) return;

    const token = await AsyncStorage.getItem(TOKEN_KEY);
    if (!token) {
      throw new Error('No access token found');
    }

    this.socket = io(this.serverUrl, {
      auth: {
        token,
      },
    });

    this.setupEventListeners();
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  private setupEventListeners(): void {
    if (!this.socket) return;

    // Handle incoming messages
    this.socket.on('message:new', (message: Message) => {
      store.dispatch({
        type: 'messages/addMessage',
        payload: message,
      });
    });

    // Handle message delivered
    this.socket.on('message:delivered', (data: { messageId: string; userId: string }) => {
      store.dispatch({
        type: 'messages/socketMarkDelivered',
        payload: data,
      });
    });

    // Handle message read
    this.socket.on('message:read', (data: { messageId: string; userId: string }) => {
      store.dispatch({
        type: 'messages/socketMarkRead',
        payload: data,
      });
    });

    // Handle typing
    this.socket.on('typing', (data: { userId: string; chatId: string; stop?: boolean }) => {
      store.dispatch({
        type: 'chats/setTyping',
        payload: data,
      });
    });

    // Handle presence update
    this.socket.on('presence:update', (data: { userId: string; status: string }) => {
      store.dispatch({
        type: 'users/updatePresence',
        payload: data,
      });
    });

    // Handle connection
    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    // Handle disconnection
    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    // Handle errors
    this.socket.on('error', (error: any) => {
      console.error('Socket error:', error);
    });
  }

  // Emit events
  joinRoom(chatId: string): void {
    if (this.socket) {
      this.socket.emit('join-room', chatId);
    }
  }

  sendMessage(chatId: string, data: { type: string; content: string; mediaMeta?: any; ephemeral?: any }): void {
    if (this.socket) {
      this.socket.emit('message:send', { chatId, ...data });
    }
  }

  startTyping(chatId: string): void {
    if (this.socket) {
      this.socket.emit('typing:start', chatId);
    }
  }

  stopTyping(chatId: string): void {
    if (this.socket) {
      this.socket.emit('typing:stop', chatId);
    }
  }

  setPresence(status: string): void {
    if (this.socket) {
      this.socket.emit('presence:set', status);
    }
  }

  markAsDelivered(messageId: string): void {
    if (this.socket) {
      this.socket.emit('message:delivered', messageId);
    }
  }

  markAsRead(messageId: string): void {
    if (this.socket) {
      this.socket.emit('message:read', messageId);
    }
  }

  isConnected(): boolean {
    return this.socket?.connected || false;
  }
}

const socketService = new SocketService();
export default socketService;