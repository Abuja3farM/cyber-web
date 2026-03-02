import { useState, useEffect } from 'react';
import axios from 'axios';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';
import { 
  Users, Package, UserPlus, Plus, Trash2, Edit2, 
  Loader2, Check, X, Shield, Terminal, ChevronRight
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Textarea } from '../components/ui/textarea';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '../components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { Checkbox } from '../components/ui/checkbox';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminDashboard() {
  const { language, t } = useLanguage();
  const [users, setUsers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  
  // Dialogs
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  
  // Form States
  const [editingUser, setEditingUser] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  
  // Form Data
  const [userForm, setUserForm] = useState({
    username: '', email: '', password: '', role: 'user'
  });
  const [productForm, setProductForm] = useState({
    name: '', name_ar: '', description: '', description_ar: '',
    category: '', category_ar: '', download_url: '', image_url: '', version: '1.0'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, productsRes] = await Promise.all([
        axios.get(`${API}/admin/users`),
        axios.get(`${API}/admin/products`)
      ]);
      setUsers(usersRes.data);
      setProducts(productsRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast.error(t('error'));
    } finally {
      setLoading(false);
    }
  };

  // User CRUD
  const handleUserSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingUser) {
        await axios.put(`${API}/admin/users/${editingUser.id}`, userForm);
        toast.success(t('userUpdated'));
      } else {
        await axios.post(`${API}/admin/users`, userForm);
        toast.success(t('userCreated'));
      }
      setUserDialogOpen(false);
      resetUserForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || t('error'));
    }
  };

  const handleDeleteUser = async (userId) => {
    if (!window.confirm(t('confirm') + '?')) return;
    try {
      await axios.delete(`${API}/admin/users/${userId}`);
      toast.success(t('userDeleted'));
      fetchData();
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const resetUserForm = () => {
    setUserForm({ username: '', email: '', password: '', role: 'user' });
    setEditingUser(null);
  };

  // Product CRUD
  const handleProductSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await axios.put(`${API}/admin/products/${editingProduct.id}`, productForm);
        toast.success(t('productUpdated'));
      } else {
        await axios.post(`${API}/admin/products`, productForm);
        toast.success(t('productCreated'));
      }
      setProductDialogOpen(false);
      resetProductForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || t('error'));
    }
  };

  const handleDeleteProduct = async (productId) => {
    if (!window.confirm(t('confirm') + '?')) return;
    try {
      await axios.delete(`${API}/admin/products/${productId}`);
      toast.success(t('productDeleted'));
      fetchData();
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const resetProductForm = () => {
    setProductForm({
      name: '', name_ar: '', description: '', description_ar: '',
      category: '', category_ar: '', download_url: '', image_url: '', version: '1.0'
    });
    setEditingProduct(null);
  };

  // Assign Products
  const openAssignDialog = async (user) => {
    setSelectedUser(user);
    try {
      const response = await axios.get(`${API}/admin/user-products/${user.id}`);
      setSelectedProductIds(response.data.product_ids || []);
    } catch {
      setSelectedProductIds([]);
    }
    setAssignDialogOpen(true);
  };

  const handleAssignProducts = async () => {
    try {
      await axios.post(`${API}/admin/assign-products`, {
        user_id: selectedUser.id,
        product_ids: selectedProductIds
      });
      toast.success(t('productsAssigned'));
      setAssignDialogOpen(false);
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const toggleProductSelection = (productId) => {
    setSelectedProductIds(prev => 
      prev.includes(productId) 
        ? prev.filter(id => id !== productId)
        : [...prev, productId]
    );
  };

  const getName = (product) => language === 'ar' ? product.name_ar : product.name;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-[#00FF94] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050505]">
      <div className="noise-overlay" />
      <Header />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Stats Header */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-[#0A0A0A] border border-[#222222] p-6 cyber-card fade-in">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">
                  {t('totalUsers')}
                </p>
                <p className="text-3xl font-bold text-white">{users.length}</p>
              </div>
              <div className="w-12 h-12 bg-[#00FF94]/10 border border-[#00FF94]/20 flex items-center justify-center">
                <Users className="w-6 h-6 text-[#00FF94]" />
              </div>
            </div>
          </div>
          
          <div className="bg-[#0A0A0A] border border-[#222222] p-6 cyber-card fade-in stagger-1">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">
                  {t('totalProducts')}
                </p>
                <p className="text-3xl font-bold text-white">{products.length}</p>
              </div>
              <div className="w-12 h-12 bg-[#00F0FF]/10 border border-[#00F0FF]/20 flex items-center justify-center">
                <Package className="w-6 h-6 text-[#00F0FF]" />
              </div>
            </div>
          </div>

          <div className="bg-[#0A0A0A] border border-[#222222] p-6 cyber-card fade-in stagger-2">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">
                  {t('adminDashboard')}
                </p>
                <p className="text-lg font-bold text-[#00FF94]">SYSTEM ACTIVE</p>
              </div>
              <div className="w-12 h-12 bg-[#00FF94] flex items-center justify-center">
                <Shield className="w-6 h-6 text-black" />
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="fade-in stagger-3">
          <div className="flex items-center justify-between mb-6">
            <TabsList className="bg-[#0A0A0A] border border-[#222222] rounded-none p-1">
              <TabsTrigger 
                value="users" 
                className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-6"
                data-testid="users-tab"
              >
                <Users className="w-4 h-4 me-2" />
                {t('users')}
              </TabsTrigger>
              <TabsTrigger 
                value="products"
                className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-6"
                data-testid="products-tab"
              >
                <Package className="w-4 h-4 me-2" />
                {t('products')}
              </TabsTrigger>
            </TabsList>

            {activeTab === 'users' ? (
              <Button
                onClick={() => { resetUserForm(); setUserDialogOpen(true); }}
                className="cyber-btn-primary rounded-none h-10 px-6"
                data-testid="create-user-btn"
              >
                <UserPlus className="w-4 h-4 me-2" />
                {t('createUser')}
              </Button>
            ) : (
              <Button
                onClick={() => { resetProductForm(); setProductDialogOpen(true); }}
                className="cyber-btn-primary rounded-none h-10 px-6"
                data-testid="create-product-btn"
              >
                <Plus className="w-4 h-4 me-2" />
                {t('createProduct')}
              </Button>
            )}
          </div>

          {/* Users Tab */}
          <TabsContent value="users" className="mt-0">
            <div className="bg-[#0A0A0A] border border-[#222222]">
              <div className="grid grid-cols-12 gap-4 p-4 border-b border-[#222222] bg-[#111111]">
                <div className="col-span-3 text-xs font-mono text-gray-500 uppercase tracking-widest">
                  {t('username')}
                </div>
                <div className="col-span-3 text-xs font-mono text-gray-500 uppercase tracking-widest">
                  {t('email')}
                </div>
                <div className="col-span-2 text-xs font-mono text-gray-500 uppercase tracking-widest">
                  {t('role')}
                </div>
                <div className="col-span-4 text-xs font-mono text-gray-500 uppercase tracking-widest text-end">
                  Actions
                </div>
              </div>

              {users.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Users className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>{t('noData')}</p>
                </div>
              ) : (
                users.map((user) => (
                  <div 
                    key={user.id} 
                    className="grid grid-cols-12 gap-4 p-4 border-b border-[#222222] hover:bg-[#111111] transition-colors items-center"
                    data-testid={`user-row-${user.id}`}
                  >
                    <div className="col-span-3 font-mono text-white flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-[#00FF94]" />
                      {user.username}
                    </div>
                    <div className="col-span-3 text-gray-400 text-sm truncate">
                      {user.email}
                    </div>
                    <div className="col-span-2">
                      <span className={`px-2 py-1 text-xs font-mono uppercase ${
                        user.role === 'admin'
                          ? 'bg-[#00FF94]/10 text-[#00FF94] border border-[#00FF94]/20'
                          : 'bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20'
                      }`}>
                        {user.role}
                      </span>
                    </div>
                    <div className="col-span-4 flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openAssignDialog(user)}
                        className="text-[#00FF94] hover:bg-[#00FF94]/10 rounded-none h-8 px-3"
                        data-testid={`assign-products-btn-${user.id}`}
                      >
                        <Package className="w-4 h-4 me-1" />
                        {t('assignProducts')}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingUser(user);
                          setUserForm({
                            username: user.username,
                            email: user.email,
                            password: '',
                            role: user.role
                          });
                          setUserDialogOpen(true);
                        }}
                        className="text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none h-8 w-8 p-0"
                        data-testid={`edit-user-btn-${user.id}`}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteUser(user.id)}
                        className="text-gray-400 hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-none h-8 w-8 p-0"
                        data-testid={`delete-user-btn-${user.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.length === 0 ? (
                <div className="col-span-full bg-[#0A0A0A] border border-[#222222] p-8 text-center text-gray-500">
                  <Package className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>{t('noData')}</p>
                </div>
              ) : (
                products.map((product) => (
                  <div 
                    key={product.id}
                    className="bg-[#0A0A0A] border border-[#222222] p-4 cyber-card"
                    data-testid={`product-card-${product.id}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest">
                          {language === 'ar' ? product.category_ar : product.category}
                        </span>
                        <h3 className="text-white font-bold mt-1">{getName(product)}</h3>
                      </div>
                      {product.version && (
                        <span className="px-2 py-0.5 bg-[#1A1A1A] text-gray-500 font-mono text-xs">
                          v{product.version}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-gray-500 text-sm line-clamp-2 mb-4">
                      {language === 'ar' ? product.description_ar : product.description}
                    </p>

                    <div className="flex items-center gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setEditingProduct(product);
                          setProductForm({
                            name: product.name,
                            name_ar: product.name_ar,
                            description: product.description,
                            description_ar: product.description_ar,
                            category: product.category,
                            category_ar: product.category_ar,
                            download_url: product.download_url || '',
                            image_url: product.image_url || '',
                            version: product.version || '1.0'
                          });
                          setProductDialogOpen(true);
                        }}
                        className="flex-1 text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none h-8"
                        data-testid={`edit-product-btn-${product.id}`}
                      >
                        <Edit2 className="w-4 h-4 me-1" />
                        {t('edit')}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteProduct(product.id)}
                        className="text-gray-400 hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-none h-8 w-8 p-0"
                        data-testid={`delete-product-btn-${product.id}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* User Dialog */}
      <Dialog open={userDialogOpen} onOpenChange={setUserDialogOpen}>
        <DialogContent className="bg-[#0A0A0A] border border-[#222222] rounded-none max-w-md">
          <DialogHeader>
            <DialogTitle className="text-white font-bold flex items-center gap-2">
              <UserPlus className="w-5 h-5 text-[#00FF94]" />
              {editingUser ? t('edit') : t('createUser')}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleUserSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('username')}
              </label>
              <Input
                value={userForm.username}
                onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                className="cyber-input rounded-none"
                required
                data-testid="user-form-username"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('email')}
              </label>
              <Input
                type="email"
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                className="cyber-input rounded-none"
                required
                data-testid="user-form-email"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('password')} {editingUser && '(leave empty to keep)'}
              </label>
              <Input
                type="password"
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                className="cyber-input rounded-none"
                required={!editingUser}
                data-testid="user-form-password"
              />
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('role')}
              </label>
              <Select
                value={userForm.role}
                onValueChange={(value) => setUserForm({ ...userForm, role: value })}
              >
                <SelectTrigger className="cyber-input rounded-none" data-testid="user-form-role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-[#0A0A0A] border-[#222222] rounded-none">
                  <SelectItem value="user" className="hover:bg-[#1A1A1A]">{t('user')}</SelectItem>
                  <SelectItem value="admin" className="hover:bg-[#1A1A1A]">{t('admin')}</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setUserDialogOpen(false)}
                className="flex-1 cyber-btn-secondary rounded-none h-10"
              >
                {t('cancel')}
              </Button>
              <Button
                type="submit"
                className="flex-1 cyber-btn-primary rounded-none h-10"
                data-testid="user-form-submit"
              >
                {t('save')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Product Dialog */}
      <Dialog open={productDialogOpen} onOpenChange={setProductDialogOpen}>
        <DialogContent className="bg-[#0A0A0A] border border-[#222222] rounded-none max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white font-bold flex items-center gap-2">
              <Package className="w-5 h-5 text-[#00FF94]" />
              {editingProduct ? t('edit') : t('createProduct')}
            </DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleProductSubmit} className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  {t('productName')} (EN)
                </label>
                <Input
                  value={productForm.name}
                  onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                  className="cyber-input rounded-none"
                  required
                  data-testid="product-form-name"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  {t('productNameAr')}
                </label>
                <Input
                  value={productForm.name_ar}
                  onChange={(e) => setProductForm({ ...productForm, name_ar: e.target.value })}
                  className="cyber-input rounded-none"
                  dir="rtl"
                  required
                  data-testid="product-form-name-ar"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  {t('category')} (EN)
                </label>
                <Input
                  value={productForm.category}
                  onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                  className="cyber-input rounded-none"
                  placeholder="Penetration Testing"
                  required
                  data-testid="product-form-category"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  {t('categoryAr')}
                </label>
                <Input
                  value={productForm.category_ar}
                  onChange={(e) => setProductForm({ ...productForm, category_ar: e.target.value })}
                  className="cyber-input rounded-none"
                  dir="rtl"
                  placeholder="اختبار الاختراق"
                  required
                  data-testid="product-form-category-ar"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('description')} (EN)
              </label>
              <Textarea
                value={productForm.description}
                onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                className="cyber-input rounded-none min-h-[80px]"
                required
                data-testid="product-form-description"
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('descriptionAr')}
              </label>
              <Textarea
                value={productForm.description_ar}
                onChange={(e) => setProductForm({ ...productForm, description_ar: e.target.value })}
                className="cyber-input rounded-none min-h-[80px]"
                dir="rtl"
                required
                data-testid="product-form-description-ar"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  {t('downloadUrl')}
                </label>
                <Input
                  value={productForm.download_url}
                  onChange={(e) => setProductForm({ ...productForm, download_url: e.target.value })}
                  className="cyber-input rounded-none"
                  placeholder="https://..."
                  data-testid="product-form-download-url"
                />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                  {t('version')}
                </label>
                <Input
                  value={productForm.version}
                  onChange={(e) => setProductForm({ ...productForm, version: e.target.value })}
                  className="cyber-input rounded-none"
                  placeholder="1.0"
                  data-testid="product-form-version"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase tracking-widest">
                {t('imageUrl')}
              </label>
              <Input
                value={productForm.image_url}
                onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })}
                className="cyber-input rounded-none"
                placeholder="https://..."
                data-testid="product-form-image-url"
              />
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setProductDialogOpen(false)}
                className="flex-1 cyber-btn-secondary rounded-none h-10"
              >
                {t('cancel')}
              </Button>
              <Button
                type="submit"
                className="flex-1 cyber-btn-primary rounded-none h-10"
                data-testid="product-form-submit"
              >
                {t('save')}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Assign Products Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="bg-[#0A0A0A] border border-[#222222] rounded-none max-w-lg max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white font-bold flex items-center gap-2">
              <Package className="w-5 h-5 text-[#00FF94]" />
              {t('assignProducts')} - {selectedUser?.username}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-3 mt-4">
            {products.length === 0 ? (
              <p className="text-gray-500 text-center py-4">{t('noData')}</p>
            ) : (
              products.map((product) => (
                <div
                  key={product.id}
                  className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${
                    selectedProductIds.includes(product.id)
                      ? 'border-[#00FF94] bg-[#00FF94]/5'
                      : 'border-[#222222] hover:border-[#333333]'
                  }`}
                  onClick={() => toggleProductSelection(product.id)}
                  data-testid={`assign-product-${product.id}`}
                >
                  <Checkbox
                    checked={selectedProductIds.includes(product.id)}
                    className="border-[#333333] data-[state=checked]:bg-[#00FF94] data-[state=checked]:border-[#00FF94]"
                  />
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{getName(product)}</p>
                    <p className="text-gray-500 text-xs">
                      {language === 'ar' ? product.category_ar : product.category}
                    </p>
                  </div>
                  {selectedProductIds.includes(product.id) && (
                    <Check className="w-4 h-4 text-[#00FF94]" />
                  )}
                </div>
              ))
            )}
          </div>

          <div className="flex gap-3 pt-4 border-t border-[#222222] mt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setAssignDialogOpen(false)}
              className="flex-1 cyber-btn-secondary rounded-none h-10"
            >
              {t('cancel')}
            </Button>
            <Button
              onClick={handleAssignProducts}
              className="flex-1 cyber-btn-primary rounded-none h-10"
              data-testid="assign-products-submit"
            >
              <Check className="w-4 h-4 me-2" />
              {t('save')} ({selectedProductIds.length})
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
