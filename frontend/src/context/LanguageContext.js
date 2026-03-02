import { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

const translations = {
  en: {
    // General
    appName: "CyberTools",
    login: "Login",
    logout: "Logout",
    register: "Register",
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
    back: "Back",
    view: "View",
    close: "Close",
    all: "All",
    filter: "Filter",
    clear: "Clear",
    
    // Auth
    welcomeBack: "Welcome Back",
    loginSubtitle: "Access your cyber arsenal",
    loginButton: "Access Terminal",
    invalidCredentials: "Invalid credentials",
    createAccount: "Create Account",
    alreadyHaveAccount: "Already have an account?",
    dontHaveAccount: "Don't have an account?",
    registerSuccess: "Registration successful",
    
    // Profile
    profile: "Profile",
    changePassword: "Change Password",
    currentPassword: "Current Password",
    newPassword: "New Password",
    confirmPassword: "Confirm Password",
    passwordChanged: "Password changed successfully",
    profileUpdated: "Profile updated successfully",
    
    // Notifications
    notifications: "Notifications",
    markAsRead: "Mark as read",
    markAllRead: "Mark all as read",
    noNotifications: "No notifications",
    
    // Admin Dashboard
    adminDashboard: "Admin Dashboard",
    userManagement: "User Management",
    productManagement: "Product Management",
    assignProducts: "Assign Products",
    totalUsers: "Total Users",
    totalProducts: "Total Products",
    createUser: "Create User",
    createProduct: "Create Product",
    accessRequests: "Access Requests",
    activityLogs: "Activity Logs",
    courses: "Courses",
    blog: "Blog",
    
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
    requestAccess: "Request Access",
    catalog: "Catalog",
    
    // Access Requests
    myRequests: "My Requests",
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    requestSent: "Access request sent",
    alreadyRequested: "Already requested",
    alreadyHaveAccess: "You already have access",
    approve: "Approve",
    reject: "Reject",
    
    // Activity Logs
    action: "Action",
    details: "Details",
    timestamp: "Timestamp",
    
    // Courses
    createCourse: "Create Course",
    courseTitle: "Course Title",
    courseTitleAr: "Course Title (Arabic)",
    content: "Content",
    contentAr: "Content (Arabic)",
    videoUrl: "Video URL",
    duration: "Duration",
    level: "Level",
    beginner: "Beginner",
    intermediate: "Intermediate",
    advanced: "Advanced",
    startLearning: "Start Learning",
    
    // Blog
    createPost: "Create Post",
    postTitle: "Post Title",
    postTitleAr: "Post Title (Arabic)",
    summary: "Summary",
    summaryAr: "Summary (Arabic)",
    tags: "Tags",
    author: "Author",
    readMore: "Read More",
    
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
    register: "إنشاء حساب",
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
    back: "رجوع",
    view: "عرض",
    close: "إغلاق",
    all: "الكل",
    filter: "تصفية",
    clear: "مسح",
    
    // Auth
    welcomeBack: "مرحباً بعودتك",
    loginSubtitle: "الوصول إلى ترسانتك السيبرانية",
    loginButton: "دخول الطرفية",
    invalidCredentials: "بيانات الدخول غير صحيحة",
    createAccount: "إنشاء حساب",
    alreadyHaveAccount: "لديك حساب بالفعل؟",
    dontHaveAccount: "ليس لديك حساب؟",
    registerSuccess: "تم التسجيل بنجاح",
    
    // Profile
    profile: "الملف الشخصي",
    changePassword: "تغيير كلمة المرور",
    currentPassword: "كلمة المرور الحالية",
    newPassword: "كلمة المرور الجديدة",
    confirmPassword: "تأكيد كلمة المرور",
    passwordChanged: "تم تغيير كلمة المرور بنجاح",
    profileUpdated: "تم تحديث الملف الشخصي بنجاح",
    
    // Notifications
    notifications: "الإشعارات",
    markAsRead: "تحديد كمقروء",
    markAllRead: "تحديد الكل كمقروء",
    noNotifications: "لا توجد إشعارات",
    
    // Admin Dashboard
    adminDashboard: "لوحة تحكم المدير",
    userManagement: "إدارة المستخدمين",
    productManagement: "إدارة المنتجات",
    assignProducts: "تعيين المنتجات",
    totalUsers: "إجمالي المستخدمين",
    totalProducts: "إجمالي المنتجات",
    createUser: "إنشاء مستخدم",
    createProduct: "إنشاء منتج",
    accessRequests: "طلبات الوصول",
    activityLogs: "سجل النشاطات",
    courses: "الدورات",
    blog: "المدونة",
    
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
    requestAccess: "طلب الوصول",
    catalog: "الكتالوج",
    
    // Access Requests
    myRequests: "طلباتي",
    pending: "قيد الانتظار",
    approved: "موافق عليه",
    rejected: "مرفوض",
    requestSent: "تم إرسال طلب الوصول",
    alreadyRequested: "تم الطلب مسبقاً",
    alreadyHaveAccess: "لديك صلاحية الوصول بالفعل",
    approve: "موافقة",
    reject: "رفض",
    
    // Activity Logs
    action: "الإجراء",
    details: "التفاصيل",
    timestamp: "الوقت",
    
    // Courses
    createCourse: "إنشاء دورة",
    courseTitle: "عنوان الدورة",
    courseTitleAr: "عنوان الدورة (عربي)",
    content: "المحتوى",
    contentAr: "المحتوى (عربي)",
    videoUrl: "رابط الفيديو",
    duration: "المدة",
    level: "المستوى",
    beginner: "مبتدئ",
    intermediate: "متوسط",
    advanced: "متقدم",
    startLearning: "ابدأ التعلم",
    
    // Blog
    createPost: "إنشاء مقال",
    postTitle: "عنوان المقال",
    postTitleAr: "عنوان المقال (عربي)",
    summary: "الملخص",
    summaryAr: "الملخص (عربي)",
    tags: "الوسوم",
    author: "الكاتب",
    readMore: "اقرأ المزيد",
    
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
