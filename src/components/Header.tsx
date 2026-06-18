// ================================================================
// FILE: Header.tsx — Thanh tiêu đề phong cách SHEIN
// ================================================================

import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Alert, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { dinhcrizBrand, dinhcrizTheme } from '../theme/dinhcriz';

type Props = {
  onOpenCart?: () => void;
  onOpenOrders?: () => void;
  onOpenProfile?: () => void;
  guestCartCount?: number; // Số sản phẩm trong giỏ tạm (chưa đăng nhập)
};

export default function Header({ onOpenCart, onOpenOrders, onOpenProfile, guestCartCount = 0 }: Props) {
  const { user, logout, isLoggedIn, cartCount } = useAuth();
  const router = useRouter();
  const theme = dinhcrizTheme.colors;
  // Tổng badge giỏ hàng: nếu đăng nhập dùng cartCount, chưa đăng nhập dùng guestCartCount
  const totalCart = isLoggedIn ? cartCount : guestCartCount;

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      {
        text: 'Đăng xuất',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/(tabs)' as any);
        },
      },
    ]);
  };

  return (
    <View style={styles.header}>
      <View style={styles.logoRow}>
        <View style={styles.logoContainer}>
          <View style={styles.logoBadge}>
            <Ionicons name="diamond-outline" size={18} color={theme.surface} />
          </View>
          <View>
            <Text style={styles.logoText}>{dinhcrizBrand.name}</Text>
            <Text style={styles.logoSub}>{dinhcrizBrand.tagline}</Text>
          </View>
        </View>
        
        <View style={styles.userSection}>
          {isLoggedIn ? (
            <View style={styles.loggedInRow}>
              <Text style={styles.welcomeText} numberOfLines={1}>
                Xin chao, <Text style={styles.usernameText}>{user?.username}</Text>
              </Text>

              <View style={styles.actionRow}>
                {/* Cart — luôn hiện */}
                <TouchableOpacity style={styles.actionBtn} onPress={onOpenCart}>
                  <Ionicons name="cart-outline" size={22} color={theme.text} />
                  {totalCart > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{totalCart}</Text>
                    </View>
                  )}
                </TouchableOpacity>

                {/* Orders */}
                <TouchableOpacity style={styles.actionBtn} onPress={onOpenOrders}>
                  <Ionicons name="cube-outline" size={22} color={theme.text} />
                </TouchableOpacity>

                {/* Profile */}
                <TouchableOpacity style={styles.actionBtn} onPress={onOpenProfile}>
                  <Ionicons name="person-circle-outline" size={22} color={theme.text} />
                </TouchableOpacity>

                {/* Logout */}
                <TouchableOpacity style={[styles.actionBtn, styles.logoutBtn]} onPress={handleLogout}>
                  <Ionicons name="log-out-outline" size={20} color={theme.primary} />
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={styles.guestRow}>
              {/* Nút giỏ hàng — luôn hiện dù chưa đăng nhập */}
              <TouchableOpacity style={styles.actionBtn} onPress={onOpenCart}>
                <Ionicons name="cart-outline" size={22} color={theme.text} />
                {totalCart > 0 && (
                  <View style={styles.badge}>
                    <Text style={styles.badgeText}>{totalCart}</Text>
                  </View>
                )}
              </TouchableOpacity>

              <Ionicons name="person-circle-outline" size={22} color={theme.text} style={{ marginLeft: 4 }} />
              <TouchableOpacity style={styles.loginLink} onPress={() => router.push('/(tabs)/login' as any)}>
                <Text style={styles.loginLinkText}>Vao shop</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: '#fff',
    paddingTop: 44,
    paddingBottom: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 0,
    shadowColor: '#2e1f75',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 10,
  },
  logoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  logoBadge: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#5B3DF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#1E163D',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 0.6,
  },
  logoSub: {
    color: '#6E6690',
    fontSize: 11,
    marginTop: 2,
  },
  userSection: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    marginLeft: 10,
  },
  loggedInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  welcomeText: {
    color: '#6E6690',
    fontSize: 12,
    maxWidth: 110,
  },
  usernameText: {
    fontWeight: 'bold',
    color: '#5B3DF5',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  actionBtn: {
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoutBtn: {
    marginLeft: 4,
  },
  badge: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: '#FF8A5B',
    borderRadius: 9,
    minWidth: 18,
    height: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
    paddingHorizontal: 2,
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },
  guestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loginLink: {
    backgroundColor: '#5B3DF5',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
    marginLeft: 4,
  },
  loginLinkText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: 'bold',
  },
});
