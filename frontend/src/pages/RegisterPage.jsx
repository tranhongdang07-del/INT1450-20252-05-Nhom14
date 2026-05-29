import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function RegisterPage() {
  const { register, isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirmPassword: '', phone: '', address: '', role: 'user' });
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) { toast.warning('Vui lòng nhập đầy đủ thông tin bắt buộc'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { toast.warning('Email không hợp lệ'); return; }
    if (form.password.length < 6) { toast.warning('Mật khẩu phải tối thiểu 6 ký tự'); return; }
    if (form.password !== form.confirmPassword) { toast.warning('Mật khẩu xác nhận không khớp'); return; }

    setSubmitting(true);
    const result = await register({ name: form.name, email: form.email, password: form.password, phone: form.phone, address: form.address, role: form.role });
    if (result.success) {
      toast.success('Đăng ký thành công! Chào mừng bạn 🎉');
      navigate('/dashboard');
    } else {
      toast.error(result.message || 'Đăng ký thất bại');
    }
    setSubmitting(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card" style={{ maxWidth: 520 }}>
        <div className="auth-logo">⚽</div>
        <div className="auth-title">
          <h2>Tạo tài khoản</h2>
          <p>Tham gia FootyArena ngay hôm nay — miễn phí!</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Vai trò đăng ký</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
              {[
                { val: 'user', label: '👤 Khách hàng', desc: 'Tìm và đặt sân' },
                { val: 'field_owner', label: '🏟️ Chủ sân', desc: 'Quản lý sân bóng' },
              ].map(r => (
                <div
                  key={r.val}
                  onClick={() => setForm(prev => ({ ...prev, role: r.val }))}
                  style={{
                    padding: '12px 14px', borderRadius: 12, cursor: 'pointer', transition: 'all 0.2s',
                    border: `2px solid ${form.role === r.val ? 'var(--accent-green)' : 'var(--border-color)'}`,
                    background: form.role === r.val ? 'rgba(0,230,118,0.08)' : 'rgba(0,0,0,0.2)',
                  }}
                >
                  <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 2 }}>{r.label}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{r.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label>Họ và tên <span style={{ color: 'var(--error)' }}>*</span></label>
            <input id="register-name" type="text" placeholder="Nguyễn Văn A" value={form.name} onChange={set('name')} required />
          </div>

          <div className="form-group">
            <label>Email <span style={{ color: 'var(--error)' }}>*</span></label>
            <input id="register-email" type="email" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          </div>

          <div className="form-row">
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Mật khẩu <span style={{ color: 'var(--error)' }}>*</span></label>
              <div style={{ position: 'relative' }}>
                <input
                  id="register-password"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Tối thiểu 6 ký tự"
                  value={form.password}
                  onChange={set('password')}
                  required
                  style={{ paddingRight: 42 }}
                />
                <button type="button" onClick={() => setShowPass(p => !p)} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: 'var(--text-muted)' }}>
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Xác nhận mật khẩu <span style={{ color: 'var(--error)' }}>*</span></label>
              <input
                id="register-confirm-password"
                type={showPass ? 'text' : 'password'}
                placeholder="Nhập lại mật khẩu"
                value={form.confirmPassword}
                onChange={set('confirmPassword')}
                required
              />
            </div>
          </div>

          <div className="form-row" style={{ marginTop: 20 }}>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Số điện thoại</label>
              <input type="tel" placeholder="0912 345 678" value={form.phone} onChange={set('phone')} />
            </div>
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label>Địa chỉ</label>
              <input type="text" placeholder="Hà Nội, Việt Nam" value={form.address} onChange={set('address')} />
            </div>
          </div>

          <button
            id="register-submit"
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={submitting || authLoading}
            style={{ marginTop: 24 }}
          >
            {submitting ? <><span className="spinner spinner-sm" /> Đang đăng ký...</> : '🚀 Tạo tài khoản'}
          </button>
        </form>

        <div className="auth-divider">đã có tài khoản?</div>
        <p style={{ textAlign: 'center', fontSize: 14 }}>
          <Link to="/login" style={{ fontWeight: 700 }}>Đăng nhập ngay</Link>
        </p>
      </div>
    </div>
  );
}

export default RegisterPage;
