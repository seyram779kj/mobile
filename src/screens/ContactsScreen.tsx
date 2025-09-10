import React from 'react';
import { View, Text, FlatList, TouchableOpacity } from 'react-native';

const mockContacts = [
  { id: '1', name: 'John Doe', phone: '123-456-7890' },
  { id: '2', name: 'Jane Smith', phone: '098-765-4321' },
  // Add more
];

export default function ContactsScreen() {
  const renderContactItem = ({ item }) => (
    <TouchableOpacity className="flex-row items-center p-4 border-b border-gray-200">
      <View className="w-12 h-12 bg-gray-300 rounded-full mr-4" />
      <View className="flex-1">
        <Text className="font-bold text-lg">{item.name}</Text>
        <Text className="text-gray-600">{item.phone}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View className="flex-1 bg-white">
      <FlatList
        data={mockContacts}
        keyExtractor={(item) => item.id}
        renderItem={renderContactItem}
      />
    </View>
  );
}