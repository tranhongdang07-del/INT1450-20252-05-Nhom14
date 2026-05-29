import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

function LoginPage() {
  const { login, isAuthenticated, loading: authLoading } = useAuth();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate('/dashboard');
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) { toast.warning('Vui lòng nhập đầy đủ thông tin'); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { toast.warning('Email không hợp lệ'); return; }

    setSubmitting(true);
    const result = await login(email, password);
    if (result.success) {
      toast.success('Đăng nhập thành công! Chào mừng trở lại 👋');
      navigate('/dashboard');
    } else {
      toast.error(result.message || 'Đăng nhập thất bại');
    }
    setSubmitting(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">⚽</div>
        <div className="auth-title">
          <h2>Đăng nhập</h2>
          <p>Chào mừng bạn trở lại FootyArena</p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              id="login-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label>Mật khẩu</label>
            <div style={{ position: 'relative' }}>
              <input
                id="login-password"
                type={showPass ? 'text' : 'password'}
                placeholder="Nhập mật khẩu"
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                required
                style={{ paddingRight: 46 }}
              />
              <button
                type="button"
                onClick={() => setShowPass(p => !p)}
                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, color: 'var(--text-muted)' }}
              >{showPass ? '🙈' : '👁️'}</button>
            </div>
          </div>

          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary btn-block btn-lg"
            disabled={submitting || authLoading}
            style={{ marginTop: 8 }}
          >
            {submitting ? <><span className="spinner spinner-sm" /> Đang đăng nhập...</> : '🔐 Đăng nhập'}
          </button>
        </form>

        <div className="auth-divider">hoặc</div>

        <p style={{ textAlign: 'center', fontSize: 14, color: 'var(--text-secondary)' }}>
          Chưa có tài khoản?{' '}
          <Link to="/register" style={{ fontWeight: 700 }}>Đăng ký ngay</Link>
        </p>

        {/* Demo hint */}
        <div style={{ marginTop: 20, padding: '12px 14px', background: 'rgba(0,176,255,0.06)', border: '1px solid rgba(0,176,255,0.15)', borderRadius: 10 }}>
          <p style={{ fontSize: 12, color: 'var(--accent-blue)', fontWeight: 600, marginBottom: 6 }}>💡 Tài khoản demo</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            Đăng ký để trải nghiệm đầy đủ. Chọn vai trò:<br />
            👤 <strong>Khách hàng</strong> — Tìm và đặt sân<br />
            🏟️ <strong>Chủ sân</strong> — Quản lý sân và lịch đặt
          </p>
        </div>
      </div>
    </div>
  );
}

export default LoginPage;
