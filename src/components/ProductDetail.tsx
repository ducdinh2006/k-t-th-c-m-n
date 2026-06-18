// ================================================================
// FILE: ProductDetail.tsx — Chi tiết sản phẩm kiểu Lazada
//
// Bottom bar:
//   - "Thêm giỏ hàng": không cần đăng nhập, gọi onAddCart
//   - "Mua ngay": cần đăng nhập + nhập thông tin, gọi onBuyNow
//   - Nút Sửa/Xóa: chỉ hiện với isAdmin = true
// ================================================================

import React from 'react';
import {
    Dimensions, Image, ScrollView, StyleSheet,
    Text, TouchableOpacity, View,
} from 'react-native';
import { Product, getImage } from './database';
import { dinhcrizBrand, dinhcrizTheme } from '../theme/dinhcriz';

const { width } = Dimensions.get('window');
const theme = dinhcrizTheme.colors;

type Props = {
  product: Product;
  categoryName: string;
  onBack: () => void;
  onEdit: (p: Product) => void;
  onDelete: (p: Product) => void;
  onAddCart: (p: Product) => void;   // Thêm giỏ hàng — không cần đăng nhập
  onBuyNow: (p: Product) => void;    // Mua ngay — cần đăng nhập + form
  isAdmin?: boolean;
};

export default function ProductDetail({
  product, categoryName, onBack, onEdit, onDelete,
  onAddCart, onBuyNow, isAdmin = false,
}: Props) {
  const fmt = (p: number) => p.toLocaleString('vi-VN') + 'đ';
  const discount = Math.round(((product.price * 1.3 - product.price) / (product.price * 1.3)) * 100);

  const src = (() => {
    if (!product.img) return null;
    if (product.img.startsWith('file://') || product.img.startsWith('content://') || product.img.startsWith('http'))
      return { uri: product.img };
    return getImage(product.img) || null;
  })();

  return (
    <View style={styles.root}>

      {/* ── Top bar ── */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle} numberOfLines={1}>{product.name}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Image ── */}
        <View style={styles.imgBox}>
          {src
            ? <Image source={src} style={styles.img} resizeMode="cover" />
            : <View style={styles.imgPlaceholder}><Text style={{ fontSize: 80 }}>🛍</Text></View>
          }
          <View style={styles.discountBadge}>
            <Text style={styles.discountText}>-{discount}%</Text>
          </View>
        </View>

        {/* ── Info ── */}
        <View style={styles.infoBox}>
          <View style={styles.catTag}>
            <Text style={styles.catTagText}>{categoryName}</Text>
          </View>
          <Text style={styles.name}>{product.name}</Text>

          <View style={styles.priceRow}>
            <Text style={styles.price}>{fmt(product.price)}</Text>
            <Text style={styles.oldPrice}>{fmt(Math.round(product.price * 1.3))}</Text>
            <View style={styles.discountChip}>
              <Text style={styles.discountChipText}>-{discount}%</Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.ratingText}>Danh gia 4.8/5 tu khach hang</Text>
            <Text style={styles.soldText}>{dinhcrizBrand.name} pick</Text>
          </View>

          <View style={styles.freeShip}>
            <Text style={styles.freeShipText}>Van chuyen nhanh, kiem hang roi thanh toan</Text>
          </View>
        </View>

        {/* ── Description ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Mo ta san pham</Text>
          <Text style={styles.desc}>
            {product.description && product.description.trim()
              ? product.description
              : `San pham ${product.name} thuoc danh muc ${categoryName}. Thiet ke duoc chon cho bo suu tap ${dinhcrizBrand.name}.`}
          </Text>
        </View>

        {/* ── Specs ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Thong tin san pham</Text>
          {[
            { key: 'Danh muc', val: categoryName },
            { key: 'Ma san pham', val: `#${product.id}` },
            { key: 'Tinh trang', val: 'Con hang', green: true },
          ].map(r => (
            <View key={r.key} style={styles.specRow}>
              <Text style={styles.specKey}>{r.key}</Text>
              <Text style={[styles.specVal, r.green && { color: '#16a34a' }]}>{r.val}</Text>
            </View>
          ))}
        </View>

        <View style={{ height: 110 }} />
      </ScrollView>

      {/* ── Bottom bar ── */}
      <View style={styles.bottomBar}>
        {/* Chỉ Admin thấy nút Sửa / Xóa */}
        {isAdmin && (
          <TouchableOpacity style={styles.adminBtn} onPress={() => onEdit(product)}>
            <Text style={styles.adminBtnText}>Sua</Text>
          </TouchableOpacity>
        )}
        {isAdmin && (
          <TouchableOpacity style={styles.adminBtnDel} onPress={() => onDelete(product)}>
            <Text style={styles.adminBtnDelText}>Xoa</Text>
          </TouchableOpacity>
        )}

        {/* Thêm giỏ hàng — không cần đăng nhập */}
        <TouchableOpacity style={styles.cartBtn} onPress={() => onAddCart(product)}>
          <Text style={styles.cartBtnText}>Them vao gio</Text>
        </TouchableOpacity>

        {/* Mua ngay — cần đăng nhập + nhập thông tin giao hàng */}
        <TouchableOpacity style={styles.buyNowBtn} onPress={() => onBuyNow(product)}>
          <Text style={styles.buyNowText}>Mua ngay</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.background },
  topBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: theme.surface, paddingTop: 44, paddingBottom: 14, paddingHorizontal: 16,
    borderBottomWidth: 0,
    shadowColor: '#2e1f75',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 8,
  },
  backBtn: { width: 40, height: 40, justifyContent: 'center', alignItems: 'center', borderRadius: 12, backgroundColor: theme.surfaceAlt },
  backText: { color: theme.text, fontSize: 22, fontWeight: 'bold' },
  topTitle: { flex: 1, color: theme.text, fontSize: 16, fontWeight: '800', textAlign: 'center', marginHorizontal: 8 },
  imgBox: { position: 'relative', backgroundColor: theme.surface, margin: 16, marginBottom: 10, borderRadius: 26, overflow: 'hidden', ...dinhcrizTheme.shadow },
  img: { width: '100%', height: width * 1.1 },
  imgPlaceholder: { width: '100%', height: width * 1.1, backgroundColor: theme.surfaceAlt, justifyContent: 'center', alignItems: 'center' },
  discountBadge: { position: 'absolute', top: 14, left: 14, backgroundColor: theme.dark, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 999 },
  discountText: { color: '#fff', fontSize: 12, fontWeight: 'bold' },
  infoBox: { backgroundColor: theme.surface, paddingHorizontal: 20, paddingBottom: 18, marginHorizontal: 16, borderRadius: 24, ...dinhcrizTheme.shadow },
  catTag: { alignSelf: 'flex-start', backgroundColor: theme.surfaceAlt, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6, marginBottom: 12, marginTop: 4 },
  catTagText: { color: theme.primaryDark, fontSize: 12, fontWeight: '700' },
  name: { fontSize: 22, color: theme.text, lineHeight: 30, marginBottom: 14, fontWeight: '800' },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  price: { fontSize: 28, fontWeight: '900', color: theme.primaryDark },
  oldPrice: { fontSize: 15, color: theme.textMuted, textDecorationLine: 'line-through' },
  discountChip: { backgroundColor: theme.accentSoft, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  discountChipText: { color: theme.accent, fontWeight: '800', fontSize: 12 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  starsRow: { flexDirection: 'row', alignItems: 'center' },
  ratingText: { fontSize: 12, color: theme.textMuted, fontWeight: '600' },
  soldText: { fontSize: 12, color: theme.primary, fontWeight: '700' },
  freeShip: { backgroundColor: theme.surfaceAlt, padding: 14, marginTop: 6, borderRadius: 16 },
  freeShipText: { color: theme.text, fontSize: 13, fontWeight: '600', lineHeight: 20 },
  section: { backgroundColor: theme.surface, padding: 18, marginHorizontal: 16, marginTop: 14, borderRadius: 22, ...dinhcrizTheme.shadow },
  sectionTitle: { fontSize: 14, fontWeight: '800', color: theme.text, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 0.6 },
  desc: { fontSize: 14, color: theme.textMuted, lineHeight: 22 },
  specRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: theme.border },
  specKey: { fontSize: 13, color: theme.textMuted },
  specVal: { fontSize: 13, fontWeight: '700', color: theme.text },
  bottomBar: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: theme.surface, padding: 14,
    borderTopWidth: 1, borderTopColor: theme.border,
  },
  adminBtn: { backgroundColor: theme.surfaceAlt, borderRadius: 14, paddingVertical: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: theme.border },
  adminBtnText: { fontSize: 13, fontWeight: '700', color: theme.text },
  adminBtnDel: { backgroundColor: '#FFF0F3', borderRadius: 14, paddingVertical: 12, paddingHorizontal: 12, borderWidth: 1, borderColor: '#F8C6D2' },
  adminBtnDelText: { fontSize: 13, fontWeight: '700', color: theme.danger },
  cartBtn: { flex: 1, backgroundColor: theme.surfaceAlt, borderWidth: 1, borderColor: theme.border, borderRadius: 16, paddingVertical: 14, alignItems: 'center' },
  cartBtnText: { color: theme.text, fontWeight: '800', fontSize: 13, textTransform: 'uppercase' },
  buyNowBtn: { flex: 1, backgroundColor: theme.primary, borderRadius: 16, paddingVertical: 15, alignItems: 'center' },
  buyNowText: { color: '#fff', fontWeight: '800', fontSize: 13, textTransform: 'uppercase' },
});
