// ================================================================
// FILE: RegisterScreen.tsx — Đăng ký tài khoản mới
//
// Luồng:
//   1. Nhập username, password, xác nhận password
//   2. Gọi registerUser() lưu vào SQLite
//   3. Thành công → goBack() về Login để đăng nhập
//   4. Thất bại (username đã tồn tại) → hiện thông báo lỗi
//
// navigation.goBack(): quay lại màn hình trước trong stack (Login)
// ================================================================

import React, { useState } from 'react';
import {
    Alert, KeyboardAvoidingView, Platform,
    ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { registerUser } from '../components/database';

type Props = { navigation: any };

export default function RegisterScreen({ navigation }: Props) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = () => {
    // Kiểm tra dữ liệu nhập
    if (!username.trim() || !password.trim() || !confirm.trim()) {
      Alert.alert('Lỗi', 'Vui lòng điền đầy đủ thông tin');
      return;
    }
    if (username.trim().length < 3) {
      Alert.alert('Lỗi', 'Tên đăng nhập phải có ít nhất 3 ký tự');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Lỗi', 'Mật khẩu phải có ít nhất 6 ký tự');
      return;
    }
    if (password !== confirm) {
      Alert.alert('Lỗi', 'Mật khẩu xác nhận không khớp');
      return;
    }

    setLoading(true);

    // registerUser(): lưu user vào bảng users trong SQLite
    // Trả về { success, message }
    const result = registerUser(username.trim(), password.trim());
    setLoading(false);

    if (result.success) {
      Alert.alert('✅ Đăng ký thành công', 'Tài khoản đã được tạo. Vui lòng đăng nhập.', [
        {
          text: 'Đăng nhập ngay',
          // goBack(): quay lại trang Login
          onPress: () => navigation.goBack(),
        },
      ]);
    } else {
      // Thất bại: username đã tồn tại hoặc lỗi khác
      Alert.alert('❌ Đăng ký thất bại', result.message || 'Có lỗi xảy ra');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Tiêu đề */}
        <View style={styles.logoBox}>
          <Text style={styles.logoText}>SHEIN</Text>
          <Text style={styles.logoSub}>Đăng ký để mua sắm ngay</Text>
        </View>

        {/* Form */}
        <View style={styles.form}>
          <Text style={styles.label}>Tên đăng nhập *</Text>
          <TextInput
            style={styles.input}
            placeholder="Tối thiểu 3 ký tự"
            value={username}
            onChangeText={setUsername}
            autoCapitalize="none"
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

          {/* Nút đăng ký */}
          <TouchableOpacity
            style={[styles.registerBtn, loading && { opacity: 0.7 }]}
            onPress={handleRegister}
            disabled={loading}
          >
            <Text style={styles.registerBtnText}>
              {loading ? 'Đang xử lý...' : '✅ Đăng ký'}
            </Text>
          </TouchableOpacity>

          {/* Link quay lại Login */}
          <TouchableOpacity
            style={styles.backLink}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backLinkText}>← Đã có tài khoản? Đăng nhập</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff', padding: 24 },
  logoBox: { alignItems: 'center', paddingVertical: 32 },
  logoIcon: { display: 'none' }, // Remove emoji
  logoText: { fontSize: 28, fontWeight: '900', color: '#000', marginTop: 8, letterSpacing: 2 },
  logoSub: { fontSize: 14, color: '#666', marginTop: 8 },
  form: {
    backgroundColor: '#fff', borderRadius: 8, padding: 24,
    borderWidth: 1, borderColor: '#eee',
    marginBottom: 30,
  },
  label: { fontSize: 13, fontWeight: '600', color: '#000', marginBottom: 6, marginTop: 14 },
  input: {
    borderWidth: 1, borderColor: '#ddd', borderRadius: 4,
    paddingHorizontal: 14, paddingVertical: 14,
    fontSize: 15, color: '#000', backgroundColor: '#fafafa',
  },
  registerBtn: {
    backgroundColor: '#000', borderRadius: 4,
    paddingVertical: 15, alignItems: 'center', marginTop: 24,
  },
  registerBtnText: { color: '#fff', fontSize: 15, fontWeight: 'bold', textTransform: 'uppercase' },
  backLink: { alignItems: 'center', marginTop: 20, paddingVertical: 4 },
  backLinkText: { color: '#000', fontWeight: 'bold', fontSize: 14, textDecorationLine: 'underline' },
});
