import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';
import { 
  Shield, Download, ExternalLink, Package, 
  Loader2, Terminal, Search, Filter, Send,
  BookOpen, FileText, ChevronRight
} from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function UserDashboard() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [products, setProducts] = useState([]);
  const [catalog, setCatalog] = useState([]);
  const [courses, setCourses] = useState([]);
  const [blogPosts, setBlogPosts] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('mytools');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [productsRes, catalogRes, coursesRes, blogRes, requestsRes, categoriesRes] = await Promise.all([
        axios.get(`${API}/user/products`),
        axios.get(`${API}/products/catalog`),
        axios.get(`${API}/courses`),
        axios.get(`${API}/blog`),
        axios.get(`${API}/access-requests/my`),
        axios.get(`${API}/categories`).catch(() => ({ data: [] }))
      ]);
      setProducts(productsRes.data);
      setCatalog(catalogRes.data);
      setCourses(coursesRes.data);
      setBlogPosts(blogRes.data);
      setMyRequests(requestsRes.data);
      setCategories(categoriesRes.data);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const requestAccess = async (productId) => {
    try {
      await axios.post(`${API}/access-requests`, { product_id: productId });
      toast.success(t('requestSent'));
      fetchData();
    } catch (error) {
      toast.error(error.response?.data?.detail || t('error'));
    }
  };

  const hasAccess = (productId) => products.some(p => p.id === productId);
  const hasPendingRequest = (productId) => myRequests.some(r => r.product_id === productId && r.status === 'pending');

  const getName = (item) => language === 'ar' ? (item.name_ar || item.title_ar) : (item.name || item.title);
  const getDescription = (item) => language === 'ar' ? (item.description_ar || item.summary_ar) : (item.description || item.summary);
  const getCategory = (item) => language === 'ar' ? item.category_ar : item.category;

  const filteredProducts = products.filter(p => {
    const matchesSearch = !searchQuery || 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name_ar.includes(searchQuery) ||
      p.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const filteredCatalog = catalog.filter(p => {
    const matchesSearch = !searchQuery || 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.name_ar.includes(searchQuery);
    return matchesSearch;
  });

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
        {/* Welcome Section */}
        <div className="mb-8 fade-in">
          <div className="flex items-center gap-2 mb-2">
            <Terminal className="w-5 h-5 text-[#00FF94]" />
            <span className="font-mono text-xs text-[#00FF94] uppercase tracking-widest">
              {t('welcomeUser')}, {user?.username}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
            {t('yourArsenal')}
          </h1>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <Input
              placeholder={t('search')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="cyber-input rounded-none ps-10"
              data-testid="search-input"
            />
          </div>
          {activeTab === 'mytools' && categories.length > 0 && (
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="cyber-input rounded-none w-full sm:w-48" data-testid="category-filter">
                <Filter className="w-4 h-4 me-2" />
                <SelectValue placeholder={t('filter')} />
              </SelectTrigger>
              <SelectContent className="bg-[#0A0A0A] border-[#222222] rounded-none">
                <SelectItem value="all">{t('all')}</SelectItem>
                {categories.map((cat) => (
                  <SelectItem key={cat.name} value={cat.name}>
                    {language === 'ar' ? cat.name_ar : cat.name} ({cat.count})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="fade-in">
          <TabsList className="bg-[#0A0A0A] border border-[#222222] rounded-none p-1 mb-6 flex-wrap">
            <TabsTrigger 
              value="mytools" 
              className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-4"
              data-testid="mytools-tab"
            >
              <Package className="w-4 h-4 me-2" />
              {t('myTools')} ({products.length})
            </TabsTrigger>
            <TabsTrigger 
              value="catalog"
              className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-4"
              data-testid="catalog-tab"
            >
              <Shield className="w-4 h-4 me-2" />
              {t('catalog')}
            </TabsTrigger>
            <TabsTrigger 
              value="courses"
              className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-4"
              data-testid="courses-tab"
            >
              <BookOpen className="w-4 h-4 me-2" />
              {t('courses')} ({courses.length})
            </TabsTrigger>
            <TabsTrigger 
              value="blog"
              className="data-[state=active]:bg-[#00FF94] data-[state=active]:text-black rounded-none px-4"
              data-testid="blog-tab"
            >
              <FileText className="w-4 h-4 me-2" />
              {t('blog')}
            </TabsTrigger>
          </TabsList>

          {/* My Tools Tab */}
          <TabsContent value="mytools" className="mt-0">
            {filteredProducts.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 bg-[#1A1A1A] border border-[#222222] flex items-center justify-center mb-6">
                  <Package className="w-10 h-10 text-gray-600" />
                </div>
                <h2 className="text-xl font-bold text-gray-400 mb-2">{t('noToolsAssigned')}</h2>
                <p className="text-gray-600 font-mono text-sm max-w-md">{t('contactAdmin')}</p>
                <Button
                  onClick={() => setActiveTab('catalog')}
                  className="cyber-btn-secondary rounded-none mt-4"
                >
                  {t('catalog')} <ChevronRight className="w-4 h-4 ms-2" />
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="products-grid">
                {filteredProducts.map((product, index) => (
                  <div
                    key={product.id}
                    className="bg-[#0A0A0A] border border-[#222222] p-6 cyber-card"
                    data-testid={`product-card-${product.id}`}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-[#00FF94]/10 border border-[#00FF94]/20 flex items-center justify-center">
                        <Shield className="w-6 h-6 text-[#00FF94]" />
                      </div>
                      {product.version && (
                        <span className="px-2 py-1 bg-[#1A1A1A] border border-[#333333] text-gray-400 font-mono text-xs">
                          v{product.version}
                        </span>
                      )}
                    </div>

                    <div className="mb-6">
                      <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest mb-2 block">
                        {getCategory(product)}
                      </span>
                      <h3 className="text-lg font-bold text-white mb-2">{getName(product)}</h3>
                      <p className="text-gray-500 text-sm line-clamp-3">{getDescription(product)}</p>
                    </div>

                    {product.image_url && (
                      <div className="mb-6 h-32 overflow-hidden border border-[#222222]">
                        <img
                          src={product.image_url}
                          alt={getName(product)}
                          className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity"
                        />
                      </div>
                    )}

                    <div className="flex gap-3">
                      {product.download_url ? (
                        <Button asChild className="flex-1 h-10 cyber-btn-primary rounded-none text-xs">
                          <a href={product.download_url} target="_blank" rel="noopener noreferrer">
                            <Download className="w-4 h-4 me-2" />
                            {t('download')}
                          </a>
                        </Button>
                      ) : (
                        <Button className="flex-1 h-10 cyber-btn-secondary rounded-none text-xs" disabled>
                          <ExternalLink className="w-4 h-4 me-2" />
                          {t('accessTool')}
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Catalog Tab */}
          <TabsContent value="catalog" className="mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCatalog.map((product) => (
                <div
                  key={product.id}
                  className="bg-[#0A0A0A] border border-[#222222] p-6 cyber-card"
                >
                  <div className="flex items-start justify-between mb-4">
                    <span className="text-xs font-mono text-[#00F0FF] uppercase tracking-widest">
                      {getCategory(product)}
                    </span>
                    {hasAccess(product.id) && (
                      <span className="px-2 py-1 bg-[#00FF94]/10 text-[#00FF94] text-xs font-mono">
                        {t('approved')}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-white mb-2">{getName(product)}</h3>
                  <p className="text-gray-500 text-sm line-clamp-3 mb-6">{getDescription(product)}</p>

                  {hasAccess(product.id) ? (
                    <Button className="w-full h-10 cyber-btn-primary rounded-none text-xs" disabled>
                      {t('alreadyHaveAccess')}
                    </Button>
                  ) : hasPendingRequest(product.id) ? (
                    <Button className="w-full h-10 cyber-btn-secondary rounded-none text-xs" disabled>
                      {t('pending')}...
                    </Button>
                  ) : (
                    <Button
                      onClick={() => requestAccess(product.id)}
                      className="w-full h-10 cyber-btn-secondary rounded-none text-xs"
                      data-testid={`request-access-${product.id}`}
                    >
                      <Send className="w-4 h-4 me-2" />
                      {t('requestAccess')}
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </TabsContent>

          {/* Courses Tab */}
          <TabsContent value="courses" className="mt-0">
            {courses.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>{t('noData')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                  <Link
                    key={course.id}
                    to={`/courses/${course.id}`}
                    className="bg-[#0A0A0A] border border-[#222222] p-6 cyber-card block"
                  >
                    {course.image_url && (
                      <div className="h-40 -mx-6 -mt-6 mb-4 overflow-hidden border-b border-[#222222]">
                        <img
                          src={course.image_url}
                          alt={getName(course)}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest">
                        {getCategory(course)}
                      </span>
                      <span className={`px-2 py-0.5 text-xs font-mono ${
                        course.level === 'beginner' ? 'text-green-400' :
                        course.level === 'intermediate' ? 'text-yellow-400' : 'text-red-400'
                      }`}>
                        {t(course.level)}
                      </span>
                    </div>
                    <h3 className="text-lg font-bold text-white mb-2">{getName(course)}</h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-4">{getDescription(course)}</p>
                    {course.duration && (
                      <p className="text-xs text-gray-600 font-mono">{course.duration}</p>
                    )}
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>

          {/* Blog Tab */}
          <TabsContent value="blog" className="mt-0">
            {blogPosts.length === 0 ? (
              <div className="text-center py-20 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>{t('noData')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {blogPosts.map((post) => (
                  <Link
                    key={post.id}
                    to={`/blog/${post.id}`}
                    className="bg-[#0A0A0A] border border-[#222222] p-6 cyber-card block"
                  >
                    {post.image_url && (
                      <div className="h-48 -mx-6 -mt-6 mb-4 overflow-hidden border-b border-[#222222]">
                        <img
                          src={post.image_url}
                          alt={getName(post)}
                          className="w-full h-full object-cover"
                        />
                      </div>
                    )}
                    <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest">
                      {getCategory(post)}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-2 mb-3">{getName(post)}</h3>
                    <p className="text-gray-500 text-sm line-clamp-3 mb-4">{getDescription(post)}</p>
                    <div className="flex items-center justify-between text-xs text-gray-600">
                      <span className="font-mono">{post.author}</span>
                      <span>{new Date(post.created_at).toLocaleDateString()}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <footer className="border-t border-[#222222] mt-12 py-6">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
          <p className="text-gray-600 font-mono text-xs">
            &copy; 2024 CyberTools. {t('allRightsReserved')}
          </p>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-[#00FF94] animate-pulse" />
            <span className="text-gray-600 font-mono text-xs">SYSTEM ONLINE</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
