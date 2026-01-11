import React, { useState } from 'react';
import { View, Pressable } from 'react-native';
import { Home, Sprout, User } from 'lucide-react-native';

export function BottomNav() {
  const [activeTab, setActiveTab] = useState('home');

  const tabs = [
    { id: 'home', icon: Home },
    { id: 'garden', icon: Sprout },
    { id: 'profile', icon: User },
  ];

  return (
    <View className="absolute bottom-10 left-8 right-8 flex-row items-center justify-around bg-card h-20 rounded-full px-2 border-4 border-royal-black/5 shadow-2xl shadow-royal-black/20">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <Pressable
            key={tab.id}
            onPress={() => setActiveTab(tab.id)}
            className={`w-14 h-14 items-center justify-center rounded-full ${
              isActive ? 'bg-majestic-red shadow-lg shadow-majestic-red/40' : 'bg-transparent'
            }`}
          >
            <Icon
              size={24}
              color={isActive ? '#F8F5E4' : '#050505'}
              strokeWidth={isActive ? 2.5 : 2}
            />
          </Pressable>
        );
      })}
    </View>
  );
}