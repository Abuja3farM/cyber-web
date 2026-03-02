import { useState, useEffect } from 'react';
import axios from 'axios';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';
import { 
  Users, Package, UserPlus, Plus, Trash2, Edit2, 
  Loader2, Check, X, Shield, Terminal, 
  BookOpen, FileText, Activity, Inbox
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
  const [courses, setCourses] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [accessRequests, setAccessRequests] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('users');
  
  // Dialogs
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [productDialogOpen, setProductDialogOpen] = useState(false);
  const [courseDialogOpen, setCourseDialogOpen] = useState(false);
  const [blogDialogOpen, setBlogDialogOpen] = useState(false);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  
  // Form States
  const [editingUser, setEditingUser] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);
  const [editingBlog, setEditingBlog] = useState(null);
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  
  // Form Data
  const [userForm, setUserForm] = useState({ username: '', email: '', password: '', role: 'user' });
  const [productForm, setProductForm] = useState({
    name: '', name_ar: '', description: '', description_ar: '',
    category: '', category_ar: '', download_url: '', image_url: '', version: '1.0'
  });
  const [courseForm, setCourseForm] = useState({
    title: '', title_ar: '', description: '', description_ar: '',
    content: '', content_ar: '', category: '', category_ar: '',
    image_url: '', video_url: '', duration: '', level: 'beginner'
  });
  const [blogForm, setBlogForm] = useState({
    title: '', title_ar: '', summary: '', summary_ar: '',
    content: '', content_ar: '', category: '', category_ar: '',
    image_url: '', tags: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [usersRes, productsRes, coursesRes, blogRes, requestsRes, logsRes] = await Promise.all([
        axios.get(`${API}/admin/users`),
        axios.get(`${API}/admin/products`),
        axios.get(`${API}/admin/courses`),
        axios.get(`${API}/admin/blog`),
        axios.get(`${API}/admin/access-requests`),
        axios.get(`${API}/admin/activity-logs?limit=50`)
      ]);
      setUsers(usersRes.data);
      setProducts(productsRes.data);
      setCourses(coursesRes.data);
      setBlogPosts(blogRes.data);
      setAccessRequests(requestsRes.data);
      setActivityLogs(logsRes.data);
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

  // Course CRUD
  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingCourse) {
        await axios.put(`${API}/admin/courses/${editingCourse.id}`, courseForm);
        toast.success(t('success'));
      } else {
        await axios.post(`${API}/admin/courses`, courseForm);
        toast.success(t('success'));
      }
      setCourseDialogOpen(false);
      resetCourseForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || t('error'));
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (!window.confirm(t('confirm') + '?')) return;
    try {
      await axios.delete(`${API}/admin/courses/${courseId}`);
      toast.success(t('success'));
      fetchData();
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const resetCourseForm = () => {
    setCourseForm({
      title: '', title_ar: '', description: '', description_ar: '',
      content: '', content_ar: '', category: '', category_ar: '',
      image_url: '', video_url: '', duration: '', level: 'beginner'
    });
    setEditingCourse(null);
  };

  // Blog CRUD
  const handleBlogSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = { ...blogForm, tags: blogForm.tags.split(',').map(t => t.trim()).filter(t => t) };
      if (editingBlog) {
        await axios.put(`${API}/admin/blog/${editingBlog.id}`, data);
        toast.success(t('success'));
      } else {
        await axios.post(`${API}/admin/blog`, data);
        toast.success(t('success'));
      }
      setBlogDialogOpen(false);
      resetBlogForm();
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || t('error'));
    }
  };

  const handleDeleteBlog = async (postId) => {
    if (!window.confirm(t('confirm') + '?')) return;
    try {
      await axios.delete(`${API}/admin/blog/${postId}`);
      toast.success(t('success'));
      fetchData();
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const resetBlogForm = () => {
    setBlogForm({
      title: '', title_ar: '', summary: '', summary_ar: '',
      content: '', content_ar: '', category: '', category_ar: '',
      image_url: '', tags: ''
    });
    setEditingBlog(null);
  };

  // Access Requests
  const handleApproveRequest = async (requestId) => {
    try {
      await axios.put(`${API}/admin/access-requests/${requestId}/approve`);
      toast.success(t('approved'));
      fetchData();
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleRejectRequest = async (requestId) => {
    try {
      await axios.put(`${API}/admin/access-requests/${requestId}/reject`);
      toast.success(t('rejected'));
      fetchData();
    } catch (error) {
      toast.error(t('error'));
    }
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
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const getName = (item) => language === 'ar' ? (item.name_ar || item.title_ar) : (item.name || item.title);
  const pendingRequests = accessRequests.filter(r => r.status === 'pending');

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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-[#0A0A0A] border border-[#222222] p-4 cyber-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">{t('totalUsers')}</p>
                <p className="text-2xl font-bold text-white">{users.length}</p>
              </div>
              <Users className="w-8 h-8 text-[#00FF94]" />
            </div>
          </div>
          
          <div className="bg-[#0A0A0A] border border-[#222222] p-4 cyber-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">{t('totalProducts')}</p>
                <p className="text-2xl font-bold text-white">{products.length}</p>
              </div>
              <Package className="w-8 h-8 text-[#00F0FF]" />
            </div>
          </div>

          <div className="bg-[#0A0A0A] border border-[#222222] p-4 cyber-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">{t('courses')}</p>
                <p className="text-2xl font-bold text-white">{courses.length}</p>
              </div>
              <BookOpen className="w-8 h-8 text-yellow-400" />
            </div>
          </div>

          <div className="bg-[#0A0A0A] border border-[#222222] p-4 cyber-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-mono text-gray-500 uppercase tracking-widest mb-1">{t('accessRequests')}</p>
                <p className="text-2xl font-bold text-white">{pendingRequests.length}</p>
              </div>
              <Inbox className="w-8 h-8 text-orange-400" />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <TabsList className="bg-[#0A0A0A] border border-[#222222] rounded-none p-1 flex-wrap">
              <TabsTrigger value="users" className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-3" data-testid="users-tab">
                <Users className="w-4 h-4 me-1" /> {t('users')}
              </TabsTrigger>
              <TabsTrigger value="products" className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-3" data-testid="products-tab">
                <Package className="w-4 h-4 me-1" /> {t('products')}
              </TabsTrigger>
              <TabsTrigger value="courses" className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-3" data-testid="courses-tab">
                <BookOpen className="w-4 h-4 me-1" /> {t('courses')}
              </TabsTrigger>
              <TabsTrigger value="blog" className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-3" data-testid="blog-tab">
                <FileText className="w-4 h-4 me-1" /> {t('blog')}
              </TabsTrigger>
              <TabsTrigger value="requests" className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-3 relative" data-testid="requests-tab">
                <Inbox className="w-4 h-4 me-1" /> {t('accessRequests')}
                {pendingRequests.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-orange-500 text-white text-[10px] flex items-center justify-center">
                    {pendingRequests.length}
                  </span>
                )}
              </TabsTrigger>
              <TabsTrigger value="logs" className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-3" data-testid="logs-tab">
                <Activity className="w-4 h-4 me-1" /> {t('activityLogs')}
              </TabsTrigger>
            </TabsList>

            <div className="flex gap-2">
              {activeTab === 'users' && (
                <Button onClick={() => { resetUserForm(); setUserDialogOpen(true); }} className="cyber-btn-primary rounded-none h-9 px-4" data-testid="create-user-btn">
                  <UserPlus className="w-4 h-4 me-1" /> {t('createUser')}
                </Button>
              )}
              {activeTab === 'products' && (
                <Button onClick={() => { resetProductForm(); setProductDialogOpen(true); }} className="cyber-btn-primary rounded-none h-9 px-4" data-testid="create-product-btn">
                  <Plus className="w-4 h-4 me-1" /> {t('createProduct')}
                </Button>
              )}
              {activeTab === 'courses' && (
                <Button onClick={() => { resetCourseForm(); setCourseDialogOpen(true); }} className="cyber-btn-primary rounded-none h-9 px-4" data-testid="create-course-btn">
                  <Plus className="w-4 h-4 me-1" /> {t('createCourse')}
                </Button>
              )}
              {activeTab === 'blog' && (
                <Button onClick={() => { resetBlogForm(); setBlogDialogOpen(true); }} className="cyber-btn-primary rounded-none h-9 px-4" data-testid="create-post-btn">
                  <Plus className="w-4 h-4 me-1" /> {t('createPost')}
                </Button>
              )}
            </div>
          </div>

          {/* Users Tab */}
          <TabsContent value="users" className="mt-0">
            <div className="bg-[#0A0A0A] border border-[#222222] overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#222222] bg-[#111111]">
                    <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">{t('username')}</th>
                    <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">{t('email')}</th>
                    <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">{t('role')}</th>
                    <th className="text-end p-4 text-xs font-mono text-gray-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.id} className="border-b border-[#222222] hover:bg-[#111111]">
                      <td className="p-4 font-mono text-white flex items-center gap-2">
                        <Terminal className="w-4 h-4 text-[#00FF94]" /> {user.username}
                      </td>
                      <td className="p-4 text-gray-400 text-sm">{user.email}</td>
                      <td className="p-4">
                        <span className={`px-2 py-1 text-xs font-mono uppercase ${user.role === 'admin' ? 'bg-[#00FF94]/10 text-[#00FF94] border border-[#00FF94]/20' : 'bg-[#00F0FF]/10 text-[#00F0FF] border border-[#00F0FF]/20'}`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="sm" onClick={() => openAssignDialog(user)} className="text-[#00FF94] hover:bg-[#00FF94]/10 rounded-none h-8 px-2">
                            <Package className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { setEditingUser(user); setUserForm({ username: user.username, email: user.email, password: '', role: user.role }); setUserDialogOpen(true); }} className="text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none h-8 w-8 p-0">
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteUser(user.id)} className="text-gray-400 hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-none h-8 w-8 p-0">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {products.map((product) => (
                <div key={product.id} className="bg-[#0A0A0A] border border-[#222222] p-4 cyber-card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest">{language === 'ar' ? product.category_ar : product.category}</span>
                      <h3 className="text-white font-bold mt-1">{getName(product)}</h3>
                    </div>
                    {product.version && <span className="px-2 py-0.5 bg-[#1A1A1A] text-gray-500 font-mono text-xs">v{product.version}</span>}
                  </div>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4">{language === 'ar' ? product.description_ar : product.description}</p>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => { setEditingProduct(product); setProductForm({ ...product, download_url: product.download_url || '', image_url: product.image_url || '' }); setProductDialogOpen(true); }} className="flex-1 text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none h-8">
                      <Edit2 className="w-4 h-4 me-1" /> {t('edit')}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteProduct(product.id)} className="text-gray-400 hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-none h-8 w-8 p-0">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {courses.map((course) => (
                <div key={course.id} className="bg-[#0A0A0A] border border-[#222222] p-4 cyber-card">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest">{language === 'ar' ? course.category_ar : course.category}</span>
                      <h3 className="text-white font-bold mt-1">{getName(course)}</h3>
                    </div>
                    <span className={`px-2 py-0.5 text-xs font-mono ${course.level === 'beginner' ? 'text-green-400' : course.level === 'intermediate' ? 'text-yellow-400' : 'text-red-400'}`}>{course.level}</span>
                  </div>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4">{language === 'ar' ? course.description_ar : course.description}</p>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => { setEditingCourse(course); setCourseForm({ ...course, video_url: course.video_url || '', image_url: course.image_url || '', duration: course.duration || '' }); setCourseDialogOpen(true); }} className="flex-1 text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none h-8">
                      <Edit2 className="w-4 h-4 me-1" /> {t('edit')}
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteCourse(course.id)} className="text-gray-400 hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-none h-8 w-8 p-0">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Blog Tab */}
          <TabsContent value="blog" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {blogPosts.map((post) => (
                <div key={post.id} className="bg-[#0A0A0A] border border-[#222222] p-4 cyber-card">
                  <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest">{language === 'ar' ? post.category_ar : post.category}</span>
                  <h3 className="text-white font-bold mt-1 mb-2">{getName(post)}</h3>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-4">{language === 'ar' ? post.summary_ar : post.summary}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-600 font-mono">{post.author}</span>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="sm" onClick={() => { setEditingBlog(post); setBlogForm({ ...post, tags: post.tags?.join(', ') || '', image_url: post.image_url || '' }); setBlogDialogOpen(true); }} className="text-gray-400 hover:text-white hover:bg-[#1A1A1A] rounded-none h-8 px-2">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDeleteBlog(post.id)} className="text-gray-400 hover:text-[#FF3B30] hover:bg-[#FF3B30]/10 rounded-none h-8 w-8 p-0">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Access Requests Tab */}
          <TabsContent value="requests" className="mt-0">
            <div className="bg-[#0A0A0A] border border-[#222222]">
              {accessRequests.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Inbox className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>{t('noData')}</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#222222] bg-[#111111]">
                      <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">{t('username')}</th>
                      <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">{t('products')}</th>
                      <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">Status</th>
                      <th className="text-end p-4 text-xs font-mono text-gray-500 uppercase">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {accessRequests.map((request) => (
                      <tr key={request.id} className="border-b border-[#222222] hover:bg-[#111111]">
                        <td className="p-4 font-mono text-white">{request.username}</td>
                        <td className="p-4 text-gray-400 text-sm">{request.product_name}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 text-xs font-mono uppercase ${request.status === 'pending' ? 'bg-orange-500/10 text-orange-400 border border-orange-500/20' : request.status === 'approved' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-red-500/10 text-red-400 border border-red-500/20'}`}>
                            {request.status}
                          </span>
                        </td>
                        <td className="p-4">
                          {request.status === 'pending' && (
                            <div className="flex items-center justify-end gap-2">
                              <Button size="sm" onClick={() => handleApproveRequest(request.id)} className="bg-green-600 hover:bg-green-700 text-white rounded-none h-8 px-3">
                                <Check className="w-4 h-4 me-1" /> {t('approve')}
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => handleRejectRequest(request.id)} className="text-red-400 hover:bg-red-500/10 rounded-none h-8 px-3">
                                <X className="w-4 h-4 me-1" /> {t('reject')}
                              </Button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </TabsContent>

          {/* Activity Logs Tab */}
          <TabsContent value="logs" className="mt-0">
            <div className="bg-[#0A0A0A] border border-[#222222]">
              {activityLogs.length === 0 ? (
                <div className="p-8 text-center text-gray-500">
                  <Activity className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>{t('noData')}</p>
                </div>
              ) : (
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-[#222222] bg-[#111111]">
                      <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">{t('timestamp')}</th>
                      <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">{t('username')}</th>
                      <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">{t('action')}</th>
                      <th className="text-start p-4 text-xs font-mono text-gray-500 uppercase">{t('details')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {activityLogs.map((log) => (
                      <tr key={log.id} className="border-b border-[#222222] hover:bg-[#111111]">
                        <td className="p-4 text-gray-500 text-xs font-mono">{new Date(log.created_at).toLocaleString()}</td>
                        <td className="p-4 text-white font-mono text-sm">{log.username}</td>
                        <td className="p-4">
                          <span className="px-2 py-1 bg-[#1A1A1A] text-[#00FF94] text-xs font-mono">{log.action}</span>
                        </td>
                        <td className="p-4 text-gray-400 text-sm">{log.details}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
              <label className="text-xs font-mono text-gray-400 uppercase">{t('username')}</label>
              <Input value={userForm.username} onChange={(e) => setUserForm({ ...userForm, username: e.target.value })} className="cyber-input rounded-none" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('email')}</label>
              <Input type="email" value={userForm.email} onChange={(e) => setUserForm({ ...userForm, email: e.target.value })} className="cyber-input rounded-none" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('password')} {editingUser && '(leave empty to keep)'}</label>
              <Input type="password" value={userForm.password} onChange={(e) => setUserForm({ ...userForm, password: e.target.value })} className="cyber-input rounded-none" required={!editingUser} />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('role')}</label>
              <Select value={userForm.role} onValueChange={(value) => setUserForm({ ...userForm, role: value })}>
                <SelectTrigger className="cyber-input rounded-none"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-[#0A0A0A] border-[#222222] rounded-none">
                  <SelectItem value="user">{t('user')}</SelectItem>
                  <SelectItem value="admin">{t('admin')}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => setUserDialogOpen(false)} className="flex-1 cyber-btn-secondary rounded-none h-10">{t('cancel')}</Button>
              <Button type="submit" className="flex-1 cyber-btn-primary rounded-none h-10">{t('save')}</Button>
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
                <label className="text-xs font-mono text-gray-400 uppercase">{t('productName')} (EN)</label>
                <Input value={productForm.name} onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} className="cyber-input rounded-none" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('productNameAr')}</label>
                <Input value={productForm.name_ar} onChange={(e) => setProductForm({ ...productForm, name_ar: e.target.value })} className="cyber-input rounded-none" dir="rtl" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('category')} (EN)</label>
                <Input value={productForm.category} onChange={(e) => setProductForm({ ...productForm, category: e.target.value })} className="cyber-input rounded-none" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('categoryAr')}</label>
                <Input value={productForm.category_ar} onChange={(e) => setProductForm({ ...productForm, category_ar: e.target.value })} className="cyber-input rounded-none" dir="rtl" required />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('description')} (EN)</label>
              <Textarea value={productForm.description} onChange={(e) => setProductForm({ ...productForm, description: e.target.value })} className="cyber-input rounded-none min-h-[80px]" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('descriptionAr')}</label>
              <Textarea value={productForm.description_ar} onChange={(e) => setProductForm({ ...productForm, description_ar: e.target.value })} className="cyber-input rounded-none min-h-[80px]" dir="rtl" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('downloadUrl')}</label>
                <Input value={productForm.download_url} onChange={(e) => setProductForm({ ...productForm, download_url: e.target.value })} className="cyber-input rounded-none" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('version')}</label>
                <Input value={productForm.version} onChange={(e) => setProductForm({ ...productForm, version: e.target.value })} className="cyber-input rounded-none" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('imageUrl')}</label>
              <Input value={productForm.image_url} onChange={(e) => setProductForm({ ...productForm, image_url: e.target.value })} className="cyber-input rounded-none" />
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => setProductDialogOpen(false)} className="flex-1 cyber-btn-secondary rounded-none h-10">{t('cancel')}</Button>
              <Button type="submit" className="flex-1 cyber-btn-primary rounded-none h-10">{t('save')}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Course Dialog */}
      <Dialog open={courseDialogOpen} onOpenChange={setCourseDialogOpen}>
        <DialogContent className="bg-[#0A0A0A] border border-[#222222] rounded-none max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white font-bold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#00FF94]" />
              {editingCourse ? t('edit') : t('createCourse')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleCourseSubmit} className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('courseTitle')} (EN)</label>
                <Input value={courseForm.title} onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })} className="cyber-input rounded-none" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('courseTitleAr')}</label>
                <Input value={courseForm.title_ar} onChange={(e) => setCourseForm({ ...courseForm, title_ar: e.target.value })} className="cyber-input rounded-none" dir="rtl" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('category')} (EN)</label>
                <Input value={courseForm.category} onChange={(e) => setCourseForm({ ...courseForm, category: e.target.value })} className="cyber-input rounded-none" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('categoryAr')}</label>
                <Input value={courseForm.category_ar} onChange={(e) => setCourseForm({ ...courseForm, category_ar: e.target.value })} className="cyber-input rounded-none" dir="rtl" required />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('description')} (EN)</label>
              <Textarea value={courseForm.description} onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })} className="cyber-input rounded-none min-h-[60px]" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('descriptionAr')}</label>
              <Textarea value={courseForm.description_ar} onChange={(e) => setCourseForm({ ...courseForm, description_ar: e.target.value })} className="cyber-input rounded-none min-h-[60px]" dir="rtl" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('content')} (EN)</label>
              <Textarea value={courseForm.content} onChange={(e) => setCourseForm({ ...courseForm, content: e.target.value })} className="cyber-input rounded-none min-h-[100px]" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('contentAr')}</label>
              <Textarea value={courseForm.content_ar} onChange={(e) => setCourseForm({ ...courseForm, content_ar: e.target.value })} className="cyber-input rounded-none min-h-[100px]" dir="rtl" required />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('level')}</label>
                <Select value={courseForm.level} onValueChange={(value) => setCourseForm({ ...courseForm, level: value })}>
                  <SelectTrigger className="cyber-input rounded-none"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-[#0A0A0A] border-[#222222] rounded-none">
                    <SelectItem value="beginner">{t('beginner')}</SelectItem>
                    <SelectItem value="intermediate">{t('intermediate')}</SelectItem>
                    <SelectItem value="advanced">{t('advanced')}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('duration')}</label>
                <Input value={courseForm.duration} onChange={(e) => setCourseForm({ ...courseForm, duration: e.target.value })} className="cyber-input rounded-none" placeholder="2h 30m" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('videoUrl')}</label>
                <Input value={courseForm.video_url} onChange={(e) => setCourseForm({ ...courseForm, video_url: e.target.value })} className="cyber-input rounded-none" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('imageUrl')}</label>
              <Input value={courseForm.image_url} onChange={(e) => setCourseForm({ ...courseForm, image_url: e.target.value })} className="cyber-input rounded-none" />
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => setCourseDialogOpen(false)} className="flex-1 cyber-btn-secondary rounded-none h-10">{t('cancel')}</Button>
              <Button type="submit" className="flex-1 cyber-btn-primary rounded-none h-10">{t('save')}</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Blog Dialog */}
      <Dialog open={blogDialogOpen} onOpenChange={setBlogDialogOpen}>
        <DialogContent className="bg-[#0A0A0A] border border-[#222222] rounded-none max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-white font-bold flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#00FF94]" />
              {editingBlog ? t('edit') : t('createPost')}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleBlogSubmit} className="space-y-4 mt-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('postTitle')} (EN)</label>
                <Input value={blogForm.title} onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })} className="cyber-input rounded-none" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('postTitleAr')}</label>
                <Input value={blogForm.title_ar} onChange={(e) => setBlogForm({ ...blogForm, title_ar: e.target.value })} className="cyber-input rounded-none" dir="rtl" required />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('category')} (EN)</label>
                <Input value={blogForm.category} onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })} className="cyber-input rounded-none" required />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('categoryAr')}</label>
                <Input value={blogForm.category_ar} onChange={(e) => setBlogForm({ ...blogForm, category_ar: e.target.value })} className="cyber-input rounded-none" dir="rtl" required />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('summary')} (EN)</label>
              <Textarea value={blogForm.summary} onChange={(e) => setBlogForm({ ...blogForm, summary: e.target.value })} className="cyber-input rounded-none min-h-[60px]" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('summaryAr')}</label>
              <Textarea value={blogForm.summary_ar} onChange={(e) => setBlogForm({ ...blogForm, summary_ar: e.target.value })} className="cyber-input rounded-none min-h-[60px]" dir="rtl" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('content')} (EN)</label>
              <Textarea value={blogForm.content} onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })} className="cyber-input rounded-none min-h-[100px]" required />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-mono text-gray-400 uppercase">{t('contentAr')}</label>
              <Textarea value={blogForm.content_ar} onChange={(e) => setBlogForm({ ...blogForm, content_ar: e.target.value })} className="cyber-input rounded-none min-h-[100px]" dir="rtl" required />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('tags')} (comma separated)</label>
                <Input value={blogForm.tags} onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })} className="cyber-input rounded-none" placeholder="security, hacking, tools" />
              </div>
              <div className="space-y-2">
                <label className="text-xs font-mono text-gray-400 uppercase">{t('imageUrl')}</label>
                <Input value={blogForm.image_url} onChange={(e) => setBlogForm({ ...blogForm, image_url: e.target.value })} className="cyber-input rounded-none" />
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <Button type="button" variant="ghost" onClick={() => setBlogDialogOpen(false)} className="flex-1 cyber-btn-secondary rounded-none h-10">{t('cancel')}</Button>
              <Button type="submit" className="flex-1 cyber-btn-primary rounded-none h-10">{t('save')}</Button>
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
                  className={`flex items-center gap-3 p-3 border cursor-pointer transition-colors ${selectedProductIds.includes(product.id) ? 'border-[#00FF94] bg-[#00FF94]/5' : 'border-[#222222] hover:border-[#333333]'}`}
                  onClick={() => toggleProductSelection(product.id)}
                >
                  <Checkbox checked={selectedProductIds.includes(product.id)} className="border-[#333333] data-[state=checked]:bg-[#00FF94] data-[state=checked]:border-[#00FF94]" />
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{getName(product)}</p>
                    <p className="text-gray-500 text-xs">{language === 'ar' ? product.category_ar : product.category}</p>
                  </div>
                  {selectedProductIds.includes(product.id) && <Check className="w-4 h-4 text-[#00FF94]" />}
                </div>
              ))
            )}
          </div>
          <div className="flex gap-3 pt-4 border-t border-[#222222] mt-4">
            <Button type="button" variant="ghost" onClick={() => setAssignDialogOpen(false)} className="flex-1 cyber-btn-secondary rounded-none h-10">{t('cancel')}</Button>
            <Button onClick={handleAssignProducts} className="flex-1 cyber-btn-primary rounded-none h-10">
              <Check className="w-4 h-4 me-2" /> {t('save')} ({selectedProductIds.length})
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
