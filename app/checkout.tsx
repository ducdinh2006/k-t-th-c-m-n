// ================================================================
// FILE: app/checkout.tsx — Màn hình đặt hàng
//
// Hiển thị sau khi nhấn "Mua ngay"
// Người dùng nhập SĐT + địa chỉ để hoàn tất đơn hàng
// ================================================================

import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert, KeyboardAvoidingView, Platform,
    ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import { addOrder, fetchUserById, updateUserInfo } from '../src/components/database';
import { useAuth } from '../src/context/AuthContext';
import { dinhcrizBrand, dinhcrizTheme } from '../src/theme/dinhcriz';

const theme = dinhcrizTheme.colors;

export default function CheckoutScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const params = useLocalSearchParams();

  // Lấy thông tin sản phẩm từ params
  const productId   = Number(params.productId);
  const productName = params.productName as string;
  const price       = Number(params.price);

  const [phone,   setPhone]   = useState('');
  const [address, setAddress] = useState('');
  const [saveInfo, setSaveInfo] = useState(true);
  const [loading, setLoading] = useState(false);

  // Điền sẵn thông tin nếu user đã lưu trước đó
  useEffect(() => {
    if (user?.id) {
      fetchUserById(user.id).then(info => {
        if (info?.phone)   setPhone(info.phone);
        if (info?.address) setAddress(info.address);
      });
    }
  }, [user]);

  const handleOrder = async () => {
    if (!phone.trim()) { Alert.alert('Lỗi', 'Vui lòng nhập số điện thoại'); return; }
    if (!address.trim()) { Alert.alert('Lỗi', 'Vui lòng nhập địa chỉ giao hàng'); return; }
    if (phone.length < 9) { Alert.alert('Lỗi', 'Số điện thoại không hợp lệ'); return; }

    setLoading(true);

    if (saveInfo && user?.id) {
      await updateUserInfo(user.id, user.username, phone.trim(), address.trim());
    }

    await addOrder({
      userId: user!.id,
      productId,
      productName,
      productPrice: price,
      productImg: '',
      quantity: 1,
      recipientName: user?.username || 'Khach hang',
      phone: phone.trim(),
      address: address.trim(),
      orderDate: new Date().toLocaleString('vi-VN'),
      status: 'Chờ xác nhận',
    });

    setLoading(false);

    Alert.alert(
      '✅ Đặt hàng thành công!',
      `Đơn hàng "${productName}" đã được xác nhận.\nChúng tôi sẽ liên hệ qua SĐT: ${phone}`,
      [{ text: 'OK', onPress: () => router.back() }]
    );
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backBtn}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Thanh toan {dinhcrizBrand.name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* Thông tin sản phẩm */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>San pham dat mua</Text>
          <View style={styles.productRow}>
            <Text style={styles.productName}>{productName}</Text>
            <Text style={styles.productPrice}>{Number(price).toLocaleString('vi-VN')}đ</Text>
          </View>
        </View>

        {/* Form địa chỉ giao hàng */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Thong tin giao hang</Text>

          <Text style={styles.label}>Số điện thoại *</Text>
          <TextInput
            style={styles.input}
            placeholder="VD: 0912345678"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            maxLength={11}
          />

          <Text style={styles.label}>Địa chỉ giao hàng *</Text>
          <TextInput
            style={[styles.input, { height: 90, textAlignVertical: 'top' }]}
            placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố"
            value={address}
            onChangeText={setAddress}
            multiline
            numberOfLines={3}
          />

          {/* Lưu thông tin */}
          <TouchableOpacity
            style={styles.saveRow}
            onPress={() => setSaveInfo(!saveInfo)}
          >
            <View style={[styles.checkbox, saveInfo && styles.checkboxActive]}>
              {saveInfo && <Text style={{ color: '#fff', fontSize: 12 }}>✓</Text>}
            </View>
            <Text style={styles.saveText}>Luu thong tin cho lan sau</Text>
          </TouchableOpacity>
        </View>

        {/* Tóm tắt đơn hàng */}
        <View style={styles.card}>
          <Text style={styles.sectionTitle}>Tom tat thanh toan</Text>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Tien hang</Text>
            <Text style={styles.summaryVal}>{Number(price).toLocaleString('vi-VN')}đ</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryKey}>Phi van chuyen</Text>
            <Text style={[styles.summaryVal, { color: theme.success }]}>Mien phi</Text>
          </View>
          <View style={[styles.summaryRow, styles.totalRow]}>
            <Text style={styles.totalKey}>Tong cong</Text>
            <Text style={styles.totalVal}>{Number(price).toLocaleString('vi-VN')}đ</Text>
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Nút đặt hàng */}
      <View style={styles.bottomBar}>
        <View style={styles.totalPreview}>
          <Text style={styles.totalPreviewLabel}>Tong tien</Text>
          <Text style={styles.totalPreviewVal}>{Number(price).toLocaleString('vi-VN')}đ</Text>
        </View>
        <TouchableOpacity
          style={[styles.orderBtn, loading && { opacity: 0.7 }]}
          onPress={handleOrder}
          disabled={loading}
        >
          <Text style={styles.orderBtnText}>
            {loading ? 'Dang xu ly...' : 'DAT HANG NGAY'}
          </Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: theme.surface, paddingTop: 44, paddingBottom: 14, paddingHorizontal: 16,
    shadowColor: '#2e1f75',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 8,
  },
  backBtn: { color: theme.text, fontSize: 22, fontWeight: 'bold', width: 40 },
  headerTitle: { color: theme.text, fontSize: 16, fontWeight: '800' },
  card: { backgroundColor: theme.surface, marginHorizontal: 12, marginTop: 12, borderRadius: 22, padding: 18, borderWidth: 1, borderColor: theme.border, ...dinhcrizTheme.shadow },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: theme.text, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.5 },
  productRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  productName: { fontSize: 14, color: theme.textMuted, flex: 1, marginRight: 8 },
  productPrice: { fontSize: 16, fontWeight: '800', color: theme.primaryDark },
  label: { fontSize: 13, fontWeight: '700', color: theme.textMuted, marginBottom: 6, marginTop: 10 },
  input: {
    borderWidth: 1.5, borderColor: theme.border, borderRadius: 16,
    paddingHorizontal: 12, paddingVertical: 10, fontSize: 14, color: '#333',
    backgroundColor: theme.surfaceAlt,
  },
  saveRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12, gap: 8 },
  checkbox: {
    width: 20, height: 20, borderRadius: 4, borderWidth: 2,
    borderColor: theme.border, justifyContent: 'center', alignItems: 'center',
  },
  checkboxActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  saveText: { fontSize: 13, color: theme.textMuted },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: theme.border },
  summaryKey: { fontSize: 13, color: theme.textMuted },
  summaryVal: { fontSize: 13, fontWeight: '700', color: theme.text },
  totalRow: { borderBottomWidth: 0, paddingTop: 12 },
  totalKey: { fontSize: 15, fontWeight: '800', color: theme.text },
  totalVal: { fontSize: 18, fontWeight: '800', color: theme.primaryDark },
  bottomBar: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: theme.surface, padding: 12, gap: 10,
    borderTopWidth: 1, borderTopColor: theme.border,
  },
  totalPreview: { flex: 1 },
  totalPreviewLabel: { fontSize: 11, color: theme.textMuted },
  totalPreviewVal: { fontSize: 16, fontWeight: '800', color: theme.primaryDark },
  orderBtn: {
    flex: 2, backgroundColor: theme.primary, borderRadius: 16,
    paddingVertical: 14, alignItems: 'center',
  },
  orderBtnText: { color: '#fff', fontWeight: '800', fontSize: 14, letterSpacing: 0.5 },
});
