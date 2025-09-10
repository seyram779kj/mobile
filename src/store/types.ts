export interface User {
  id: string;
  email: string;
  name: string;
  avatarUrl?: string;
  presence?: {
    status: string;
  };
  pushToken?: string;
}

export interface Chat {
  id: string;
  participants: User[];
  lastMessage?: Message;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  chatId: string;
  senderId: string;
  content: string;
  timestamp: string;
  read: boolean;
  delivered: boolean;
  type?: string;
  mediaMeta?: any;
  ephemeral?: any;
}

export interface AuthState {
  user: User | null;
  tokens: { access: string; refresh: string } | null;
  loading: boolean;
  error: string | null;
  pushToken?: string;
}

export interface ChatsState {
  chats: Chat[];
  currentChat: Chat | null;
  loading: boolean;
}

export interface MessagesState {
  messages: Message[];
  loading: boolean;
}

export interface UsersState {
  currentUser: User | null;
  contacts: User[];
}

export interface Story {
  id: string;
  userId: string;
  mediaUrl: string;
  thumbnailUrl?: string;
  type: 'image' | 'video';
  createdAt: string;
  expiresAt: string;
  views: string[];
  user?: User;
}

export interface StoriesState {
  stories: Story[];
  loading: boolean;
}