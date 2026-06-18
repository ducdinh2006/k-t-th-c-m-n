// ================================================================
// FILE: database.ts
// Dùng expo-sqlite ASYNC API — tương thích hoàn toàn với Expo Go
// (Sync API yêu cầu New Architecture / JSI, không dùng được trên Expo Go)
// ================================================================

import * as SQLite from 'expo-sqlite';

// ================================================================
// getDb() — Mở kết nối database (async)
// ================================================================
let _db: SQLite.SQLiteDatabase | null = null;

const getDb = async (): Promise<SQLite.SQLiteDatabase> => {
  if (!_db) {
    _db = await SQLite.openDatabaseAsync('myDatabase.db');
  }
  return _db;
};

// ================================================================
// ĐỊNH NGHĨA KIỂU DỮ LIỆU
// ================================================================
export type Category = {
  id: number;
  name: string;
};

export type Product = {
  id: number;
  name: string;
  price: number;
  img: string;
  categoryId: number;
  description: string;
};

// ================================================================
// IMAGE_MAP — Ánh xạ tên file → require() ảnh local
// ================================================================
const IMAGE_MAP: { [key: string]: any } = {
  'ao_thun_tay_lo.jpeg':        require('../assets/ao_thun_tay_lo_form_rong_tsun_28c6772fbfb54500982f5fd7d62c0799.jpeg'),
  'ao_len_chan_vay.jpg':         require('../assets/Ao-Len-Va-Chan-Vay.jpg'),
  'ao_thun_nu_kem.webp':         require('../assets/ao-thun-nu-tay-ngan-mau-kem-in-hinh-asm18-18.webp'),
  'ao_tre_vai.webp':             require('../assets/ao-tre-vai.webp'),
  'ao_thun_nu_form_rong.jpg':    require('../assets/Aothunnuformrong.jpg'),
  'ao_tre_vai_nu_xinh.jpg':      require('../assets/aotrevainuxinh.jpg'),
  'bo_set_vay.webp':             require('../assets/bosetvay.webp'),
  'bo_vay.jpg':                  require('../assets/Bovay.jpg'),
  'ao_thun_form_rong_nu.jpg':    require('../assets/cac-kieu-ao-thun-form-rong-nu-2-1.jpg'),
  'chan_vay_nu.webp':            require('../assets/chan-vay-nu.webp'),
  'do_hot_mua_he.webp':          require('../assets/Đo-hot-mua-he.webp'),
  'phoi_do_ao_thun_rong.jpg':    require('../assets/phoi-do-voi-ao-thun-form-rong-nu-24.jpg'),
  'phoi_do_rong.jpg':            require('../assets/phoi-do-voi-ao-thun-rong.jpg'),
  'phoi_do_dep.jpg':             require('../assets/phoidodep.jpg'),
  'thoi_trang_nu_2023.jpg':      require('../assets/thoi-trang-nu-2023-38.jpg'),
  'thoi_trang_nu.jpg':           require('../assets/thoi-trang-nu.jpg'),
  'thoi_trang_hot_2026.jpg':     require('../assets/thoitranghot2026c.jpg'),
  'vay_hong.webp':               require('../assets/vayhong.webp'),
  'vay_tre_vai.jpg':             require('../assets/Vaytrevai.jpg'),
};

export const getImage = (filename: string) => {
  return IMAGE_MAP[filename] || null;
};

const initialCategories: Category[] = [
  { id: 1, name: 'Áo' },
  { id: 2, name: 'Quần' },
  { id: 3, name: 'Bộ Set' },
  { id: 4, name: 'Phối đồ' },
  { id: 5, name: 'Xu hướng' },
  { id: 6, name: 'Kính' },
  { id: 7, name: 'Bộ Thể Thao' },
];

const initialProducts: Product[] = [
  { id: 1,  name: 'Áo Thun Tay Lỡ Form Rộng Nam',   price: 150000, img: 'ao_thun_tay_lo.jpeg',       categoryId: 1, description: 'Áo thun tay lỡ form rộng nam, chất liệu cotton thoáng mát, phù hợp mọi dịp.' },
  { id: 2,  name: 'Áo Khoác Nam + Quần Dài',         price: 320000, img: 'ao_len_chan_vay.jpg',        categoryId: 3, description: 'Bộ set áo khoác kết hợp quần dài lịch lãm, phù hợp dạo phố và đi làm.' },
  { id: 3,  name: 'Áo Thun Nam Màu Trắng Kem',       price: 130000, img: 'ao_thun_nu_kem.webp',        categoryId: 1, description: 'Áo thun nam màu trắng kem nhẹ nhàng, dễ phối đồ, chất liệu mềm mịn.' },
  { id: 4,  name: 'Áo Polo Nam Cổ Bẻ',               price: 140000, img: 'ao_tre_vai.webp',            categoryId: 1, description: 'Áo polo nam cổ bẻ lịch sự và thời trang, phù hợp mùa hè.' },
  { id: 5,  name: 'Áo Thun Form Rộng Nam',           price: 120000, img: 'ao_thun_nu_form_rong.jpg',   categoryId: 1, description: 'Áo thun form rộng thoải mái, phong cách streetwear trẻ trung.' },
  { id: 6,  name: 'Áo Thun Nam Phong Cách',          price: 155000, img: 'ao_tre_vai_nu_xinh.jpg',     categoryId: 1, description: 'Áo thun nam phong cách, thiết kế tinh tế nổi bật.' },
  { id: 7,  name: 'Bộ Set Áo Quần Nam',              price: 350000, img: 'bo_set_vay.webp',            categoryId: 3, description: 'Bộ set áo quần nam đồng bộ, sang trọng và dễ mặc.' },
  { id: 8,  name: 'Bộ Đồ Nam Dạo Phố',              price: 280000, img: 'bo_vay.jpg',                 categoryId: 3, description: 'Bộ đồ nam dạo phố năng động, thoải mái và thời trang.' },
  { id: 9,  name: 'Áo Thun Form Rộng In Hình Nam',   price: 135000, img: 'ao_thun_form_rong_nu.jpg',   categoryId: 1, description: 'Áo thun form rộng kiểu cách, in hình độc đáo dành cho nam.' },
  { id: 10, name: 'Quần Short Nam Năng Động',         price: 180000, img: 'chan_vay_nu.webp',            categoryId: 2, description: 'Quần short nam năng động, dễ phối với nhiều loại áo.' },
  { id: 11, name: 'Đồ Nam Hot Mùa Hè',              price: 250000, img: 'do_hot_mua_he.webp',         categoryId: 5, description: 'Trang phục nam hot nhất mùa hè, màu sắc tươi sáng nổi bật.' },
  { id: 12, name: 'Set Phối Đồ Nam Áo Thun Rộng',   price: 290000, img: 'phoi_do_ao_thun_rong.jpg',   categoryId: 4, description: 'Gợi ý phối đồ nam với áo thun rộng cực trendy.' },
  { id: 13, name: 'Phối Đồ Nam Áo Thun Rộng',       price: 270000, img: 'phoi_do_rong.jpg',           categoryId: 4, description: 'Cách phối đồ nam sáng tạo với áo thun form rộng.' },
  { id: 14, name: 'Phối Đồ Nam Đẹp Trendy',         price: 310000, img: 'phoi_do_dep.jpg',            categoryId: 4, description: 'Phong cách phối đồ nam trendy 2025, sang chảnh mà đơn giản.' },
  { id: 15, name: 'Thời Trang Nam 2023',             price: 220000, img: 'thoi_trang_nu_2023.jpg',     categoryId: 5, description: 'Xu hướng thời trang nam nổi bật năm 2023.' },
  { id: 16, name: 'Thời Trang Nam Cơ Bản',          price: 195000, img: 'thoi_trang_nu.jpg',          categoryId: 5, description: 'Trang phục nam cơ bản không bao giờ lỗi mốt.' },
  { id: 17, name: 'Hot Trend Nam 2026',              price: 340000, img: 'thoi_trang_hot_2026.jpg',    categoryId: 5, description: 'Xu hướng thời trang nam nóng nhất năm 2026.' },
  { id: 18, name: 'Quần Jogger Nam Thể Thao',        price: 260000, img: 'vay_hong.webp',              categoryId: 2, description: 'Quần jogger nam thể thao năng động, lý tưởng cho mọi hoạt động.' },
  { id: 19, name: 'Quần Âu Nam Lịch Lãm',           price: 230000, img: 'vay_tre_vai.jpg',            categoryId: 2, description: 'Quần âu nam lịch lãm, thích hợp đi làm và sự kiện.' },
];

// ================================================================
// initDatabase() — async, tạo tất cả bảng và dữ liệu mẫu
// ================================================================
export const initDatabase = async (onSuccess?: () => void): Promise<void> => {
  try {
    const db = await getDb();

    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS categories (id INTEGER PRIMARY KEY, name TEXT);
      CREATE TABLE IF NOT EXISTS products (
        id          INTEGER PRIMARY KEY AUTOINCREMENT,
        name        TEXT,
        price       REAL,
        img         TEXT,
        categoryId  INTEGER,
        description TEXT DEFAULT ''
      );
      CREATE TABLE IF NOT EXISTS users (
        id       INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE,
        password TEXT,
        role     TEXT,
        fullName TEXT DEFAULT '',
        phone    TEXT DEFAULT '',
        address  TEXT DEFAULT '',
        bio      TEXT DEFAULT '',
        gender   TEXT DEFAULT '',
        birthday TEXT DEFAULT '',
        avatar   TEXT DEFAULT ''
      );
      CREATE TABLE IF NOT EXISTS orders (
        id            INTEGER PRIMARY KEY AUTOINCREMENT,
        userId        INTEGER,
        productId     INTEGER,
        productName   TEXT,
        productPrice  REAL,
        productImg    TEXT,
        quantity      INTEGER,
        recipientName TEXT,
        phone         TEXT,
        address       TEXT,
        orderDate     TEXT,
        status        TEXT DEFAULT 'Chờ xác nhận'
      );
      CREATE TABLE IF NOT EXISTS cart (
        id        INTEGER PRIMARY KEY AUTOINCREMENT,
        userId    INTEGER,
        productId INTEGER,
        quantity  INTEGER
      );
    `);

    // Migrations — bỏ qua nếu cột đã tồn tại
    const migrations = [
      "ALTER TABLE products ADD COLUMN description TEXT DEFAULT ''",
      "ALTER TABLE users ADD COLUMN fullName TEXT DEFAULT ''",
      "ALTER TABLE users ADD COLUMN phone TEXT DEFAULT ''",
      "ALTER TABLE users ADD COLUMN address TEXT DEFAULT ''",
      "ALTER TABLE users ADD COLUMN bio TEXT DEFAULT ''",
      "ALTER TABLE users ADD COLUMN gender TEXT DEFAULT ''",
      "ALTER TABLE users ADD COLUMN birthday TEXT DEFAULT ''",
      "ALTER TABLE users ADD COLUMN avatar TEXT DEFAULT ''",
    ];
    for (const sql of migrations) {
      try { await db.runAsync(sql); } catch (_) {}
    }

    // Chèn categories
    for (const cat of initialCategories) {
      await db.runAsync('INSERT OR IGNORE INTO categories (id, name) VALUES (?, ?)', [cat.id, cat.name]);
      // Cập nhật tên nếu đã tồn tại (để đổi từ nữ → nam)
      await db.runAsync('UPDATE categories SET name = ? WHERE id = ?', [cat.name, cat.id]);
    }

    // Chèn products
    for (const p of initialProducts) {
      await db.runAsync(
        'INSERT OR IGNORE INTO products (id, name, price, img, categoryId, description) VALUES (?, ?, ?, ?, ?, ?)',
        [p.id, p.name, p.price, p.img, p.categoryId, p.description]
      );
      // Cập nhật tên và mô tả nếu đã tồn tại (để đổi từ nữ → nam)
      await db.runAsync(
        'UPDATE products SET name = ?, description = ?, categoryId = ? WHERE id = ?',
        [p.name, p.description, p.categoryId, p.id]
      );
    }

    // Tài khoản admin mặc định
    await db.runAsync(
      'INSERT OR IGNORE INTO users (username, password, role, fullName) VALUES (?, ?, ?, ?)',
      ['admin', 'admin123', 'admin', 'Quản trị viên']
    );

    console.log('✅ Database initialized');
    if (onSuccess) onSuccess();
  } catch (error) {
    console.error('❌ initDatabase error:', error);
  }
};

// ================================================================
// CATEGORIES
// ================================================================
export const fetchCategories = async (): Promise<Category[]> => {
  try {
    const db = await getDb();
    return await db.getAllAsync<Category>('SELECT * FROM categories ORDER BY id ASC');
  } catch (error) {
    console.error('❌ fetchCategories error:', error);
    return [];
  }
};

export const addCategory = async (name: string): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync('INSERT INTO categories (name) VALUES (?)', [name]);
  } catch (error) {
    console.error('❌ addCategory error:', error);
  }
};

export const updateCategory = async (id: number, name: string): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
  } catch (error) {
    console.error('❌ updateCategory error:', error);
  }
};

export const deleteCategory = async (id: number): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync('DELETE FROM categories WHERE id = ?', [id]);
  } catch (error) {
    console.error('❌ deleteCategory error:', error);
  }
};

// ================================================================
// PRODUCTS
// ================================================================
export const fetchProducts = async (): Promise<Product[]> => {
  try {
    const db = await getDb();
    return await db.getAllAsync<Product>('SELECT * FROM products ORDER BY id DESC');
  } catch (error) {
    console.error('❌ fetchProducts error:', error);
    return [];
  }
};

export const addProduct = async (product: Omit<Product, 'id'>): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync(
      'INSERT INTO products (name, price, img, categoryId, description) VALUES (?, ?, ?, ?, ?)',
      [product.name, product.price, product.img, product.categoryId, product.description || '']
    );
  } catch (error) {
    console.error('❌ addProduct error:', error);
  }
};

export const updateProduct = async (product: Product): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync(
      'UPDATE products SET name = ?, price = ?, categoryId = ?, img = ?, description = ? WHERE id = ?',
      [product.name, product.price, product.categoryId, product.img, product.description || '', product.id]
    );
  } catch (error) {
    console.error('❌ updateProduct error:', error);
  }
};

export const deleteProduct = async (id: number): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync('DELETE FROM products WHERE id = ?', [id]);
  } catch (error) {
    console.error('❌ deleteProduct error:', error);
  }
};

export const searchProductsByNameOrCategory = async (keyword: string): Promise<Product[]> => {
  try {
    const db = await getDb();
    return await db.getAllAsync<Product>(
      `SELECT products.* FROM products
       JOIN categories ON products.categoryId = categories.id
       WHERE products.name LIKE ? OR categories.name LIKE ?
       ORDER BY products.id DESC`,
      [`%${keyword}%`, `%${keyword}%`]
    );
  } catch (error) {
    console.error('❌ searchProducts error:', error);
    return [];
  }
};

// ================================================================
// USERS
// ================================================================
export type User = {
  id: number;
  username: string;
  password: string;
  role: string;
  fullName?: string;
  phone?: string;
  address?: string;
  bio?: string;
  gender?: string;
  birthday?: string;
  avatar?: string;
};

export const registerUser = async (
  username: string,
  password: string,
  phone: string = ''
): Promise<{ success: boolean; message?: string }> => {
  try {
    const db = await getDb();
    const existing = await db.getFirstAsync<User>(
      'SELECT id FROM users WHERE username = ?', [username]
    );
    if (existing) {
      return { success: false, message: 'Tên đăng nhập đã tồn tại' };
    }
    await db.runAsync(
      'INSERT INTO users (username, password, role, fullName, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
      [username, password, 'user', '', phone, '']
    );
    console.log('✅ User registered:', username);
    return { success: true };
  } catch (error) {
    console.error('❌ registerUser error:', error);
    return { success: false, message: 'Lỗi hệ thống' };
  }
};

export const loginUser = async (username: string, password: string): Promise<User | null> => {
  try {
    const db = await getDb();
    const user = await db.getFirstAsync<User>(
      'SELECT * FROM users WHERE username = ? AND password = ?',
      [username, password]
    );
    return user ?? null;
  } catch (error) {
    console.error('❌ loginUser error:', error);
    return null;
  }
};

export const fetchUsers = async (): Promise<User[]> => {
  try {
    const db = await getDb();
    return await db.getAllAsync<User>('SELECT * FROM users');
  } catch (error) {
    console.error('❌ fetchUsers error:', error);
    return [];
  }
};

export const fetchUserById = async (id: number): Promise<User | null> => {
  try {
    const db = await getDb();
    const user = await db.getFirstAsync<User>('SELECT * FROM users WHERE id = ?', [id]);
    return user ?? null;
  } catch (error) {
    console.error('❌ fetchUserById error:', error);
    return null;
  }
};

export const updateUserRole = async (id: number, role: string): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync('UPDATE users SET role = ? WHERE id = ?', [role, id]);
  } catch (error) {
    console.error('❌ updateUserRole error:', error);
  }
};

export const updateUserInfo = async (id: number, fullName: string, phone: string, address: string): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync(
      'UPDATE users SET fullName = ?, phone = ?, address = ? WHERE id = ?',
      [fullName, phone, address, id]
    );
  } catch (error) {
    console.error('❌ updateUserInfo error:', error);
  }
};

export const deleteUser = async (id: number): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync('DELETE FROM users WHERE id = ?', [id]);
  } catch (error) {
    console.error('❌ deleteUser error:', error);
  }
};

export const updateFullProfile = async (
  id: number,
  data: {
    fullName?: string;
    bio?: string;
    gender?: string;
    birthday?: string;
    phone?: string;
    avatar?: string;
  }
): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync(
      `UPDATE users SET
        fullName = COALESCE(?, fullName),
        bio      = COALESCE(?, bio),
        gender   = COALESCE(?, gender),
        birthday = COALESCE(?, birthday),
        phone    = COALESCE(?, phone),
        avatar   = COALESCE(?, avatar)
       WHERE id = ?`,
      [
        data.fullName ?? null,
        data.bio      ?? null,
        data.gender   ?? null,
        data.birthday ?? null,
        data.phone    ?? null,
        data.avatar   ?? null,
        id,
      ]
    );
    console.log('✅ Full profile updated for user:', id);
  } catch (error) {
    console.error('❌ updateFullProfile error:', error);
  }
};

// ================================================================
// ORDERS
// ================================================================
export type Order = {
  id: number;
  userId: number;
  productId: number;
  productName: string;
  productPrice: number;
  productImg: string;
  quantity: number;
  recipientName: string;
  phone: string;
  address: string;
  orderDate: string;
  status: string;
};

export const addOrder = async (order: Omit<Order, 'id'>): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync(
      `INSERT INTO orders (userId, productId, productName, productPrice, productImg, quantity, recipientName, phone, address, orderDate, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        order.userId, order.productId, order.productName, order.productPrice, order.productImg,
        order.quantity, order.recipientName, order.phone, order.address, order.orderDate,
        order.status || 'Chờ xác nhận',
      ]
    );
  } catch (error) {
    console.error('❌ addOrder error:', error);
  }
};

export const fetchAllOrders = async (): Promise<Order[]> => {
  try {
    const db = await getDb();
    return await db.getAllAsync<Order>('SELECT * FROM orders ORDER BY id DESC');
  } catch (error) {
    console.error('❌ fetchAllOrders error:', error);
    return [];
  }
};

export const fetchOrdersByUserId = async (userId: number): Promise<Order[]> => {
  try {
    const db = await getDb();
    return await db.getAllAsync<Order>(
      'SELECT * FROM orders WHERE userId = ? ORDER BY id DESC', [userId]
    );
  } catch (error) {
    console.error('❌ fetchOrdersByUserId error:', error);
    return [];
  }
};

export const updateOrderStatus = async (orderId: number, status: string): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
  } catch (error) {
    console.error('❌ updateOrderStatus error:', error);
  }
};

// ================================================================
// CART
// ================================================================
export type CartItem = {
  id: number;
  userId: number;
  productId: number;
  quantity: number;
  productName?: string;
  productPrice?: number;
  productImg?: string;
};

export const fetchCartByUserId = async (userId: number): Promise<CartItem[]> => {
  try {
    const db = await getDb();
    return await db.getAllAsync<CartItem>(
      `SELECT cart.*, products.name as productName, products.price as productPrice, products.img as productImg
       FROM cart
       JOIN products ON cart.productId = products.id
       WHERE cart.userId = ?`,
      [userId]
    );
  } catch (error) {
    console.error('❌ fetchCartByUserId error:', error);
    return [];
  }
};

export const addToCart = async (userId: number, productId: number, quantity: number): Promise<void> => {
  try {
    const db = await getDb();
    const existing = await db.getFirstAsync<{ id: number; quantity: number }>(
      'SELECT id, quantity FROM cart WHERE userId = ? AND productId = ?',
      [userId, productId]
    );
    if (existing) {
      await db.runAsync(
        'UPDATE cart SET quantity = ? WHERE id = ?',
        [existing.quantity + quantity, existing.id]
      );
    } else {
      await db.runAsync(
        'INSERT INTO cart (userId, productId, quantity) VALUES (?, ?, ?)',
        [userId, productId, quantity]
      );
    }
  } catch (error) {
    console.error('❌ addToCart error:', error);
  }
};

export const updateCartQuantity = async (userId: number, productId: number, quantity: number): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync(
      'UPDATE cart SET quantity = ? WHERE userId = ? AND productId = ?',
      [quantity, userId, productId]
    );
  } catch (error) {
    console.error('❌ updateCartQuantity error:', error);
  }
};

export const removeFromCart = async (userId: number, productId: number): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync('DELETE FROM cart WHERE userId = ? AND productId = ?', [userId, productId]);
  } catch (error) {
    console.error('❌ removeFromCart error:', error);
  }
};

export const clearCart = async (userId: number): Promise<void> => {
  try {
    const db = await getDb();
    await db.runAsync('DELETE FROM cart WHERE userId = ?', [userId]);
  } catch (error) {
    console.error('❌ clearCart error:', error);
  }
};

// Giữ lại các hàm cũ không còn dùng để không break import cũ
export const initUserTable = async (): Promise<void> => {};
export const initOrderAndCartTables = async (): Promise<void> => {};
