// ================================================================
// FILE: app/(tabs)/register.tsx — Đăng ký tài khoản
// ================================================================

import Ionicons from '@expo/vector-icons/Ionicons';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
    Alert, KeyboardAvoidingView, Platform,
    ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { registerUser } from '../../src/components/database';
import { dinhcrizBrand, dinhcrizTheme } from '../../src/theme/dinhcriz';

const theme = dinhcrizTheme.colors;

export default function RegisterTabScreen() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [phone,    setPhone]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const handleRegister = async () => {
    if (!username.trim() || !password.trim() || !confirm.trim()) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin'); return;
    }
    if (username.trim().length < 3) {
      Alert.alert('Lỗi', 'Tên đăng nhập phải có ít nhất 3 ký tự'); return;
    }
    if (password.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự'); return;
    }
    if (password !== confirm) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp'); return;
    }
    if (phone.trim() && phone.trim().length < 9) {
      Alert.alert('Lỗi', 'Số điện thoại không hợp lệ'); return;
    }

    setLoading(true);
    const result = await registerUser(username.trim(), password.trim(), phone.trim());
    setLoading(false);

    if (result.success) {
      Alert.alert('✅ Thành công', 'Tài khoản đã được tạo! Vui lòng đăng nhập.', [
        {
          text: 'Đăng nhập ngay',
          onPress: () => {
            setUsername(''); setPassword(''); setConfirm(''); setPhone('');
            router.replace('/(tabs)/login');
          },
        },
      ]);
    } else {
      Alert.alert('❌ Thất bại', result.message || 'Có lỗi xảy ra');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.logoBox}>
          <View style={styles.brandIcon}>
            <Ionicons name="sparkles" size={28} color="#fff" />
          </View>
          <Text style={styles.logoText}>Tạo tài khoản {dinhcrizBrand.name}</Text>
          <Text style={styles.logoSub}>Gia nhập shop thời trang theo phong cách riêng của bạn</Text>
        </View>

        <View style={styles.form}>
          <Text style={styles.label}>Tên đăng nhập *</Text>
          <TextInput
            style={styles.input}
            placeholder="Tối thiểu 3 ký tự"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
          />

          <Text style={styles.label}>Số điện thoại</Text>
          <TextInput
            style={styles.input}
            placeholder="VD: 0912345678 (tùy chọn)"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={11}
          />

          <Text style={styles.label}>Mật khẩu *</Text>
          <TextInput
            style={styles.input}
            placeholder="Tối thiểu 6 ký tự"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Text style={styles.label}>Xác nhận mật khẩu *</Text>
          <TextInput
            style={styles.input}
            placeholder="Nhập lại mật khẩu"
            value={confirm}
            onChangeText={setConfirm}
            secureTextEntry
          />

          <TouchableOpacity
            style={[styles.btn, loading && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, justifyContent: 'center' }}>
              <Ionicons name="checkmark-circle-outline" size={16} color="#fff" />
              <Text style={styles.btnText}>{loading ? 'Đang xử lý...' : 'TẠO TÀI KHOẢN'}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.backLink}
            onPress={() => router.replace('/(tabs)/login')}
          >
            <Text style={styles.backLinkText}>Đã có tài khoản? Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  scrollContent: { padding: 24, justifyContent: 'center', minHeight: '100%' as any },
  logoBox: { alignItems: 'center', marginBottom: 24 },
  brandIcon: {
    width: 72, height: 72, borderRadius: 24, backgroundColor: theme.primary,
    justifyContent: 'center', alignItems: 'center', marginBottom: 10,
    ...dinhcrizTheme.shadow,
  },
  logoText: { fontSize: 24, fontWeight: '800', color: theme.text, marginTop: 4, letterSpacing: 0.3, textAlign: 'center' },
  logoSub: { fontSize: 13, color: theme.textMuted, marginTop: 6, textAlign: 'center', lineHeight: 20, paddingHorizontal: 18 },
  form: {
    backgroundColor: theme.surface, borderRadius: 28, padding: 24,
    borderWidth: 1, borderColor: theme.border, ...dinhcrizTheme.shadow,
  },
  label: { fontSize: 12, fontWeight: '700', color: theme.textMuted, marginBottom: 6, marginTop: 14 },
  input: {
    borderWidth: 1.5, borderColor: theme.border, borderRadius: 16,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
    color: theme.text, backgroundColor: theme.surfaceAlt,
  },
  btn: {
    backgroundColor: theme.primary, borderRadius: 16, paddingVertical: 14,
    alignItems: 'center', marginTop: 24, ...dinhcrizTheme.shadow,
  },
  btnText: { color: '#fff', fontSize: 15, fontWeight: 'bold' },
  backLink: { alignItems: 'center', marginTop: 16, paddingVertical: 4 },
  backLinkText: { color: theme.primary, fontWeight: '700', fontSize: 13 },
});
