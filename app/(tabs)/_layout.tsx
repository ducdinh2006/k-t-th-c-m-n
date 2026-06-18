import { Tabs } from 'expo-router';
import React from 'react';
import { useAuth } from '../../src/context/AuthContext';
import Ionicons from '@expo/vector-icons/Ionicons';
import { dinhcrizTheme } from '../../src/theme/dinhcriz';

export default function TabLayout() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';
  const isLoggedIn = !!user;
  const theme = dinhcrizTheme.colors;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarStyle: {
          backgroundColor: theme.surface,
          borderTopWidth: 0,
          height: 72,
          paddingBottom: 10,
          paddingTop: 8,
          shadowColor: '#24185d',
          shadowOffset: { width: 0, height: -6 },
          shadowOpacity: 0.08,
          shadowRadius: 12,
          elevation: 12,
        },
        tabBarItemStyle: {
          borderRadius: 18,
          marginHorizontal: 4,
          marginTop: 4,
        },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        headerShown: false,
      }}
    >
      {/* Tab 1: Trang chủ sản phẩm */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Mua sắm',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'storefront' : 'storefront-outline'} size={22} color={color} />
          ),
        }}
      />
      
      {/* Tab 2: Quản trị Admin (Chỉ hiển thị cho admin) */}
      <Tabs.Screen
        name="admin"
        options={{
          title: 'Quản trị',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'grid' : 'grid-outline'} size={22} color={color} />
          ),
          href: isAdmin ? undefined : null, // Ẩn hoàn toàn tab nếu không phải admin
        }}
      />

      {/* Tab 3: Đăng ký */}
      <Tabs.Screen
        name="register"
        options={{
          title: 'Đăng ký',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name={focused ? 'sparkles' : 'sparkles-outline'} size={22} color={color} />
          ),
          href: isLoggedIn ? null : undefined, // Ẩn khi đã đăng nhập
        }}
      />

      {/* Tab 4: Đăng nhập / Hồ sơ */}
      <Tabs.Screen
        name="login"
        options={{
          title: isLoggedIn ? (isAdmin ? 'Hồ sơ Admin' : 'Hồ sơ') : 'Đăng nhập',
          tabBarIcon: ({ color, focused }) => {
            const iconName = isLoggedIn
              ? (focused ? 'person-circle' : 'person-circle-outline')
              : (focused ? 'log-in' : 'log-in-outline');
            return <Ionicons name={iconName} size={22} color={color} />;
          },
        }}
      />

      {/* Ẩn các file route cũ của Expo mặc định */}
      <Tabs.Screen
        name="profile"
        options={{ href: null }}
      />
      <Tabs.Screen
        name="explore"
        options={{ href: null }}
      />
    </Tabs>
  );
}
