import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Navigation from '../components/Navigation';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/products/${id}`);
        setProduct(response.data);
      } catch (err) {
        setError(err.response?.data?.error || 'Không tìm thấy sản phẩm');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else {
      navigate('/products');
    }
  };

  if (loading) {
    return (
      <div className="app-gradient-bg min-vh-100">
        <Navigation />
        <div className="container mt-5">
          <div className="placeholder-glow">
            <div className="placeholder col-6 mb-3" style={{ height: '32px' }} />
            <div className="placeholder col-12 mb-3" style={{ height: '400px' }} />
            <div className="placeholder col-8 mb-2" />
            <div className="placeholder col-10 mb-2" />
            <div className="placeholder col-9 mb-2" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="app-gradient-bg min-vh-100">
        <Navigation />
        <div className="container mt-5">
          <div className="alert alert-danger" role="alert">
            {error || 'Không tìm thấy sản phẩm'}
          </div>
          <button className="btn btn-outline-primary" onClick={handleBack}>
            Quay lại
          </button>
        </div>
      </div>
    );
  }

  const mainImage = product.images?.[0];

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container mt-4 product-detail-page">
      <button className="btn btn-link ps-0 mb-3" onClick={handleBack} style={{ color: '#e91e63' }}>
        ← Quay lại
      </button>
      <div className="row">
        <div className="col-md-5">
          {mainImage ? (
            <img
              src={mainImage}
              alt={product.name}
              className="img-fluid rounded shadow-sm"
            />
          ) : (
            <div className="bg-light rounded d-flex align-items-center justify-content-center" style={{ height: '400px' }}>
              Không có ảnh
            </div>
          )}
          {product.images && product.images.length > 1 && (
            <div className="d-flex gap-2 mt-3 flex-wrap">
              {product.images.slice(1).map((img, idx) => (
                <img
                  key={idx}
                  src={img}
                  alt={`${product.name} ${idx + 2}`}
                  className="rounded border"
                  style={{ width: '80px', height: '80px', objectFit: 'cover' }}
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
              ))}
            </div>
          )}
        </div>
        <div className="col-md-7">
          <h2>{product.name}</h2>
          <p className="text-muted mb-4" style={{ fontSize: '1.25rem', fontWeight: 500 }}>
            {product.attributes?.brand}
          </p>

          <div className="product-info-item">
            <strong>Danh mục:</strong>
            <span>{product.category?.name || 'Chưa phân loại'}</span>
          </div>

          <div className="product-info-item">
            <strong>Giới tính:</strong> 
            <span>{product.attributes?.gender || 'Unisex'}</span>
          </div>
          <div className="product-info-item">
            <strong>Phong cách:</strong> 
            <span>{product.attributes?.style || 'Đa dạng'}</span>
          </div>
          <div className="product-info-item">
            <strong>Nồng độ:</strong> 
            <span>{product.attributes?.concentration || 'N/A'}</span>
          </div>
          <div className="product-info-item">
            <strong>Xuất xứ:</strong> 
            <span>{product.attributes?.origin || 'Không rõ'}</span>
          </div>
          {product.attributes?.scentGroup && (
            <div className="product-info-item">
              <strong>Nhóm hương:</strong> 
              <span>{product.attributes.scentGroup}</span>
            </div>
          )}

          <div className="mt-4 mb-4 product-description" dangerouslySetInnerHTML={{ __html: product.description || '' }} />

          <Link to="/products" className="btn btn-outline-secondary">
            Về trang sản phẩm
          </Link>
        </div>
      </div>
      </div>
    </div>
  );
}

