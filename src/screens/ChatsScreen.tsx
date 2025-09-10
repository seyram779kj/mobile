import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';

const mockChats = [
  { id: '1', name: 'John Doe', lastMessage: 'Hey, how are you?', lastMessageTime: '10:30 AM', unreadCount: 2 },
  { id: '2', name: 'Jane Smith', lastMessage: 'See you later!', lastMessageTime: '9:15 AM', unreadCount: 0 },
  // Add more mock data
];

export default function ChatsScreen({ navigation }) {
  const renderChatItem = ({ item }) => (
    <TouchableOpacity
      className="flex-row items-center p-4 border-b border-gray-200"
      onPress={() => navigation.navigate('Chat', { chatId: item.id })}
    >
      <View className="w-12 h-12 bg-gray-300 rounded-full mr-4" />
      <View className="flex-1">
        <Text className="font-bold text-lg">{item.name}</Text>
        <Text className="text-gray-600">{item.lastMessage}</Text>
      </View>
      <View className="items-end">
        <Text className="text-gray-500 text-sm">{item.lastMessageTime}</Text>
        {item.unreadCount > 0 && (
          <View className="bg-blue-500 rounded-full w-6 h-6 items-center justify-center mt-1">
            <Text className="text-white text-xs">{item.unreadCount}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={mockChats}
        keyExtractor={(item) => item.id}
        renderItem={renderChatItem}
      />
    </View>
  );
}