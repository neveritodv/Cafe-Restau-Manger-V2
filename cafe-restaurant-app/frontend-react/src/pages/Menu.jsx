import React, { useState, useEffect, useRef } from 'react';
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiSave, FiUpload, FiImage, FiAlertTriangle, FiPackage, FiTag, FiDollarSign, FiGrid } from 'react-icons/fi';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import Modal from '../components/common/Modal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { categories, products } from '../api/endpoints';
import toast from 'react-hot-toast';

const Menu = () => {
  const [cats, setCats] = useState([]);
  const [prods, setProds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [viewMode, setViewMode] = useState('grid'); // grid or list
  const fileInputRef = useRef(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    cost_price: '',
    stock_quantity: '',
    min_stock_alert: 5,
    category_id: '',
    is_active: true,
    image: null,
    remove_image: false,
  });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [catsRes, prodsRes] = await Promise.all([
        categories.getAll(),
        products.getAll({ active: true }),
      ]);
      setCats(catsRes.data);
      setProds(prodsRes.data.data || []);
    } catch (error) {
      toast.error('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      cost_price: '',
      stock_quantity: '',
      min_stock_alert: 5,
      category_id: cats[0]?.id || '',
      is_active: true,
      image: null,
      remove_image: false,
    });
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSave = async (e) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error('Product name is required');
      return;
    }
    if (!formData.category_id) {
      toast.error('Please select a category');
      return;
    }
    if (!formData.price || parseFloat(formData.price) < 0) {
      toast.error('Please enter a valid price');
      return;
    }

    try {
      const data = new FormData();
      data.append('name', formData.name.trim());
      data.append('description', formData.description || '');
      data.append('price', parseFloat(formData.price) || 0);
      data.append('cost_price', parseFloat(formData.cost_price) || 0);
      data.append('stock_quantity', parseInt(formData.stock_quantity) || 0);
      data.append('min_stock_alert', parseInt(formData.min_stock_alert) || 5);
      data.append('category_id', formData.category_id);
      data.append('is_active', formData.is_active ? '1' : '0');

      if (formData.image && formData.image instanceof File) {
        data.append('image', formData.image);
      }
      if (formData.remove_image) {
        data.append('remove_image', '1');
      }

      if (editingProduct) {
        await products.update(editingProduct.id, data);
        toast.success('Product updated successfully ✨');
      } else {
        await products.create(data);
        toast.success('Product added successfully 🎉');
      }

      setModalOpen(false);
      setEditingProduct(null);
      resetForm();
      fetchData();
    } catch (error) {
      const errors = error.response?.data?.errors;
      if (errors) {
        const msg = Object.values(errors).flat().join(', ');
        toast.error(msg);
      } else {
        toast.error(error.response?.data?.message || 'Error saving product');
      }
    }
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!productToDelete) return;
    try {
      await products.delete(productToDelete.id);
      toast.success('Product deleted');
      fetchData();
    } catch (error) {
      toast.error('Error deleting product');
    } finally {
      setDeleteModalOpen(false);
      setProductToDelete(null);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      e.target.value = '';
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image must be less than 2MB');
      e.target.value = '';
      return;
    }
    setFormData({ ...formData, image: file, remove_image: false });
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const removeImage = () => {
    setFormData({ ...formData, image: null, remove_image: true });
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const filteredProds = prods.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku?.toLowerCase().includes(search.toLowerCase());
    const matchCategory = !selectedCategory || p.category_id === parseInt(selectedCategory);
    return matchSearch && matchCategory;
  });

  const formatCurrency = (value) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(value);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="flex h-screen bg-gradient-to-br from-orange-50 via-amber-50 to-yellow-50">
      <Sidebar />
      <div className="flex-1 ml-64 overflow-y-auto">
        <Header title="Menu Management" onRefresh={fetchData} />
        <main className="p-6 lg:p-8">
          {/* Header Section */}
          <div className="bg-white rounded-3xl p-6 mb-6 border border-orange-100 shadow-sm">
            <div className="flex flex-col lg:flex-row gap-4 items-start lg:items-center justify-between">
              <div className="flex-1 w-full lg:w-auto">
                <div className="relative">
                  <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400 text-lg" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-12 pr-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all bg-white text-gray-800 font-medium placeholder-gray-400"
                    placeholder="Search products by name or SKU..."
                  />
                  {search && (
                    <button
                      onClick={() => setSearch('')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-500"
                    >
                      <FiX />
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 w-full lg:w-auto">
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="flex-1 lg:flex-none px-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all bg-white text-gray-700 font-medium"
                >
                  <option value="">All Categories</option>
                  {cats.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
                <div className="flex bg-orange-50 rounded-xl p-1">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-white shadow-sm text-orange-600' : 'text-gray-400 hover:text-orange-600'}`}
                  >
                    <FiGrid className="text-lg" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white shadow-sm text-orange-600' : 'text-gray-400 hover:text-orange-600'}`}
                  >
                    <FiPackage className="text-lg" />
                  </button>
                </div>
                <button
                  onClick={() => {
                    setEditingProduct(null);
                    resetForm();
                    setModalOpen(true);
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200 flex items-center gap-2 whitespace-nowrap"
                >
                  <FiPlus className="text-lg" />
                  Add Product
                </button>
              </div>
            </div>
          </div>

          {/* Stats Bar */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-2xl p-4 border border-orange-100 shadow-sm">
              <p className="text-sm text-gray-400 font-medium">Total Products</p>
              <p className="text-2xl font-black text-gray-800">{prods.length}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-orange-100 shadow-sm">
              <p className="text-sm text-gray-400 font-medium">Categories</p>
              <p className="text-2xl font-black text-gray-800">{cats.length}</p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-orange-100 shadow-sm">
              <p className="text-sm text-gray-400 font-medium">Low Stock</p>
              <p className="text-2xl font-black text-red-500">
                {prods.filter(p => p.stock_quantity <= p.min_stock_alert).length}
              </p>
            </div>
            <div className="bg-white rounded-2xl p-4 border border-orange-100 shadow-sm">
              <p className="text-sm text-gray-400 font-medium">Active</p>
              <p className="text-2xl font-black text-green-500">
                {prods.filter(p => p.is_active).length}
              </p>
            </div>
          </div>

          {/* Product Grid */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProds.map((product) => (
                <div
                  key={product.id}
                  className="group bg-white rounded-2xl shadow-sm border border-orange-100 overflow-hidden hover:shadow-xl hover:shadow-orange-50 transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Image */}
                  <div className="relative overflow-hidden bg-gradient-to-br from-orange-100 to-amber-100">
                    {product.image_url ? (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-48 flex items-center justify-center">
                        <FiImage className="text-5xl text-orange-300" />
                      </div>
                    )}
                    {/* Stock Badge */}
                    <div className="absolute top-3 right-3">
                      <span
                        className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                          product.stock_quantity <= product.min_stock_alert
                            ? 'bg-red-500 text-white'
                            : product.stock_quantity === 0
                            ? 'bg-gray-500 text-white'
                            : 'bg-green-500 text-white'
                        }`}
                      >
                        {product.stock_quantity === 0 ? 'Out of Stock' : `${product.stock_quantity} in stock`}
                      </span>
                    </div>
                    {/* Active/Inactive Badge */}
                    {!product.is_active && (
                      <div className="absolute top-3 left-3 bg-gray-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                        Inactive
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <span
                          className="text-xs font-bold text-white px-2.5 py-1 rounded-full"
                          style={{ backgroundColor: product.category?.color || '#f97316' }}
                        >
                          {product.category?.name || 'Uncategorized'}
                        </span>
                        <h3 className="font-black text-gray-800 mt-2 text-lg group-hover:text-orange-600 transition-colors">
                          {product.name}
                        </h3>
                        <p className="text-sm text-gray-500 mt-1 line-clamp-2">
                          {product.description || 'No description'}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 mb-4">
                      <button
                        onClick={() => {
                          setEditingProduct(product);
                          setFormData({
                            name: product.name,
                            description: product.description || '',
                            price: product.price,
                            cost_price: product.cost_price || '',
                            stock_quantity: product.stock_quantity,
                            min_stock_alert: product.min_stock_alert,
                            category_id: product.category_id,
                            is_active: product.is_active,
                            image: null,
                            remove_image: false,
                          });
                          setImagePreview(product.image_url || null);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                          setModalOpen(true);
                        }}
                        className="flex-1 py-2 bg-orange-50 text-orange-600 rounded-xl text-sm font-semibold hover:bg-orange-100 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <FiEdit2 className="text-sm" /> Edit
                      </button>
                      <button
                        onClick={() => handleDeleteClick(product)}
                        className="flex-1 py-2 bg-red-50 text-red-500 rounded-xl text-sm font-semibold hover:bg-red-100 transition-colors flex items-center justify-center gap-1.5"
                      >
                        <FiTrash2 className="text-sm" /> Delete
                      </button>
                    </div>

                    {/* Price & Cost */}
                    <div className="pt-4 border-t border-orange-100 flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-black text-orange-600">
                          {formatCurrency(product.price)}
                        </p>
                        {product.cost_price > 0 && (
                          <p className="text-xs text-gray-400">
                            Cost: {formatCurrency(product.cost_price)}
                          </p>
                        )}
                      </div>
                      {product.cost_price > 0 && (
                        <div className="text-right">
                          <p className="text-sm font-bold text-green-600">
                            Margin: {((product.price - product.cost_price) / product.price * 100).toFixed(0)}%
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* List View */
            <div className="bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-orange-50/50">
                      <th className="text-left p-4 font-bold text-gray-700 text-sm">Product</th>
                      <th className="text-left p-4 font-bold text-gray-700 text-sm">Category</th>
                      <th className="text-left p-4 font-bold text-gray-700 text-sm">Price</th>
                      <th className="text-left p-4 font-bold text-gray-700 text-sm">Stock</th>
                      <th className="text-left p-4 font-bold text-gray-700 text-sm">Status</th>
                      <th className="text-right p-4 font-bold text-gray-700 text-sm">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProds.map((product) => (
                      <tr key={product.id} className="border-t border-orange-50 hover:bg-orange-50/30 transition-colors">
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-orange-100 overflow-hidden flex-shrink-0">
                              {product.image_url ? (
                                <img src={product.image_url} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <FiImage className="text-orange-400" />
                                </div>
                              )}
                            </div>
                            <div>
                              <p className="font-bold text-gray-800">{product.name}</p>
                              <p className="text-xs text-gray-400 line-clamp-1">{product.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span
                            className="text-xs font-bold text-white px-2.5 py-1 rounded-full"
                            style={{ backgroundColor: product.category?.color || '#f97316' }}
                          >
                            {product.category?.name}
                          </span>
                        </td>
                        <td className="p-4">
                          <p className="font-bold text-gray-800">{formatCurrency(product.price)}</p>
                          {product.cost_price > 0 && (
                            <p className="text-xs text-gray-400">Cost: {formatCurrency(product.cost_price)}</p>
                          )}
                        </td>
                        <td className="p-4">
                          <span className={`font-bold ${product.stock_quantity <= product.min_stock_alert ? 'text-red-500' : 'text-green-600'}`}>
                            {product.stock_quantity}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`text-xs font-bold px-2 py-1 rounded-full ${product.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                            {product.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditingProduct(product);
                                setFormData({
                                  name: product.name,
                                  description: product.description || '',
                                  price: product.price,
                                  cost_price: product.cost_price || '',
                                  stock_quantity: product.stock_quantity,
                                  min_stock_alert: product.min_stock_alert,
                                  category_id: product.category_id,
                                  is_active: product.is_active,
                                  image: null,
                                  remove_image: false,
                                });
                                setImagePreview(product.image_url || null);
                                setModalOpen(true);
                              }}
                              className="p-2 text-orange-500 hover:bg-orange-50 rounded-xl transition-colors"
                            >
                              <FiEdit2 />
                            </button>
                            <button
                              onClick={() => handleDeleteClick(product)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                            >
                              <FiTrash2 />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {filteredProds.length === 0 && (
            <div className="text-center py-16">
              <div className="w-24 h-24 rounded-3xl bg-orange-100 flex items-center justify-center mx-auto mb-4">
                <FiSearch className="text-4xl text-orange-400" />
              </div>
              <p className="text-gray-500 text-lg font-medium">No products found</p>
              <p className="text-gray-400 text-sm">Try adjusting your search or filters</p>
            </div>
          )}
        </main>
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingProduct(null);
          setImagePreview(null);
        }}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-5">
          {/* Image upload */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Product Image</label>
            <div className="flex items-center gap-4">
              <div className="w-32 h-32 border-2 border-dashed border-orange-200 rounded-2xl overflow-hidden flex items-center justify-center bg-orange-50/50 relative group">
                {imagePreview ? (
                  <>
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <FiX className="text-white text-2xl" />
                    </button>
                  </>
                ) : (
                  <FiImage className="text-4xl text-orange-300" />
                )}
              </div>
              <div className="flex-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-orange-50 text-orange-600 rounded-xl cursor-pointer hover:bg-orange-100 transition-colors font-semibold text-sm"
                >
                  <FiUpload /> Choose Image
                </label>
                {imagePreview && (
                  <button
                    type="button"
                    onClick={removeImage}
                    className="ml-2 px-4 py-2.5 text-red-500 hover:bg-red-50 rounded-xl transition-colors font-semibold text-sm"
                  >
                    Remove
                  </button>
                )}
                <p className="text-xs text-gray-400 mt-2">JPG, PNG, GIF · Max 2MB</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Product Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                placeholder="Enter product name"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Category *</label>
              <select
                value={formData.category_id}
                onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                className="w-full px-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-700 font-medium"
                required
              >
                <option value="">Select category</option>
                {cats.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows="3"
              className="w-full px-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
              placeholder="Describe the product..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Price (€) *</label>
              <div className="relative">
                <FiDollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                  placeholder="0.00"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Cost Price (€)</label>
              <div className="relative">
                <FiTag className="absolute left-4 top-1/2 -translate-y-1/2 text-orange-400" />
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.cost_price}
                  onChange={(e) => setFormData({ ...formData, cost_price: e.target.value })}
                  className="w-full pl-11 pr-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Stock Quantity</label>
              <input
                type="number"
                min="0"
                value={formData.stock_quantity}
                onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                className="w-full px-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-2">Alert Threshold</label>
              <input
                type="number"
                min="1"
                value={formData.min_stock_alert}
                onChange={(e) => setFormData({ ...formData, min_stock_alert: e.target.value })}
                className="w-full px-4 py-3 border-2 border-orange-100 rounded-2xl focus:outline-none focus:border-orange-400 transition-all text-gray-800 font-medium"
                placeholder="5"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.is_active}
                onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                className="w-5 h-5 rounded-lg border-2 border-orange-200 text-orange-500 focus:ring-orange-400"
              />
              <span className="text-sm font-bold text-gray-700">Active</span>
            </label>
          </div>

          <div className="flex gap-3 pt-4 border-t-2 border-orange-100">
            <button
              type="submit"
              className="flex-1 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-2xl font-bold hover:from-orange-600 hover:to-red-600 transition-all shadow-lg shadow-orange-200 flex items-center justify-center gap-2"
            >
              <FiSave className="text-lg" />
              {editingProduct ? 'Update Product' : 'Add Product'}
            </button>
            <button
              type="button"
              onClick={() => {
                setModalOpen(false);
                setEditingProduct(null);
                setImagePreview(null);
              }}
              className="px-6 py-3.5 border-2 border-orange-200 rounded-2xl font-semibold text-gray-600 hover:bg-orange-50 transition-all"
            >
              Cancel
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setProductToDelete(null);
        }}
        title="Confirm Deletion"
        size="sm"
      >
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-2xl bg-red-100 mb-5">
            <FiAlertTriangle className="h-10 w-10 text-red-500" />
          </div>
          <h3 className="text-xl font-black text-gray-800 mb-2">
            Delete this product?
          </h3>
          <p className="text-sm text-gray-500 mb-2">
            You are about to permanently delete
          </p>
          <p className="text-lg font-bold text-red-600 mb-6">
            "{productToDelete?.name}"
          </p>
          <p className="text-xs text-gray-400 mb-6">
            This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={() => {
                setDeleteModalOpen(false);
                setProductToDelete(null);
              }}
              className="flex-1 py-3 border-2 border-gray-200 rounded-xl font-semibold text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="flex-1 py-3 bg-red-500 text-white rounded-xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-200"
            >
              Delete Forever
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Menu;