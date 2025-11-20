import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import Navigation from '../components/Navigation';

const genderOptions = ['Nam', 'Nữ', 'Unisex'];

const initialState = {
  name: '',
  description: '',
  brand: '',
  gender: 'Nam',
  origin: '',
  concentration: '',
  style: '',
  scentGroup: '',
  imagesText: '',
  categoryId: '',
  isActive: true
};

export default function ProductFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(initialState);
  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [categories, setCategories] = useState([]);
  const [categoryLoading, setCategoryLoading] = useState(false);

  const isEditMode = !!id;

  useEffect(() => {
    fetchCategories();
    if (id) {
      fetchProduct();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (!isEditMode && categories.length > 0 && !formData.categoryId) {
      setFormData((prev) => ({
        ...prev,
        categoryId: categories[0]._id
      }));
    }
  }, [categories, isEditMode, formData.categoryId]);

  const fetchCategories = async () => {
    setCategoryLoading(true);
    try {
      const response = await api.get('/categories');
      setCategories(response.data);
    } catch (err) {
      setError('Không thể tải danh sách danh mục');
    } finally {
      setCategoryLoading(false);
    }
  };

  const fetchProduct = async () => {
    setFetchLoading(true);
    try {
      const response = await api.get(`/products/${id}`);
      const product = response.data;
      setFormData({
        name: product.name || '',
        description: product.description || '',
        brand: product.attributes?.brand || '',
        gender: product.attributes?.gender || 'Nam',
        origin: product.attributes?.origin || '',
        concentration: product.attributes?.concentration || '',
        style: product.attributes?.style || '',
        scentGroup: product.attributes?.scentGroup || '',
        imagesText: (product.images || []).join('\n'),
        categoryId: product.category?._id || '',
        isActive: product.isActive ?? true
      });
    } catch (err) {
      setError('Không thể tải thông tin sản phẩm');
    } finally {
      setFetchLoading(false);
    }
  };

  const modeLabel = useMemo(
    () => (isEditMode ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'),
    [isEditMode]
  );

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    setError('');
    setSuccess('');
  };

  const validateForm = () => {
    if (!formData.name.trim()) return 'Tên sản phẩm là bắt buộc';
    if (!formData.description.trim()) return 'Mô tả sản phẩm là bắt buộc';
    if (!formData.brand.trim()) return 'Thương hiệu là bắt buộc';
    if (!formData.origin.trim()) return 'Xuất xứ là bắt buộc';
    if (!formData.concentration.trim()) return 'Nồng độ là bắt buộc';
    if (!formData.style.trim()) return 'Phong cách là bắt buộc';
    if (!formData.categoryId) return 'Danh mục là bắt buộc';
    const images = formData.imagesText
      .split('\n')
      .map((url) => url.trim())
      .filter(Boolean);
    if (images.length === 0) return 'Vui lòng cung cấp ít nhất một ảnh';
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      attributes: {
        brand: formData.brand.trim(),
        gender: formData.gender,
        origin: formData.origin.trim(),
        concentration: formData.concentration.trim(),
        style: formData.style.trim(),
        ...(formData.scentGroup.trim() ? { scentGroup: formData.scentGroup.trim() } : {})
      },
      categoryId: formData.categoryId,
      images: formData.imagesText
        .split('\n')
        .map((url) => url.trim())
        .filter(Boolean),
      isActive: formData.isActive
    };

    setLoading(true);

    try {
      if (isEditMode) {
        await api.put(`/products/${id}`, payload);
        setSuccess('Cập nhật sản phẩm thành công');
      } else {
        await api.post('/products', payload);
        setSuccess('Thêm sản phẩm thành công');
        setFormData((prev) => ({
          ...initialState,
          categoryId: categories[0]?._id || ''
        }));
      }
      setTimeout(() => {
        navigate('/admin/products');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.error || 'Không thể lưu sản phẩm');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/products');
  };

  if (fetchLoading) {
    return (
      <div className="app-gradient-bg min-vh-100">
        <Navigation />
        <div className="container py-4">
          <div className="text-center">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Đang tải...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="app-gradient-bg min-vh-100">
      <Navigation />
      <div className="container py-4">
        <div className="glass-card p-4">
          <div className="d-flex justify-content-between align-items-center mb-4">
            <div>
              <h2 className="mb-1">{modeLabel}</h2>
              <p className="text-muted mb-0">Điền thông tin chi tiết sản phẩm</p>
            </div>
            <button className="btn btn-outline-secondary" onClick={handleCancel}>
              ← Quay lại
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-md-6">
                <div className="mb-3">
                  <label htmlFor="name" className="form-label">Tên sản phẩm *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Nhập tên sản phẩm"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="categoryId" className="form-label">Danh mục *</label>
                  <select
                    className="form-select"
                    id="categoryId"
                    name="categoryId"
                    value={formData.categoryId}
                    onChange={handleChange}
                    disabled={categoryLoading || categories.length === 0}
                  >
                    {categories.length === 0 ? (
                      <option value="">Đang tải danh mục...</option>
                    ) : (
                      categories.map((category) => (
                        <option key={category._id} value={category._id}>
                          {category.name}
                        </option>
                      ))
                    )}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="brand" className="form-label">Thương hiệu *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="brand"
                    name="brand"
                    value={formData.brand}
                    onChange={handleChange}
                    placeholder="Ví dụ: Dior"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="gender" className="form-label">Giới tính *</label>
                  <select
                    className="form-select"
                    id="gender"
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    {genderOptions.map((option) => (
                      <option key={option} value={option}>{option}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="origin" className="form-label">Xuất xứ *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="origin"
                    name="origin"
                    value={formData.origin}
                    onChange={handleChange}
                    placeholder="Ví dụ: Pháp"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="concentration" className="form-label">Nồng độ *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="concentration"
                    name="concentration"
                    value={formData.concentration}
                    onChange={handleChange}
                    placeholder="Ví dụ: EDP"
                  />
                </div>
              </div>

              <div className="col-md-6">
                <div className="mb-3">
                  <label htmlFor="description" className="form-label">Mô tả *</label>
                  <textarea
                    className="form-control"
                    id="description"
                    name="description"
                    rows="5"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="Mô tả chi tiết về sản phẩm..."
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="style" className="form-label">Phong cách *</label>
                  <input
                    type="text"
                    className="form-control"
                    id="style"
                    name="style"
                    value={formData.style}
                    onChange={handleChange}
                    placeholder="Ví dụ: Thanh lịch, Cổ điển"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="scentGroup" className="form-label">Nhóm hương</label>
                  <input
                    type="text"
                    className="form-control"
                    id="scentGroup"
                    name="scentGroup"
                    value={formData.scentGroup}
                    onChange={handleChange}
                    placeholder="Ví dụ: Hương hoa cỏ"
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="imagesText" className="form-label">
                    Danh sách ảnh (mỗi dòng một URL) *
                  </label>
                  <textarea
                    className="form-control"
                    id="imagesText"
                    name="imagesText"
                    rows="4"
                    value={formData.imagesText}
                    onChange={handleChange}
                    placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg"
                  />
                </div>

                <div className="form-check form-switch mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    role="switch"
                    id="isActive"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleChange}
                  />
                  <label className="form-check-label" htmlFor="isActive">
                    Hiển thị sản phẩm
                  </label>
                </div>
              </div>
            </div>

            {error && (
              <div className="alert alert-danger" role="alert">
                {error}
              </div>
            )}

            {success && (
              <div className="alert alert-success" role="alert">
                {success}
              </div>
            )}

            <div className="d-flex gap-2 justify-content-end mt-4">
              <button type="button" className="btn btn-outline-secondary" onClick={handleCancel}>
                Hủy bỏ
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Đang lưu...' : isEditMode ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

