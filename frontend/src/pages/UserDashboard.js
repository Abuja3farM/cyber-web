import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import Header from '../components/Header';
import { 
  Shield, Download, ExternalLink, Package, 
  Loader2, AlertCircle, Terminal, Cpu
} from 'lucide-react';
import { Button } from '../components/ui/button';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const categoryIcons = {
  'Penetration Testing': Terminal,
  'Network Security': Shield,
  'Malware Analysis': AlertCircle,
  'Forensics': Cpu,
  'Encryption': Shield,
  'Monitoring': Cpu,
};

export default function UserDashboard() {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await axios.get(`${API}/user/products`);
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    } finally {
      setLoading(false);
    }
  };

  const getName = (product) => language === 'ar' ? product.name_ar : product.name;
  const getDescription = (product) => language === 'ar' ? product.description_ar : product.description;
  const getCategory = (product) => language === 'ar' ? product.category_ar : product.category;

  return (
    <div className="min-h-screen bg-[#050505]">
      <div className="noise-overlay" />
      <Header />

      <main className="max-w-7xl mx-auto px-4 md:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-12 fade-in">
          <div className="flex items-center gap-2 mb-2">
            <Terminal className="w-5 h-5 text-[#00FF94]" />
            <span className="font-mono text-xs text-[#00FF94] uppercase tracking-widest">
              {t('welcomeUser')}, {user?.username}
            </span>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-2">
            {t('yourArsenal')}
          </h1>
          <p className="text-gray-500 font-mono text-sm">
            &gt; {products.length} {t('products').toLowerCase()} {t('assignedProducts').toLowerCase()}_
          </p>
        </div>

        {/* Products Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#00FF94] animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center fade-in">
            <div className="w-20 h-20 bg-[#1A1A1A] border border-[#222222] flex items-center justify-center mb-6">
              <Package className="w-10 h-10 text-gray-600" />
            </div>
            <h2 className="text-xl font-bold text-gray-400 mb-2">{t('noToolsAssigned')}</h2>
            <p className="text-gray-600 font-mono text-sm max-w-md">
              {t('contactAdmin')}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="products-grid">
            {products.map((product, index) => {
              const IconComponent = categoryIcons[product.category] || Shield;
              return (
                <div
                  key={product.id}
                  className={`bg-[#0A0A0A] border border-[#222222] p-6 cyber-card fade-in stagger-${(index % 5) + 1}`}
                  data-testid={`product-card-${product.id}`}
                >
                  {/* Card Header */}
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-12 h-12 bg-[#00FF94]/10 border border-[#00FF94]/20 flex items-center justify-center">
                      <IconComponent className="w-6 h-6 text-[#00FF94]" />
                    </div>
                    {product.version && (
                      <span className="px-2 py-1 bg-[#1A1A1A] border border-[#333333] text-gray-400 font-mono text-xs">
                        v{product.version}
                      </span>
                    )}
                  </div>

                  {/* Card Content */}
                  <div className="mb-6">
                    <span className="text-xs font-mono text-[#00FF94] uppercase tracking-widest mb-2 block">
                      {getCategory(product)}
                    </span>
                    <h3 className="text-lg font-bold text-white mb-2">
                      {getName(product)}
                    </h3>
                    <p className="text-gray-500 text-sm line-clamp-3">
                      {getDescription(product)}
                    </p>
                  </div>

                  {/* Card Image */}
                  {product.image_url && (
                    <div className="mb-6 h-32 overflow-hidden border border-[#222222]">
                      <img
                        src={product.image_url}
                        alt={getName(product)}
                        className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity"
                      />
                    </div>
                  )}

                  {/* Card Actions */}
                  <div className="flex gap-3">
                    {product.download_url ? (
                      <Button
                        asChild
                        className="flex-1 h-10 cyber-btn-primary rounded-none text-xs"
                      >
                        <a 
                          href={product.download_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          data-testid={`download-btn-${product.id}`}
                        >
                          <Download className="w-4 h-4 me-2" />
                          {t('download')}
                        </a>
                      </Button>
                    ) : (
                      <Button
                        className="flex-1 h-10 cyber-btn-secondary rounded-none text-xs"
                        disabled
                      >
                        <ExternalLink className="w-4 h-4 me-2" />
                        {t('accessTool')}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Footer */}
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
