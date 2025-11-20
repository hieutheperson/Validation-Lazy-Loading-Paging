import { useEffect, useState } from 'react';
import ProductList from '../components/ProductList';
import Navigation from '../components/Navigation';
import api from '../utils/api';

export default function Products() {
  const [refreshSignal] = useState(0);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [categoryError, setCategoryError] = useState('');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get('/categories');
        setCategories(response.data);
      } catch (err) {
        setCategoryError('Không thể tải danh mục');
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container py-4">
        <div className="glass-card p-4 mb-4">
          <div className="text-center mb-4">
            <h2 className="mb-2" style={{ color: '#e91e63', fontWeight: 700 }}>
              Bộ sưu tập nước hoa cao cấp
            </h2>
            <p className="text-muted">Khám phá hương thơm hoàn hảo cho riêng bạn</p>
          </div>
        </div>

        <div className="glass-card p-4">
          <div className="d-flex flex-column flex-lg-row justify-content-between align-items-lg-center mb-4 gap-3">
            <div>
              <h4 className="mb-1">Danh sách sản phẩm</h4>
              <p className="text-muted mb-0 small">
                Chọn danh mục để lọc sản phẩm nhanh chóng
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <button
                type="button"
                className={`btn btn-sm ${selectedCategory === '' ? 'btn-primary' : 'btn-outline-secondary'}`}
                onClick={() => setSelectedCategory('')}
              >
                Tất cả
              </button>
              {categories.map((category) => (
                <button
                  key={category._id}
                  type="button"
                  className={`btn btn-sm ${selectedCategory === category._id ? 'btn-primary' : 'btn-outline-secondary'}`}
                  onClick={() => setSelectedCategory(category._id)}
                >
                  {category.name}
                </button>
              ))}
            </div>
          </div>
          {categoryError && (
            <div className="alert alert-warning py-2" role="alert">
              {categoryError}
            </div>
          )}
          <ProductList refreshSignal={refreshSignal} categoryId={selectedCategory} />
        </div>
      </div>
    </div>
  );
}

