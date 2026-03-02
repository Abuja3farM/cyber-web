import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
  en: {
    // General
    appName: "CyberTools",
    login: "Login",
    logout: "Logout",
    username: "Username",
    password: "Password",
    email: "Email",
    submit: "Submit",
    cancel: "Cancel",
    save: "Save",
    delete: "Delete",
    edit: "Edit",
    add: "Add",
    search: "Search",
    loading: "Loading...",
    noData: "No data available",
    success: "Success",
    error: "Error",
    confirm: "Confirm",
    
    // Login Page
    welcomeBack: "Welcome Back",
    loginSubtitle: "Access your cyber arsenal",
    loginButton: "Access Terminal",
    invalidCredentials: "Invalid credentials",
    
    // Admin Dashboard
    adminDashboard: "Admin Dashboard",
    userManagement: "User Management",
    productManagement: "Product Management",
    assignProducts: "Assign Products",
    totalUsers: "Total Users",
    totalProducts: "Total Products",
    createUser: "Create User",
    createProduct: "Create Product",
    
    // User Form
    role: "Role",
    admin: "Admin",
    user: "User",
    userCreated: "User created successfully",
    userDeleted: "User deleted successfully",
    userUpdated: "User updated successfully",
    
    // Product Form
    productName: "Product Name",
    productNameAr: "Product Name (Arabic)",
    description: "Description",
    descriptionAr: "Description (Arabic)",
    category: "Category",
    categoryAr: "Category (Arabic)",
    downloadUrl: "Download URL",
    imageUrl: "Image URL",
    version: "Version",
    productCreated: "Product created successfully",
    productDeleted: "Product deleted successfully",
    productUpdated: "Product updated successfully",
    
    // Assign Products
    selectUser: "Select User",
    selectProducts: "Select Products",
    assignedProducts: "Assigned Products",
    productsAssigned: "Products assigned successfully",
    
    // User Dashboard
    myTools: "My Tools",
    welcomeUser: "Welcome",
    yourArsenal: "Your Cyber Arsenal",
    noToolsAssigned: "No tools assigned yet",
    contactAdmin: "Contact your administrator to get access to tools",
    download: "Download",
    accessTool: "Access Tool",
    
    // Categories
    penetrationTesting: "Penetration Testing",
    networkSecurity: "Network Security",
    malwareAnalysis: "Malware Analysis",
    forensics: "Forensics",
    encryption: "Encryption",
    monitoring: "Monitoring",
    
    // Navigation
    dashboard: "Dashboard",
    users: "Users",
    products: "Products",
    settings: "Settings",
    
    // Footer
    allRightsReserved: "All rights reserved",
    
    // Language
    language: "Language",
    english: "English",
    arabic: "Arabic",
  },
  ar: {
    // General
    appName: "أدوات سيبرانية",
    login: "تسجيل الدخول",
    logout: "تسجيل الخروج",
    username: "اسم المستخدم",
    password: "كلمة المرور",
    email: "البريد الإلكتروني",
    submit: "إرسال",
    cancel: "إلغاء",
    save: "حفظ",
    delete: "حذف",
    edit: "تعديل",
    add: "إضافة",
    search: "بحث",
    loading: "جاري التحميل...",
    noData: "لا توجد بيانات",
    success: "نجح",
    error: "خطأ",
    confirm: "تأكيد",
    
    // Login Page
    welcomeBack: "مرحباً بعودتك",
    loginSubtitle: "الوصول إلى ترسانتك السيبرانية",
    loginButton: "دخول الطرفية",
    invalidCredentials: "بيانات الدخول غير صحيحة",
    
    // Admin Dashboard
    adminDashboard: "لوحة تحكم المدير",
    userManagement: "إدارة المستخدمين",
    productManagement: "إدارة المنتجات",
    assignProducts: "تعيين المنتجات",
    totalUsers: "إجمالي المستخدمين",
    totalProducts: "إجمالي المنتجات",
    createUser: "إنشاء مستخدم",
    createProduct: "إنشاء منتج",
    
    // User Form
    role: "الدور",
    admin: "مدير",
    user: "مستخدم",
    userCreated: "تم إنشاء المستخدم بنجاح",
    userDeleted: "تم حذف المستخدم بنجاح",
    userUpdated: "تم تحديث المستخدم بنجاح",
    
    // Product Form
    productName: "اسم المنتج",
    productNameAr: "اسم المنتج (عربي)",
    description: "الوصف",
    descriptionAr: "الوصف (عربي)",
    category: "الفئة",
    categoryAr: "الفئة (عربي)",
    downloadUrl: "رابط التحميل",
    imageUrl: "رابط الصورة",
    version: "الإصدار",
    productCreated: "تم إنشاء المنتج بنجاح",
    productDeleted: "تم حذف المنتج بنجاح",
    productUpdated: "تم تحديث المنتج بنجاح",
    
    // Assign Products
    selectUser: "اختر المستخدم",
    selectProducts: "اختر المنتجات",
    assignedProducts: "المنتجات المعينة",
    productsAssigned: "تم تعيين المنتجات بنجاح",
    
    // User Dashboard
    myTools: "أدواتي",
    welcomeUser: "مرحباً",
    yourArsenal: "ترسانتك السيبرانية",
    noToolsAssigned: "لم يتم تعيين أدوات بعد",
    contactAdmin: "تواصل مع المدير للحصول على الأدوات",
    download: "تحميل",
    accessTool: "الوصول للأداة",
    
    // Categories
    penetrationTesting: "اختبار الاختراق",
    networkSecurity: "أمن الشبكات",
    malwareAnalysis: "تحليل البرمجيات الخبيثة",
    forensics: "الطب الشرعي الرقمي",
    encryption: "التشفير",
    monitoring: "المراقبة",
    
    // Navigation
    dashboard: "لوحة التحكم",
    users: "المستخدمين",
    products: "المنتجات",
    settings: "الإعدادات",
    
    // Footer
    allRightsReserved: "جميع الحقوق محفوظة",
    
    // Language
    language: "اللغة",
    english: "الإنجليزية",
    arabic: "العربية",
  }
};

export function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(() => {
    const saved = localStorage.getItem('language');
    return saved || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    document.body.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key) => {
    return translations[language][key] || key;
  };

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, toggleLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
