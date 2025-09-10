import React, { useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Image, Alert, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchStories } from '../store/slices/storiesSlice';
import { Story } from '../store/types';
import { RootState, AppDispatch } from '../store';

export default function StoriesScreen() {
  const dispatch = useDispatch<AppDispatch>();
  const { stories, loading } = useSelector((state: RootState) => state.stories);

  useEffect(() => {
    dispatch(fetchStories());
  }, [dispatch]);

  const handleStoryPress = (story: Story) => {
    Alert.alert('Story', `Media: ${story.mediaUrl}\nType: ${story.type}`);
  };

  if (loading) {
    return (
      <View className="flex-1 bg-white justify-center items-center">
        <ActivityIndicator size="large" color="#3b82f6" />
      </View>
    );
  }

  return (
    <View className="flex-1 bg-white p-4">
      <Text className="text-xl font-bold mb-4">Stories</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {stories.map((story) => (
          <TouchableOpacity
            key={story.id}
            className="items-center mr-4"
            onPress={() => handleStoryPress(story)}
          >
            <View className="w-16 h-16 rounded-full mb-2 border-2 border-blue-500 p-0.5">
              <Image
                source={{ uri: story.user?.avatarUrl || 'https://via.placeholder.com/64' }}
                className="w-full h-full rounded-full"
              />
            </View>
            <Text className="text-sm text-center">{story.user?.name || 'Unknown'}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}