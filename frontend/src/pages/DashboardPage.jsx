import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { bookingService, fieldService, paymentService, userService } from '../services/api';

/* ─── Status helpers ─── */
function StatusBadge({ status }) {
  const map = {
    pending: ['badge-pending', 'Chờ xác nhận'],
    confirmed: ['badge-confirmed', 'Đã xác nhận'],
    completed: ['badge-completed', 'Hoàn thành'],
    cancelled: ['badge-cancelled', 'Đã hủy'],
  };
  const [cls, label] = map[status] || ['badge-secondary', status];
  return <span className={`badge ${cls}`}>{label}</span>;
}

function PaymentBadge({ status }) {
  const map = {
    pending: ['badge-pending', 'Chưa TT'],
    completed: ['badge-success', 'Đã TT'],
    refunded: ['badge-refunded', 'Hoàn tiền'],
    failed: ['badge-danger', 'Thất bại'],
  };
  const [cls, label] = map[status] || ['badge-secondary', status];
  return <span className={`badge ${cls}`}>{label}</span>;
}

/* ─── Booking Card ─── */
function BookingCard({ booking, user, onCancel, onAccept, onReject, onPay }) {
  const startDate = new Date(booking.startTime);
  const endDate = new Date(booking.endTime);
  const isPast = endDate < new Date();

  return (
    <div className="booking-item">
      <div className="booking-item-icon">{isPast ? '✔️' : '⏳'}</div>
      <div className="booking-item-content">
        <div className="booking-item-title">{booking.field?.name || 'Sân bóng'}</div>
        <div className="booking-item-meta">
          <span>📅 {startDate.toLocaleDateString('vi-VN')}</span>
          <span>🕐 {startDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })} – {endDate.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}</span>
          <span>💰 {(booking.totalPrice || 0).toLocaleString('vi-VN')} VNĐ</span>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 4 }}>
          <StatusBadge status={booking.status} />
          <PaymentBadge status={booking.paymentStatus} />
        </div>
        <div className="booking-item-actions">
          <Link to={`/bookings/${booking._id}`} className="btn btn-secondary btn-sm">
            Chi tiết
          </Link>
          {user?.role === 'user' && booking.status === 'pending' && booking.paymentStatus === 'pending' && (
            <Link to={`/checkout/${booking._id}`} className="btn btn-primary btn-sm">
              💳 Thanh toán
            </Link>
          )}
          {user?.role === 'user' && booking.status === 'pending' && (
            <button className="btn btn-danger btn-sm" onClick={() => onCancel(booking._id)}>
              Hủy
            </button>
          )}
          {user?.role === 'field_owner' && booking.status === 'pending' && (
            <>
              <button className="btn btn-success btn-sm" onClick={() => onAccept(booking._id)}>✅ Xác nhận</button>
              <button className="btn btn-danger btn-sm" onClick={() => onReject(booking._id)}>❌ Từ chối</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

/* ─── Main Dashboard ─── */
function DashboardPage() {
  const { user, updateProfileState } = useAuth();
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', address: '', avatar: '' });
  const [profileSaving, setProfileSaving] = useState(false);

  const [bookings, setBookings] = useState([]);
  const [fields, setFields] = useState([]);
  const [users, setUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [paymentStats, setPaymentStats] = useState(null);

  const [newField, setNewField] = useState({ name: '', description: '', address: '', city: '', capacity: 10, pricePerHour: 250000, amenities: '', openTime: '06:00', closeTime: '22:00' });
  const [fieldSaving, setFieldSaving] = useState(false);

  // Change password
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  useEffect(() => {
    if (!user) return;
    setProfileForm({ name: user.name || '', phone: user.phone || '', address: user.address || '', avatar: user.avatar || '' });

    const loadData = async () => {
      setLoading(true);
      try {
        const bookingRes = await bookingService.getAllBookings({ limit: 50 });
        setBookings(bookingRes.data.bookings || []);

        if (user.role === 'admin') {
          const [usersRes, paymentsRes] = await Promise.all([
            userService.getAllUsers(),
            paymentService.getAllPayments({ limit: 100 }),
          ]);
          setUsers(usersRes.data.users || []);
          setPayments(paymentsRes.data.payments || []);
          try {
            const statsRes = await paymentService.getPaymentStatistics();
            setPaymentStats(statsRes.data);
          } catch { /* stats optional */ }
        }

        if (user.role === 'field_owner') {
          const fieldRes = await fieldService.getAllFields({ limit: 100 });
          const all = fieldRes.data.fields || [];
          setFields(all.filter(f => f.owner?._id === user._id || f.owner === user._id));
        }
      } catch (err) {
        toast.error('Lỗi tải dữ liệu dashboard');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user]);

  /* ─── Profile ─── */
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const res = await userService.updateProfile(profileForm);
      updateProfileState(res.data.user);
      toast.success('Cập nhật thông tin thành công!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi cập nhật thông tin');
    } finally {
      setProfileSaving(false);
    }
  };

  /* ─── Bookings ─── */
  const handleCancel = async (id) => {
    if (!window.confirm('Bạn có chắc muốn hủy đặt lịch?')) return;
    try {
      await bookingService.cancelBooking(id, 'Hủy bởi người dùng');
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
      toast.warning('Đã hủy đặt lịch.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi hủy đặt lịch');
    }
  };

  const handleAccept = async (id) => {
    try {
      await bookingService.acceptBooking(id);
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'confirmed' } : b));
      toast.success('Đã xác nhận đặt lịch!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi xác nhận');
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Bạn có chắc muốn từ chối?')) return;
    try {
      await bookingService.cancelBooking(id, 'Từ chối bởi chủ sân');
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
      toast.warning('Đã từ chối đặt lịch.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi từ chối');
    }
  };

  /* ─── Field Owner ─── */
  const ownedFieldIds = useMemo(() => fields.map(f => f._id), [fields]);
  const ownerBookings = useMemo(() => {
    if (user?.role !== 'field_owner') return bookings;
    return bookings.filter(b => ownedFieldIds.includes(b.field?._id));
  }, [bookings, ownedFieldIds, user]);

  const handleCreateField = async (e) => {
    e.preventDefault();
    setFieldSaving(true);
    try {
      const payload = {
        name: newField.name,
        description: newField.description,
        capacity: Number(newField.capacity),
        pricePerHour: Number(newField.pricePerHour),
        location: { address: newField.address, city: newField.city },
        amenities: newField.amenities.split(',').map(s => s.trim()).filter(Boolean),
        workingHours: { openTime: newField.openTime, closeTime: newField.closeTime },
      };
      const res = await fieldService.createField(payload);
      setFields(prev => [res.data.field, ...prev]);
      setNewField({ name: '', description: '', address: '', city: '', capacity: 10, pricePerHour: 250000, amenities: '', openTime: '06:00', closeTime: '22:00' });
      toast.success('Đã tạo sân mới thành công!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi tạo sân');
    } finally {
      setFieldSaving(false);
    }
  };

  const handleDeleteField = async (id) => {
    if (!window.confirm('Bạn có chắc muốn xóa sân này? Hành động không thể hoàn tác.')) return;
    try {
      await fieldService.deleteField(id);
      setFields(prev => prev.filter(f => f._id !== id));
      toast.success('Đã xóa sân.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi xóa sân');
    }
  };

  /* ─── Admin ─── */
  const handleDeactivate = async (id) => {
    try {
      await userService.deactivateUser(id);
      setUsers(prev => prev.map(u => u._id === id ? { ...u, isActive: false } : u));
      toast.success('Đã vô hiệu hóa tài khoản.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi vô hiệu hóa');
    }
  };

  const handleDeleteUser = async (id) => {
    if (!window.confirm('Xóa người dùng này?')) return;
    try {
      await userService.deleteUser(id);
      setUsers(prev => prev.filter(u => u._id !== id));
      toast.success('Đã xóa người dùng.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi xóa người dùng');
    }
  };

  const handleRefund = async (id) => {
    if (!window.confirm('Hoàn tiền cho đơn này?')) return;
    try {
      await paymentService.refundPayment(id, { reason: 'Hoàn tiền bởi Admin' });
      setPayments(prev => prev.map(p => p._id === id ? { ...p, status: 'refunded' } : p));
      toast.success('Hoàn tiền thành công!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Lỗi hoàn tiền');
    }
  };

  /* ─── Stats ─── */
  const stats = useMemo(() => {
    const totalRevenue = (user?.role === 'field_owner' ? ownerBookings : bookings)
      .filter(b => b.paymentStatus === 'completed')
      .reduce((sum, b) => sum + (b.totalPrice || 0), 0);
    const pending = bookings.filter(b => b.status === 'pending').length;
    const confirmed = bookings.filter(b => b.status === 'confirmed').length;
    return { totalRevenue, pending, confirmed };
  }, [bookings, ownerBookings, user]);

  /* ─── Tabs config ─── */
  const tabs = [
    { key: 'profile', label: 'Hồ sơ', icon: '👤' },
    { key: 'bookings', label: 'Đặt lịch', icon: '📅' },
    ...(user?.role === 'field_owner' ? [{ key: 'owner', label: 'Quản lý sân', icon: '🏟️' }] : []),
    ...(user?.role === 'admin' ? [{ key: 'admin', label: 'Quản trị', icon: '👑' }] : []),
  ];

  if (loading) {
    return (
      <div className="page-loading">
        <div className="spinner" />
        <span>Đang tải dashboard...</span>
      </div>
    );
  }

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2) || '?';

  return (
    <div className="dashboard-layout">

      {/* Header */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div className="profile-avatar-placeholder">{initials}</div>
          <div>
            <h2 style={{ marginBottom: 2 }}>Xin chào, {user?.name?.split(' ').slice(-1)[0] || 'bạn'}! 👋</h2>
            <p className="text-secondary">
              {user?.role === 'admin' ? '👑 Quản trị viên hệ thống' : user?.role === 'field_owner' ? '🏟️ Chủ sân bóng' : '⚽ Khách hàng'}
            </p>
          </div>
        </div>

        {/* Quick stats */}
        <div className="stats-row">
          <div className="stat-card">
            <span className="stat-card-icon">📅</span>
            <div className="stat-card-value">{bookings.length}</div>
            <div className="stat-card-label">Tổng đặt lịch</div>
          </div>
          <div className="stat-card">
            <span className="stat-card-icon">⏳</span>
            <div className="stat-card-value">{stats.pending}</div>
            <div className="stat-card-label">Chờ xác nhận</div>
          </div>
          <div className="stat-card">
            <span className="stat-card-icon">✅</span>
            <div className="stat-card-value">{stats.confirmed}</div>
            <div className="stat-card-label">Đã xác nhận</div>
          </div>
          {(user?.role === 'field_owner' || user?.role === 'admin') && (
            <div className="stat-card">
              <span className="stat-card-icon">💰</span>
              <div className="stat-card-value" style={{ fontSize: 18 }}>
                {stats.totalRevenue.toLocaleString('vi-VN')}
              </div>
              <div className="stat-card-label">Doanh thu (VNĐ)</div>
            </div>
          )}
          {user?.role === 'admin' && (
            <>
              <div className="stat-card">
                <span className="stat-card-icon">👥</span>
                <div className="stat-card-value">{users.length}</div>
                <div className="stat-card-label">Người dùng</div>
              </div>
              <div className="stat-card">
                <span className="stat-card-icon">💳</span>
                <div className="stat-card-value">{payments.length}</div>
                <div className="stat-card-label">Giao dịch</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs-bar">
        {tabs.map(t => (
          <button
            key={t.key}
            className={`tab-btn ${activeTab === t.key ? 'active' : ''}`}
            onClick={() => setActiveTab(t.key)}
          >
            <span className="tab-icon">{t.icon}</span>
            {t.label}
          </button>
        ))}
      </div>

      {/* ─── PROFILE TAB ─── */}
      {activeTab === 'profile' && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 24 }}>
          {/* Edit Profile */}
          <div className="glass-card">
            <h3 style={{ marginBottom: 20 }}>✏️ Chỉnh sửa hồ sơ</h3>
            <form onSubmit={handleProfileSubmit}>
              <div className="form-group">
                <label>Họ và tên</label>
                <input value={profileForm.name} onChange={e => setProfileForm(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label>Số điện thoại</label>
                <input type="tel" value={profileForm.phone} onChange={e => setProfileForm(p => ({ ...p, phone: e.target.value }))} placeholder="0912 345 678" />
              </div>
              <div className="form-group">
                <label>Địa chỉ</label>
                <input value={profileForm.address} onChange={e => setProfileForm(p => ({ ...p, address: e.target.value }))} placeholder="Quận 1, TP. HCM" />
              </div>
              <div className="form-group">
                <label>URL ảnh đại diện</label>
                <input value={profileForm.avatar} onChange={e => setProfileForm(p => ({ ...p, avatar: e.target.value }))} placeholder="https://..." />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={profileSaving}>
                {profileSaving ? <><span className="spinner spinner-sm" /> Đang lưu...</> : 'Lưu thay đổi'}
              </button>
            </form>
          </div>

          {/* Account Info */}
          <div className="glass-card">
            <h3 style={{ marginBottom: 20 }}>📋 Thông tin tài khoản</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { label: '👤 Họ tên', val: user?.name },
                { label: '📧 Email', val: user?.email },
                { label: '📞 Điện thoại', val: user?.phone || '—' },
                { label: '📍 Địa chỉ', val: user?.address || '—' },
                { label: '🎭 Vai trò', val: user?.role === 'admin' ? 'Quản trị viên' : user?.role === 'field_owner' ? 'Chủ sân' : 'Khách hàng' },
                { label: '🔖 Trạng thái', val: user?.isActive !== false ? 'Hoạt động ✅' : 'Vô hiệu hóa ❌' },
              ].map(item => (
                <div key={item.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '10px 14px', background: 'rgba(0,0,0,0.2)', borderRadius: 10, border: '1px solid var(--border-color)', gap: 12 }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: 13, flexShrink: 0 }}>{item.label}</span>
                  <span style={{ fontWeight: 600, fontSize: 14, textAlign: 'right' }}>{item.val}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ─── BOOKINGS TAB ─── */}
      {activeTab === 'bookings' && (
        <div>
          {ownerBookings.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {ownerBookings.map(booking => (
                <BookingCard
                  key={booking._id}
                  booking={booking}
                  user={user}
                  onCancel={handleCancel}
                  onAccept={handleAccept}
                  onReject={handleReject}
                />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">📅</div>
              <h3>Chưa có đặt lịch nào</h3>
              <p>Hãy tìm sân và đặt lịch ngay!</p>
              <Link to="/fields" className="btn btn-primary">⚽ Tìm sân bóng</Link>
            </div>
          )}
        </div>
      )}

      {/* ─── FIELD OWNER TAB ─── */}
      {activeTab === 'owner' && user?.role === 'field_owner' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Create Field Form */}
          <div className="glass-card">
            <h3 style={{ marginBottom: 20 }}>➕ Tạo sân bóng mới</h3>
            <form onSubmit={handleCreateField}>
              <div className="form-group">
                <label>Tên sân <span style={{ color: 'var(--error)' }}>*</span></label>
                <input value={newField.name} onChange={e => setNewField(p => ({ ...p, name: e.target.value }))} placeholder="Sân bóng ABC" required />
              </div>
              <div className="form-group">
                <label>Mô tả</label>
                <textarea rows={3} value={newField.description} onChange={e => setNewField(p => ({ ...p, description: e.target.value }))} placeholder="Sân bóng có đèn chiếu sáng, bãi đỗ xe rộng..." />
              </div>
              <div className="form-row">
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Địa chỉ <span style={{ color: 'var(--error)' }}>*</span></label>
                  <input value={newField.address} onChange={e => setNewField(p => ({ ...p, address: e.target.value }))} placeholder="123 Đường ABC, Quận 1" required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Thành phố <span style={{ color: 'var(--error)' }}>*</span></label>
                  <input value={newField.city} onChange={e => setNewField(p => ({ ...p, city: e.target.value }))} placeholder="TP. Hồ Chí Minh" required />
                </div>
              </div>
              <div className="form-row" style={{ marginTop: 20 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Sức chứa (người)</label>
                  <input type="number" min="1" value={newField.capacity} onChange={e => setNewField(p => ({ ...p, capacity: e.target.value }))} required />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Giá thuê / giờ (VNĐ)</label>
                  <input type="number" min="0" step="10000" value={newField.pricePerHour} onChange={e => setNewField(p => ({ ...p, pricePerHour: e.target.value }))} required />
                </div>
              </div>
              <div className="form-row" style={{ marginTop: 20 }}>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Giờ mở cửa</label>
                  <input type="time" value={newField.openTime} onChange={e => setNewField(p => ({ ...p, openTime: e.target.value }))} />
                </div>
                <div className="form-group" style={{ marginBottom: 0 }}>
                  <label>Giờ đóng cửa</label>
                  <input type="time" value={newField.closeTime} onChange={e => setNewField(p => ({ ...p, closeTime: e.target.value }))} />
                </div>
              </div>
              <div className="form-group" style={{ marginTop: 20 }}>
                <label>Tiện ích (phân cách bằng dấu phẩy)</label>
                <input value={newField.amenities} onChange={e => setNewField(p => ({ ...p, amenities: e.target.value }))} placeholder="Đèn chiếu sáng, Phòng thay đồ, Bãi đỗ xe, Căng tin" />
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={fieldSaving}>
                {fieldSaving ? <><span className="spinner spinner-sm" /> Đang tạo...</> : '🏟️ Tạo sân mới'}
              </button>
            </form>
          </div>

          {/* Fields List */}
          <div>
            <h3 style={{ marginBottom: 16 }}>🏟️ Sân đang quản lý ({fields.length})</h3>
            {fields.length > 0 ? (
              <div className="dashboard-grid">
                {fields.map(field => (
                  <div key={field._id} className="glass-card" style={{ padding: 20 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                      <div>
                        <h3 style={{ marginBottom: 4, fontSize: 16 }}>{field.name}</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>📍 {field.location?.city}</p>
                      </div>
                      <span className="badge badge-success">{(field.rating || 0).toFixed(1)} ★</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14, fontSize: 13, color: 'var(--text-secondary)' }}>
                      <span>👥 {field.capacity} người</span>
                      <span>💰 {(field.pricePerHour || 0).toLocaleString('vi-VN')} VNĐ/h</span>
                      <span>💬 {field.reviews?.length || 0} đánh giá</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link to={`/fields/${field._id}`} className="btn btn-secondary btn-sm" style={{ flex: 1, justifyContent: 'center' }}>
                        Xem sân
                      </Link>
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteField(field._id)}>
                        🗑️ Xóa
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">🏟️</div>
                <h3>Chưa có sân nào</h3>
                <p>Tạo sân đầu tiên của bạn ngay trên!</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── ADMIN TAB ─── */}
      {activeTab === 'admin' && user?.role === 'admin' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
          {/* Revenue Stats */}
          {paymentStats && (
            <div className="glass-card">
              <h3 style={{ marginBottom: 16 }}>📊 Thống kê hệ thống</h3>
              <div className="stats-row" style={{ marginBottom: 0 }}>
                {[
                  { label: 'Tổng doanh thu', val: `${((paymentStats.totalRevenue || 0) / 1000000).toFixed(1)}M VNĐ`, icon: '💰' },
                  { label: 'Giao dịch thành công', val: paymentStats.successCount || 0, icon: '✅' },
                  { label: 'Đã hoàn tiền', val: paymentStats.refundedCount || 0, icon: '↩️' },
                  { label: 'Tổng người dùng', val: users.length, icon: '👥' },
                  { label: 'Tổng đặt lịch', val: bookings.length, icon: '📅' },
                  { label: 'Tổng giao dịch', val: payments.length, icon: '💳' },
                ].map(s => (
                  <div key={s.label} className="stat-card">
                    <span className="stat-card-icon">{s.icon}</span>
                    <div className="stat-card-value">{s.val}</div>
                    <div className="stat-card-label">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {!paymentStats && (
            <div className="glass-card">
              <h3 style={{ marginBottom: 12 }}>📊 Tổng quan</h3>
              <div className="stats-row" style={{ marginBottom: 0 }}>
                <div className="stat-card"><span className="stat-card-icon">👥</span><div className="stat-card-value">{users.length}</div><div className="stat-card-label">Người dùng</div></div>
                <div className="stat-card"><span className="stat-card-icon">💳</span><div className="stat-card-value">{payments.length}</div><div className="stat-card-label">Giao dịch</div></div>
                <div className="stat-card"><span className="stat-card-icon">📅</span><div className="stat-card-value">{bookings.length}</div><div className="stat-card-label">Đặt lịch</div></div>
                <div className="stat-card">
                  <span className="stat-card-icon">💰</span>
                  <div className="stat-card-value" style={{ fontSize: 16 }}>
                    {payments.filter(p => p.status === 'completed').reduce((s, p) => s + (p.amount || 0), 0).toLocaleString('vi-VN')}
                  </div>
                  <div className="stat-card-label">Doanh thu (VNĐ)</div>
                </div>
              </div>
            </div>
          )}

          {/* Users Management */}
          <div className="glass-card">
            <h3 style={{ marginBottom: 16 }}>👥 Quản lý người dùng ({users.length})</h3>
            {users.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {users.map(u => (
                  <div key={u._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'rgba(0,0,0,0.2)', borderRadius: 12, border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
                    <div style={{ width: 38, height: 38, borderRadius: '50%', background: 'linear-gradient(135deg,#00e676,#0091ea)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 14, color: '#030d07', flexShrink: 0 }}>
                      {u.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: 14 }}>{u.name}</div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email} · {u.role}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0, flexWrap: 'wrap' }}>
                      {!u.isActive && <span className="badge badge-danger">Vô hiệu</span>}
                      {u.isActive !== false && (
                        <button className="btn btn-secondary btn-sm" onClick={() => handleDeactivate(u._id)}>
                          Vô hiệu hóa
                        </button>
                      )}
                      <button className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(u._id)}>Xóa</button>
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="text-muted">Không có người dùng nào.</p>}
          </div>

          {/* Payments Management */}
          <div className="glass-card">
            <h3 style={{ marginBottom: 16 }}>💳 Quản lý thanh toán ({payments.length})</h3>
            {payments.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {payments.slice(0, 20).map(payment => (
                  <div key={payment._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: 'rgba(0,0,0,0.2)', borderRadius: 12, border: '1px solid var(--border-color)', flexWrap: 'wrap' }}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 600, fontSize: 14 }}>
                        {payment.booking?.startTime
                          ? new Date(payment.booking.startTime).toLocaleDateString('vi-VN')
                          : 'Không rõ ngày'}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {payment.paymentMethod?.toUpperCase() || 'N/A'} · ID: #{payment._id?.slice(-6)}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontWeight: 700, color: 'var(--accent-green)' }}>{(payment.amount || 0).toLocaleString('vi-VN')} VNĐ</div>
                      <span className={`badge ${payment.status === 'completed' || payment.status === 'success' ? 'badge-success' : payment.status === 'refunded' ? 'badge-refunded' : 'badge-pending'}`}>
                        {payment.status}
                      </span>
                    </div>
                    {(payment.status === 'completed' || payment.status === 'success') && (
                      <button className="btn btn-danger btn-sm" onClick={() => handleRefund(payment._id)}>
                        ↩️ Hoàn tiền
                      </button>
                    )}
                  </div>
                ))}
              </div>
            ) : <p className="text-muted">Không có giao dịch nào.</p>}
          </div>
        </div>
      )}

    </div>
  );
}

export default DashboardPage;
