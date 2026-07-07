import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Plus, 
  Search, 
  Edit2, 
  Trash2, 
  AlertTriangle, 
  X, 
  Tag, 
  Cpu, 
  Bookmark, 
  DollarSign, 
  Layers, 
  Boxes 
} from 'lucide-react';

export default function Inventory() {
  const { products, addProduct, updateProduct, deleteProduct } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('Laptops');
  const [brand, setBrand] = useState('');
  const [price, setPrice] = useState('');
  const [cost, setCost] = useState('');
  const [quantity, setQuantity] = useState('');
  const [minStockLevel, setMinStockLevel] = useState('5');
  const [supplier, setSupplier] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [description, setDescription] = useState('');

  const categories = [
    'Laptops',
    'Smartphones',
    'Headphones',
    'Smart Watches',
    'Keyboards',
    'Mouse',
    'Monitors',
    'Speakers'
  ];

  // Format currency
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(val || 0);
  };

  // Filter products by search and category
  const filteredProducts = products.filter((p) => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = 
      selectedCategory === 'All' || 
      p.category.toLowerCase() === selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });

  const openAddModal = () => {
    setModalMode('add');
    setSelectedProduct(null);
    setName('');
    setSku('');
    setCategory('Laptops');
    setBrand('');
    setPrice('');
    setCost('');
    setQuantity('');
    setMinStockLevel('5');
    setSupplier('');
    setImageUrl('');
    setDescription('');
    setShowModal(true);
  };

  const openEditModal = (product) => {
    setModalMode('edit');
    setSelectedProduct(product);
    setName(product.name);
    setSku(product.sku);
    setCategory(product.category);
    setBrand(product.brand);
    setPrice(product.price.toString());
    setCost(product.cost ? product.cost.toString() : '');
    setQuantity(product.quantity.toString());
    setMinStockLevel(product.minStockLevel ? product.minStockLevel.toString() : '5');
    setSupplier(product.supplier || '');
    setImageUrl(product.imageUrl || '');
    setDescription(product.description || '');
    setShowModal(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!name || !sku || !category || !brand || !price || !quantity) return;

    const payload = {
      name,
      sku,
      category,
      brand,
      price: parseFloat(price),
      cost: parseFloat(cost || 0),
      quantity: parseInt(quantity),
      minStockLevel: parseInt(minStockLevel || 5),
      supplier: supplier || 'General Supplier',
      imageUrl,
      description
    };

    if (modalMode === 'add') {
      const res = await addProduct(payload);
      if (res.success) setShowModal(false);
    } else {
      const res = await updateProduct(selectedProduct._id, payload);
      if (res.success) setShowModal(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this product? All audits for this SKU will be marked deleted.')) {
      await deleteProduct(id);
    }
  };

  // Helper to determine status and colors
  const getStatusBadge = (qty, min) => {
    const minLvl = min || 5;
    if (qty === 0) {
      return (
        <span className="px-2 py-0.5 rounded-md bg-red-500/10 border border-red-500/20 text-red-400 text-[10px] font-extrabold uppercase">
          Out of Stock
        </span>
      );
    }
    if (qty < minLvl) {
      return (
        <span className="px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-extrabold uppercase">
          Low Stock
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-extrabold uppercase">
        In Stock
      </span>
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex justify-between items-center max-sm:flex-col max-sm:items-start max-sm:gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">
            Electronics <span className="text-transparent bg-clip-text bg-gradient-to-r from-neonBlue to-neonPurple">Inventory</span>
          </h1>
          <p className="text-sm text-text-muted mt-1">Manage, audit, and restock consumer electronics</p>
        </div>
        <button 
          onClick={openAddModal}
          className="btn-primary"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Categories Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {['All', ...categories].map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex-shrink-0 border ${
              selectedCategory === cat
                ? 'bg-gradient-to-r from-neonBlue to-neonPurple border-neonPurple/20 text-white shadow-neonBlue'
                : 'bg-[#101622] hover:bg-[#162032] border-white/5 text-gray-400'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Control row */}
      <div className="glass-card rounded-2xl p-4 flex gap-4 items-center">
        <div className="relative flex-1">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3">
            <Search className="w-5 h-5 text-gray-500" />
          </span>
          <input
            type="text"
            placeholder="Search catalog by name, brand, SKU..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-[#080c14]/40 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-10 pr-4 text-white text-sm"
          />
        </div>
      </div>

      {/* Low stock general banner if any */}
      {products.filter((p) => p.quantity < p.minStockLevel).length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/20 p-4 rounded-xl flex items-center gap-3">
          <AlertTriangle className="text-amber-400 w-5 h-5 flex-shrink-0 animate-bounce" />
          <div className="text-xs font-semibold text-amber-200">
            System has identified <span className="font-extrabold text-amber-400">{products.filter((p) => p.quantity < p.minStockLevel).length} item(s)</span> with critically low quantities. Action recommended.
          </div>
        </div>
      )}

      {/* Products Catalog Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 text-[10px] uppercase font-bold tracking-widest text-text-muted">
                <th className="p-4">SKU / ID</th>
                <th className="p-4">Item Name</th>
                <th className="p-4">Category</th>
                <th className="p-4">Brand</th>
                <th className="p-4">Retail Price</th>
                <th className="p-4">Valuation</th>
                <th className="p-4">Quantity</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredProducts.length > 0 ? (
                filteredProducts.map((p) => (
                  <tr key={p._id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="p-4">
                      <div className="flex flex-col">
                        <span className="font-mono text-xs font-bold text-white group-hover:text-neonBlue transition-colors">{p.sku}</span>
                        <span className="font-mono text-[9px] text-text-muted">#{p._id.substring(0, 8)}</span>
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {p.imageUrl ? (
                          <img 
                            src={p.imageUrl} 
                            alt={p.name} 
                            className="w-8 h-8 rounded-lg bg-cover bg-center border border-white/5 object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-white/[0.03] border border-white/5 flex items-center justify-center">
                            <Cpu size={12} className="text-text-muted" />
                          </div>
                        )}
                        <span className="font-semibold text-white truncate max-w-xs">{p.name}</span>
                      </div>
                    </td>
                    <td className="p-4 text-text-secondary">{p.category}</td>
                    <td className="p-4 text-text-secondary font-medium">{p.brand}</td>
                    <td className="p-4 font-mono font-bold text-white">{formatCurrency(p.price)}</td>
                    <td className="p-4 font-mono text-text-muted">{formatCurrency(p.cost * p.quantity)}</td>
                    <td className="p-4 font-mono text-white font-semibold">{p.quantity} units</td>
                    <td className="p-4">{getStatusBadge(p.quantity, p.minStockLevel)}</td>
                    <td className="p-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => openEditModal(p)}
                          title="Modify Spec/Restock"
                          className="p-2 rounded-lg bg-neonPurple/10 hover:bg-neonPurple/20 text-neonPurple border border-neonPurple/20 hover:border-neonPurple/40 transition-all duration-200"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(p._id)}
                          title="Remove Product"
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 hover:border-red-500/40 transition-all duration-200"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="p-8 text-center text-text-muted text-xs">
                    No products matching search parameters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Product Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-[#080c14]/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#101622] border border-white/10 rounded-2xl shadow-2xl p-6 relative animate-fade-in max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold text-white mb-6">
              {modalMode === 'add' ? 'Ingest New Hardware SKU' : 'Modify Hardware Specs'}
            </h2>
            
            <form onSubmit={handleFormSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Product Name</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <Bookmark size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. MacBook Pro"
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">SKU / Code</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <Cpu size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="text"
                      required
                      disabled={modalMode === 'edit'}
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="e.g. LP-MBP16"
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm disabled:opacity-50"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Category</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <Layers size={16} className="text-gray-500" />
                    </span>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm appearance-none"
                    >
                      {categories.map((cat) => (
                        <option key={cat} value={cat} className="bg-darkSurface">{cat}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Brand</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <Tag size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="text"
                      required
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      placeholder="e.g. Apple"
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Retail Selling Price ($)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <DollarSign size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 1199.00"
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Supplier Cost ($)</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <DollarSign size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="number"
                      step="0.01"
                      value={cost}
                      onChange={(e) => setCost(e.target.value)}
                      placeholder="e.g. 800.00"
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Stock Quantity</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <Boxes size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="number"
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 10"
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Min Stock Alert Level</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3">
                      <AlertTriangle size={16} className="text-gray-500" />
                    </span>
                    <input
                      type="number"
                      value={minStockLevel}
                      onChange={(e) => setMinStockLevel(e.target.value)}
                      placeholder="5"
                      className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 pl-9 pr-4 text-white text-sm"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 max-sm:grid-cols-1">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Supplier Name</label>
                  <input
                    type="text"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    placeholder="Apple Store Distribution"
                    className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 px-4 text-white text-sm"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Product Image URL</label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                    className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 px-4 text-white text-sm"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter specifications..."
                  rows="3"
                  className="w-full bg-[#121a2c]/60 border border-white/5 focus:border-neonPurple/50 rounded-xl py-2.5 px-4 text-white text-sm"
                />
              </div>

              <button
                type="submit"
                className="w-full mt-2 bg-gradient-to-r from-neonBlue to-neonPurple text-white py-2.5 rounded-xl font-bold text-sm tracking-wide shadow-neonBlue transition-all duration-300 animate-pulse"
              >
                {modalMode === 'add' ? 'Ingest SKU' : 'Commit Speclist Modifications'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
