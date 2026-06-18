// ================================================================
// FILE: app/(tabs)/login.tsx
// ================================================================

import Ionicons from '@expo/vector-icons/Ionicons';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    Alert, FlatList, Image, KeyboardAvoidingView, Modal, Platform,
    ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View,
} from 'react-native';
import {
    fetchOrdersByUserId, fetchUserById, initDatabase, loginUser, updateFullProfile,
    type Order,
} from '../../src/components/database';
import { useAuth } from '../../src/context/AuthContext';
import { dinhcrizBrand, dinhcrizTheme } from '../../src/theme/dinhcriz';

const theme = dinhcrizTheme.colors;
const RED = theme.primary;

// ── Modal sửa hồ sơ ───────────────────────────────────────────
function EditProfileModal({
  visible, onClose, userId, initialData, onSaved,
}: {
  visible: boolean; onClose: () => void; userId: number;
  initialData: { fullName: string; bio: string; gender: string; birthday: string; phone: string; avatar: string };
  onSaved: (d: typeof initialData) => void;
}) {
  const [fullName, setFullName] = useState(initialData.fullName);
  const [bio,      setBio]      = useState(initialData.bio);
  const [gender,   setGender]   = useState(initialData.gender);
  const [birthday, setBirthday] = useState(initialData.birthday);
  const [phone,    setPhone]    = useState(initialData.phone);
  const [avatar,   setAvatar]   = useState(initialData.avatar);

  useEffect(() => {
    setFullName(initialData.fullName); setBio(initialData.bio);
    setGender(initialData.gender); setBirthday(initialData.birthday);
    setPhone(initialData.phone); setAvatar(initialData.avatar);
  }, [visible, initialData.fullName, initialData.bio, initialData.gender,
      initialData.birthday, initialData.phone, initialData.avatar]);

  const pickAvatar = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') { Alert.alert('Cần quyền', 'Vui lòng cho phép truy cập thư viện ảnh'); return; }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing: true, aspect: [1, 1], quality: 0.8,
    });
    if (!res.canceled) setAvatar(res.assets[0].uri);
  };

  const handleSave = async () => {
    await updateFullProfile(userId, { fullName, bio, gender, birthday, phone, avatar });
    onSaved({ fullName, bio, gender, birthday, phone, avatar });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide">
      <View style={s.editRoot}>
        <View style={s.editHeader}>
          <TouchableOpacity onPress={onClose}><Text style={s.editBack}>←</Text></TouchableOpacity>
          <Text style={s.editTitle}>Sửa hồ sơ</Text>
          <TouchableOpacity onPress={handleSave}><Text style={s.editSaveBtn}>Lưu</Text></TouchableOpacity>
        </View>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={s.avatarCenter}>
            <TouchableOpacity onPress={pickAvatar} activeOpacity={0.85}>
              {avatar
                ? <Image source={{ uri: avatar }} style={s.avatarLarge} />
                : <View style={[s.avatarLarge, s.avatarEmpty]}><Ionicons name="person" size={48} color="#94a3b8" /></View>
              }
            </TouchableOpacity>
            <TouchableOpacity onPress={pickAvatar} style={s.editAvatarRow}>
              <Ionicons name="create-outline" size={14} color="#475569" />
              <Text style={s.editAvatarText}> Sửa</Text>
            </TouchableOpacity>
          </View>
          <View style={s.fieldBlock}>
            <Text style={s.fieldLabel}>Tên</Text>
            <TextInput style={s.fieldInput} value={fullName} onChangeText={setFullName} placeholder="Nhập tên của bạn" />
          </View>
          <View style={s.fieldBlock}>
            <Text style={s.fieldLabel}>Tiểu sử</Text>
            <TextInput style={[s.fieldInput, { height: 72, textAlignVertical: 'top' }]}
              value={bio} onChangeText={setBio} placeholder="Giới thiệu bản thân..." multiline />
          </View>
          <View style={s.fieldBlock}>
            <Text style={s.fieldLabel}>Giới tính</Text>
            <View style={s.genderRow}>
              {['Nam', 'Nữ', 'Khác'].map(g => (
                <TouchableOpacity key={g} style={[s.genderBtn, gender === g && s.genderBtnActive]} onPress={() => setGender(g)}>
                  <Text style={[s.genderText, gender === g && s.genderTextActive]}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={s.fieldBlock}>
            <Text style={s.fieldLabel}>Ngày sinh</Text>
            <TextInput style={s.fieldInput} value={birthday} onChangeText={setBirthday}
              placeholder="DD/MM/YYYY" keyboardType="numeric" maxLength={10} />
          </View>
          <View style={s.fieldBlock}>
            <Text style={s.fieldLabel}>Số điện thoại</Text>
            <TextInput style={s.fieldInput} value={phone} onChangeText={setPhone}
              placeholder="VD: 0912345678" keyboardType="phone-pad" maxLength={11} />
          </View>
          <View style={{ height: 40 }} />
        </ScrollView>
      </View>
    </Modal>
  );
}

// ── InfoRow ───────────────────────────────────────────────────
function InfoRow({ label, value, onPress, red }: {
  label: string; value: string; onPress?: () => void; red?: boolean;
}) {
  return (
    <TouchableOpacity style={s.row} onPress={onPress} activeOpacity={onPress ? 0.7 : 1}>
      <Text style={s.rowLabel}>{label}</Text>
      <View style={s.rowRight}>
        <Text style={[s.rowValue, red && { color: RED }]} numberOfLines={1}>{value}</Text>
        {onPress && <Ionicons name="chevron-forward" size={16} color={theme.secondary} />}
      </View>
    </TouchableOpacity>
  );
}

// ── Modal lịch sử đơn hàng ────────────────────────────────────
function OrderHistoryModal({
  visible, onClose, orders, loading,
}: {
  visible: boolean; onClose: () => void; orders: Order[]; loading: boolean;
}) {
  const fmt = (n: number) => n.toLocaleString('vi-VN') + 'đ';

  const statusColor = (s: string) =>
    s === 'Đã nhận' ? theme.success : s === 'Đang giao' ? '#3b82f6' : theme.warning;
  const statusBg = (s: string) =>
    s === 'Đã nhận' ? '#f0fdf4' : s === 'Đang giao' ? '#eff6ff' : '#fffbeb';

  return (
    <Modal visible={visible} animationType="slide">
      <View style={s.root}>
        {/* Header */}
        <View style={[s.editHeader, { flexDirection: 'row', alignItems: 'center' }]}>
          <TouchableOpacity onPress={onClose} style={s.backIconBtn}>
            <Ionicons name="arrow-back" size={22} color={theme.text} />
          </TouchableOpacity>
          <Text style={[s.editTitle, { flex: 1, textAlign: 'center', marginRight: 40 }]}>
            Lịch sử đơn hàng
          </Text>
        </View>

        {loading ? (
          <View style={s.ordersEmpty}>
            <Ionicons name="hourglass-outline" size={52} color={theme.secondary} />
            <Text style={s.ordersEmptyText}>Đang tải đơn hàng...</Text>
          </View>
        ) : orders.length === 0 ? (
          <View style={s.ordersEmpty}>
            <Ionicons name="cube-outline" size={72} color={theme.border} />
            <Text style={s.ordersEmptyText}>Chưa có đơn hàng nào</Text>
            <Text style={s.ordersEmptySub}>Hãy mua sắm và quay lại đây nhé!</Text>
          </View>
        ) : (
          <FlatList
            data={orders}
            keyExtractor={item => item.id.toString()}
            contentContainerStyle={{ padding: 12, paddingBottom: 40 }}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              const total = item.productPrice * item.quantity;
              return (
                <View style={s.orderCard}>
                  {/* Tiêu đề đơn */}
                  <View style={s.orderCardHead}>
                    <View style={s.orderIdRow}>
                      <Ionicons name="cube-outline" size={14} color={theme.primary} />
                      <Text style={s.orderIdText}>Đơn #{item.id}</Text>
                    </View>
                    <View style={[s.statusBadge, { backgroundColor: statusBg(item.status) }]}>
                      <Text style={[s.statusText, { color: statusColor(item.status) }]}>
                        {item.status}
                      </Text>
                    </View>
                  </View>

                  {/* Ngày đặt */}
                  <Text style={s.orderDate}>{item.orderDate}</Text>

                  {/* Sản phẩm */}
                  <View style={s.orderProdRow}>
                    <View style={s.orderProdImgBox}>
                      <Ionicons name="bag-handle-outline" size={24} color={theme.secondary} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.orderProdName} numberOfLines={2}>{item.productName}</Text>
                      <Text style={s.orderProdMeta}>
                        {fmt(item.productPrice)} × {item.quantity}
                      </Text>
                    </View>
                    <Text style={s.orderTotalPrice}>{fmt(total)}</Text>
                  </View>

                  {/* Thông tin giao */}
                  <View style={s.orderDivider} />
                  <View style={s.orderInfoRow}>
                    <Ionicons name="person-outline" size={13} color={theme.textMuted} />
                    <Text style={s.orderInfoText}>{item.recipientName}  ·  {item.phone}</Text>
                  </View>
                  <View style={s.orderInfoRow}>
                    <Ionicons name="location-outline" size={13} color={theme.textMuted} />
                    <Text style={s.orderInfoText} numberOfLines={2}>{item.address}</Text>
                  </View>
                </View>
              );
            }}
          />
        )}
      </View>
    </Modal>
  );
}

// ── COMPONENT CHÍNH ───────────────────────────────────────────
export default function LoginTabScreen() {
  const router = useRouter();
  const { login, logout, user, isLoggedIn } = useAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading,  setLoading]  = useState(false);

  const [profile, setProfile] = useState({
    fullName: '', bio: '', gender: '', birthday: '', phone: '', avatar: '',
  });
  const [editVisible,    setEditVisible]    = useState(false);
  const [ordersVisible,  setOrdersVisible]  = useState(false);
  const [orders,         setOrders]         = useState<Order[]>([]);
  const [ordersLoading,  setOrdersLoading]  = useState(false);

  useEffect(() => { initDatabase(); }, []);

  useEffect(() => {
    if (user?.id) {
      fetchUserById(user.id).then(u => {
        if (u) setProfile({
          fullName: u.fullName || '', bio:      u.bio      || '',
          gender:   u.gender   || '', birthday: u.birthday || '',
          phone:    u.phone    || '', avatar:   u.avatar   || '',
        });
      });
    }
  }, [user?.id, editVisible]);

  const openOrders = async () => {
    if (!user?.id) return;
    setOrdersLoading(true);
    setOrdersVisible(true);
    const data = await fetchOrdersByUserId(user.id);
    setOrders(data);
    setOrdersLoading(false);
  };

  const handleLogin = async () => {
    if (!username.trim() || !password.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập đầy đủ thông tin'); return;
    }
    setLoading(true);
    const loggedUser = await loginUser(username.trim(), password.trim());
    setLoading(false);
    if (loggedUser) {
      login(loggedUser);
      setUsername(''); setPassword('');
    } else {
      Alert.alert('❌ Thất bại', 'Tên đăng nhập hoặc mật khẩu không đúng');
    }
  };

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: () => logout() },
    ]);
  };

  const maskPhone = (p: string) =>
    p.length >= 4 ? '*'.repeat(p.length - 2) + p.slice(-2) : (p || 'Chưa cập nhật');

  // ── Đã đăng nhập → Màn hình hồ sơ ──
  if (isLoggedIn && user) {
    return (
      <View style={s.root}>
        <View style={s.header}>
          <Text style={s.headerTitle}>Tài khoản</Text>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          {/* Avatar + tên */}
          <View style={s.topCard}>
            <TouchableOpacity onPress={() => setEditVisible(true)} activeOpacity={0.85}>
              {profile.avatar
                ? <Image source={{ uri: profile.avatar }} style={s.avatarMed} />
                : <View style={[s.avatarMed, s.avatarEmpty]}>
                    <Ionicons name="person" size={42} color="#94a3b8" />
                  </View>
              }
            </TouchableOpacity>
            <Text style={s.profileName}>{profile.fullName || user.username}</Text>
            {profile.bio ? <Text style={s.profileBio}>{profile.bio}</Text> : null}
            <TouchableOpacity style={s.editBtn} onPress={() => setEditVisible(true)}>
              <Ionicons name="create-outline" size={14} color="#475569" />
              <Text style={s.editBtnText}> Chỉnh sửa hồ sơ</Text>
            </TouchableOpacity>
          </View>

          {/* Thông tin cơ bản */}
          <View style={s.sectionCard}>
            <InfoRow label="Tên" value={profile.fullName || user.username} />
            <View style={s.divider} />
            <InfoRow label="Tiểu sử" value={profile.bio || 'Chưa cập nhật'} />
          </View>

          <View style={s.sectionCard}>
            <InfoRow label="Giới tính" value={profile.gender || 'Chưa cập nhật'} />
            <View style={s.divider} />
            <InfoRow
              label="Ngày sinh"
              value={profile.birthday
                ? profile.birthday.replace(/(\d{2})\/(\d{2})\/(\d{4})/, '**/*/$3')
                : 'Chưa cập nhật'}
            />
            <View style={s.divider} />
            <InfoRow
              label="Thông tin cá nhân"
              value={profile.fullName ? 'Đã cập nhật' : 'Thiết lập ngay'}
              red={!profile.fullName}
            />
          </View>

          <View style={s.sectionCard}>
            <InfoRow label="Số điện thoại" value={maskPhone(profile.phone)} />
          </View>

          {/* Lịch sử đơn hàng */}
          <View style={s.sectionCard}>
            <InfoRow
              label="📦 Lịch sử đơn hàng"
              value="Xem tất cả"
              onPress={openOrders}
            />
          </View>

          {/* Đăng xuất */}
          <TouchableOpacity style={s.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={18} color={RED} />
            <Text style={s.logoutText}> Đăng xuất</Text>
          </TouchableOpacity>

          <View style={{ height: 30 }} />
        </ScrollView>

        {/* Modal sửa hồ sơ */}
        <EditProfileModal
          visible={editVisible}
          onClose={() => setEditVisible(false)}
          userId={user.id}
          initialData={profile}
          onSaved={setProfile}
        />

        {/* Modal lịch sử đơn hàng */}
        <OrderHistoryModal
          visible={ordersVisible}
          onClose={() => setOrdersVisible(false)}
          orders={orders}
          loading={ordersLoading}
        />
      </View>
    );
  }

  // ── Chưa đăng nhập → Form đăng nhập ──
  return (
    <KeyboardAvoidingView style={s.loginRoot} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.loginScroll}>
        <View style={s.logoBox}>
          <View style={s.logoBadge}>
            <Ionicons name="diamond" size={28} color="#fff" />
          </View>
          <Text style={s.logoText}>Đăng nhập {dinhcrizBrand.name}</Text>
          <Text style={s.logoSub}>Chào mừng bạn quay trở lại với bộ sưu tập của riêng mình</Text>
        </View>

        <View style={s.form}>
          <Text style={s.label}>Tên đăng nhập</Text>
          <TextInput style={s.input} placeholder="Nhập tên đăng nhập" value={username}
            onChangeText={setUsername} autoCapitalize="none" />

          <Text style={s.label}>Mật khẩu</Text>
          <TextInput style={s.input} placeholder="Nhập mật khẩu" value={password}
            onChangeText={setPassword} secureTextEntry />

          <TouchableOpacity
            style={[s.loginBtn, loading && { opacity: 0.7 }]}
            onPress={handleLogin} disabled={loading}
          >
            <Text style={s.loginBtnText}>{loading ? 'Đang kiểm tra...' : 'ĐĂNG NHẬP'}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={s.regLink} onPress={() => router.replace('/(tabs)/register')}>
            <Text style={s.regLinkText}>
              Chưa có tài khoản? <Text style={s.regLinkBold}>Đăng ký ngay</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── STYLES ────────────────────────────────────────────────────
const s = StyleSheet.create({
  // Layout chung
  root:       { flex: 1, backgroundColor: theme.background },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: theme.surface, paddingTop: 44, paddingBottom: 14, paddingHorizontal: 16,
    shadowColor: '#2e1f75', shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08, shadowRadius: 14, elevation: 8,
  },
  headerTitle: { flex: 1, fontSize: 18, fontWeight: '800', color: theme.text, textAlign: 'center' },
  backIconBtn: {
    width: 40, height: 40, justifyContent: 'center', alignItems: 'center',
    borderRadius: 12, backgroundColor: theme.surfaceAlt,
  },

  // Hồ sơ
  topCard: {
    backgroundColor: theme.surface, alignItems: 'center', paddingVertical: 28,
    margin: 12, marginBottom: 10, borderRadius: 28, borderWidth: 1,
    borderColor: theme.border, ...dinhcrizTheme.shadow,
  },
  avatarMed:   { width: 88, height: 88, borderRadius: 44, marginBottom: 10 },
  avatarEmpty: { backgroundColor: theme.surfaceAlt, justifyContent: 'center', alignItems: 'center' },
  profileName: { fontSize: 20, fontWeight: '800', color: theme.text, marginBottom: 4 },
  profileBio:  { fontSize: 13, color: theme.textMuted, marginBottom: 10, textAlign: 'center', paddingHorizontal: 32 },
  editBtn: {
    flexDirection: 'row', alignItems: 'center', marginTop: 6,
    borderWidth: 1.5, borderColor: theme.border, borderRadius: 20,
    paddingHorizontal: 18, paddingVertical: 9, backgroundColor: theme.surfaceAlt,
  },
  editBtnText: { fontSize: 13, color: theme.primaryDark, fontWeight: '700' },
  sectionCard: {
    backgroundColor: theme.surface, marginHorizontal: 12, marginBottom: 10,
    borderRadius: 20, borderWidth: 1, borderColor: theme.border, overflow: 'hidden',
  },
  row:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14 },
  rowLabel: { fontSize: 15, color: theme.text, fontWeight: '600' },
  rowRight: { flexDirection: 'row', alignItems: 'center', flex: 1, justifyContent: 'flex-end', gap: 4 },
  rowValue: { fontSize: 14, color: theme.textMuted, maxWidth: 160, textAlign: 'right' },
  divider:  { height: 1, backgroundColor: theme.border, marginLeft: 16 },
  logoutBtn: {
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center',
    margin: 16, backgroundColor: theme.surface, borderRadius: 16, paddingVertical: 14,
    borderWidth: 1.5, borderColor: RED,
  },
  logoutText: { color: RED, fontSize: 15, fontWeight: 'bold' },

  // Edit modal
  editRoot: { flex: 1, backgroundColor: theme.background },
  editHeader: {
    backgroundColor: theme.surface, paddingTop: 44, paddingBottom: 12, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: theme.border,
  },
  editBack:    { color: RED, fontSize: 22, width: 40 },
  editTitle:   { fontSize: 17, fontWeight: '800', color: theme.text },
  editSaveBtn: { color: RED, fontSize: 15, fontWeight: 'bold', width: 40, textAlign: 'right' },
  avatarCenter: {
    backgroundColor: theme.surface, alignItems: 'center', paddingVertical: 24,
    margin: 12, marginBottom: 10, borderRadius: 24, borderWidth: 1, borderColor: theme.border,
  },
  avatarLarge:    { width: 100, height: 100, borderRadius: 50, marginBottom: 8 },
  editAvatarRow:  { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surfaceAlt, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  editAvatarText: { fontSize: 14, color: theme.primaryDark, fontWeight: '700' },
  fieldBlock: {
    backgroundColor: theme.surface, marginHorizontal: 12, marginBottom: 10,
    paddingHorizontal: 16, paddingVertical: 14, borderRadius: 20, borderWidth: 1, borderColor: theme.border,
  },
  fieldLabel: { fontSize: 13, color: theme.textMuted, marginBottom: 8, fontWeight: '600' },
  fieldInput: { fontSize: 15, color: theme.text, borderBottomWidth: 1, borderBottomColor: theme.border, paddingVertical: 6 },
  genderRow: { flexDirection: 'row', gap: 10, marginTop: 8 },
  genderBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 12, borderWidth: 1.5,
    borderColor: theme.border, alignItems: 'center', backgroundColor: theme.surfaceAlt,
  },
  genderBtnActive:  { borderColor: RED, backgroundColor: '#efeaff' },
  genderText:       { fontSize: 14, color: theme.textMuted },
  genderTextActive: { color: RED, fontWeight: 'bold' },

  // Lịch sử đơn hàng
  ordersEmpty: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12, paddingHorizontal: 32 },
  ordersEmptyText: { fontSize: 17, fontWeight: '700', color: theme.text, textAlign: 'center' },
  ordersEmptySub:  { fontSize: 13, color: theme.textMuted, textAlign: 'center', lineHeight: 20 },

  orderCard: {
    backgroundColor: theme.surface, borderRadius: 20, marginBottom: 12,
    padding: 16, borderWidth: 1, borderColor: theme.border, ...dinhcrizTheme.shadow,
  },
  orderCardHead: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginBottom: 4,
  },
  orderIdRow:  { flexDirection: 'row', alignItems: 'center', gap: 6 },
  orderIdText: { fontSize: 14, fontWeight: '800', color: theme.text },
  orderDate:   { fontSize: 12, color: theme.textMuted, marginBottom: 12 },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusText:  { fontSize: 11, fontWeight: '700' },

  orderProdRow:   { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 4 },
  orderProdImgBox: {
    width: 48, height: 48, borderRadius: 14,
    backgroundColor: theme.surfaceAlt, justifyContent: 'center', alignItems: 'center',
  },
  orderProdName:   { fontSize: 14, fontWeight: '700', color: theme.text, marginBottom: 4 },
  orderProdMeta:   { fontSize: 12, color: theme.textMuted },
  orderTotalPrice: { fontSize: 16, fontWeight: '900', color: RED },

  orderDivider: { height: 1, backgroundColor: theme.border, marginVertical: 10 },
  orderInfoRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginBottom: 4 },
  orderInfoText: { fontSize: 13, color: theme.textMuted, flex: 1, lineHeight: 18 },

  // Login form
  loginRoot:   { flex: 1, backgroundColor: theme.background },
  loginScroll: { padding: 24, justifyContent: 'center', minHeight: '100%' as any },
  logoBox:     { alignItems: 'center', marginBottom: 24 },
  logoBadge: {
    width: 72, height: 72, borderRadius: 24, backgroundColor: RED,
    justifyContent: 'center', alignItems: 'center', marginBottom: 10,
    ...dinhcrizTheme.shadow,
  },
  logoText: { fontSize: 24, fontWeight: '800', color: theme.text, marginTop: 8, letterSpacing: 0.2, textAlign: 'center' },
  logoSub:  { fontSize: 13, color: theme.textMuted, marginTop: 6, textAlign: 'center', lineHeight: 20, paddingHorizontal: 12 },
  form: {
    backgroundColor: theme.surface, borderRadius: 28, padding: 24,
    borderWidth: 1, borderColor: theme.border, ...dinhcrizTheme.shadow,
  },
  label:  { fontSize: 12, fontWeight: '700', color: theme.textMuted, marginBottom: 6, marginTop: 14 },
  input: {
    borderWidth: 1.5, borderColor: theme.border, borderRadius: 16,
    paddingHorizontal: 14, paddingVertical: 12, fontSize: 15,
    color: theme.text, backgroundColor: theme.surfaceAlt,
  },
  loginBtn: {
    backgroundColor: RED, borderRadius: 16, paddingVertical: 14,
    alignItems: 'center', marginTop: 24, ...dinhcrizTheme.shadow,
  },
  loginBtnText: { color: '#fff', fontSize: 15, fontWeight: '800' },
  regLink:      { alignItems: 'center', marginTop: 16, paddingVertical: 4 },
  regLinkText:  { fontSize: 13, color: theme.textMuted },
  regLinkBold:  { color: RED, fontWeight: '800' },
});
