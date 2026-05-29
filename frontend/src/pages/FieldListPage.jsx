import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { fieldService } from '../services/api';

function SkeletonCard() {
  return (
    <div className="skeleton-card">
      <div className="skeleton skeleton-img" />
      <div style={{ padding: 20 }}>
        <div className="skeleton skeleton-title" style={{ marginBottom: 12 }} />
        <div className="skeleton skeleton-text" />
        <div className="skeleton skeleton-text" />
      </div>
    </div>
  );
}

function StarRow({ count }) {
  return (
    <span className="stars">
      {Array.from({ length: 5 }, (_, i) => (
        <span key={i} className={`star ${i < Math.round(count) ? '' : 'empty'}`}>★</span>
      ))}
    </span>
  );
}

function FieldListPage() {
  const [fields, setFields] = useState([]);
  const [cities, setCities] = useState([]);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [city, setCity] = useState('');
  const [ratingFilter, setRatingFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState(1000000);
  const [selectedPrice, setSelectedPrice] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [total, setTotal] = useState(0);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const fetchMeta = async () => {
      try {
        const response = await fieldService.getAllFields({ limit: 200 });
        const data = response.data.fields || [];
        const uniqueCities = [...new Set(data.map(f => f.location?.city).filter(Boolean))];
        const highest = Math.max(...data.map(item => item.pricePerHour || 0), 0);
        setCities(uniqueCities);
        setMaxPrice(highest || 1000000);
        setSelectedPrice(highest || 1000000);
      } catch (err) {
        console.error(err);
        setSelectedPrice(1000000);
      }
    };
    fetchMeta();
  }, []);

  useEffect(() => {
    if (selectedPrice === null) return;
    const fetchFields = async () => {
      setLoading(true);
      setError('');
      try {
        const params = {
          search: search || undefined,
          city: city || undefined,
          minPrice: 0,
          maxPrice: selectedPrice,
          rating: ratingFilter || undefined,
          limit: 50,
        };
        const response = await fieldService.getAllFields(params);
        const data = response.data.fields || [];
        setFields(data);
        setTotal(response.data.pagination?.total || data.length);
      } catch (err) {
        setError('Không thể tải danh sách sân. Vui lòng thử lại.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFields();
  }, [search, city, ratingFilter, selectedPrice]);

  const handleReset = () => {
    setSearchInput('');
    setCity('');
    setRatingFilter('');
    setSelectedPrice(maxPrice);
  };

  const hasFilter = searchInput || city || ratingFilter || (selectedPrice < maxPrice);

  return (
    <div className="field-list-page">
      <div className="section-title">
        <div>
          <h2>Danh sách sân bóng</h2>
          <p className="text-secondary">
            {loading ? 'Đang tải...' : `Tìm thấy ${total} sân phù hợp`}
          </p>
        </div>
        {hasFilter && (
          <button className="btn btn-secondary btn-sm" onClick={handleReset}>
            ✕ Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="form-row" style={{ marginBottom: 20 }}>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Tìm kiếm sân</label>
            <div className="search-bar">
              <span className="search-icon">🔍</span>
              <input
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
                placeholder="Nhập tên sân bóng..."
              />
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Thành phố</label>
            <select value={city} onChange={e => setCity(e.target.value)}>
              <option value="">Tất cả thành phố</option>
              {cities.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>
              Giá tối đa: <span style={{ color: 'var(--accent-green)', fontWeight: 700 }}>
                {(selectedPrice || 0).toLocaleString('vi-VN')} VNĐ
              </span>
            </label>
            <input
              type="range"
              min="0"
              max={maxPrice || 1000000}
              step={50000}
              value={selectedPrice || 0}
              onChange={e => setSelectedPrice(Number(e.target.value))}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Đánh giá tối thiểu</label>
            <select value={ratingFilter} onChange={e => setRatingFilter(e.target.value)}>
              <option value="">Tất cả đánh giá</option>
              <option value="3">⭐⭐⭐ 3 sao trở lên</option>
              <option value="4">⭐⭐⭐⭐ 4 sao trở lên</option>
              <option value="4.5">⭐⭐⭐⭐⭐ 4.5 sao trở lên</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && <div className="alert alert-danger">⚠️ {error}</div>}

      {/* Grid */}
      <div className="field-grid">
        {loading
          ? Array.from({ length: 6 }, (_, i) => <SkeletonCard key={i} />)
          : fields.length > 0
          ? fields.map(field => (
              <div key={field._id} className="field-card">
                <div
                  className="field-card-image"
                  style={{
                    backgroundImage: `url(${
                      field.images?.[0] ||
                      'https://images.unsplash.com/photo-1502630859934-b9abf3e96b13?w=800&q=60'
                    })`,
                  }}
                >
                  <div className="field-card-image-overlay" />
                  <div className="field-card-image-badges">
                    <span className="badge badge-success">{(field.rating || 0).toFixed(1)} ★</span>
                    {field.isAvailable === false && (
                      <span className="badge badge-danger">Kín lịch</span>
                    )}
                  </div>
                </div>
                <div className="field-card-body">
                  <div className="field-card-title">{field.name}</div>
                  <p className="field-card-desc">{field.description || 'Sân bóng chất lượng cao.'}</p>

                  <div className="field-card-meta">
                    <span className="badge badge-secondary">📍 {field.location?.city || 'Chưa rõ'}</span>
                    <span className="badge badge-secondary">👥 {field.capacity} người</span>
                    {field.amenities?.slice(0, 2).map(a => (
                      <span key={a} className="badge badge-secondary">✓ {a}</span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                    <StarRow count={field.rating || 0} />
                    <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      ({field.reviews?.length || 0} đánh giá)
                    </span>
                  </div>

                  <div className="field-card-footer">
                    <div>
                      <span className="field-price">
                        {(field.pricePerHour || 0).toLocaleString('vi-VN')}
                      </span>
                      <span className="field-price-unit"> VNĐ/giờ</span>
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <Link to={`/fields/${field._id}`} className="btn btn-secondary btn-sm">
                        Chi tiết
                      </Link>
                      <Link to={`/booking/${field._id}`} className="btn btn-primary btn-sm">
                        Đặt sân
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))
          : (
            <div className="empty-state" style={{ gridColumn: '1/-1' }}>
              <div className="empty-state-icon">🔍</div>
              <h3>Không tìm thấy sân phù hợp</h3>
              <p>Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm</p>
              <button className="btn btn-secondary" onClick={handleReset}>Xóa bộ lọc</button>
            </div>
          )}
      </div>
    </div>
  );
}

export default FieldListPage;
