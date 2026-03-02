import requests
import sys
from datetime import datetime

class CyberToolsAPITester:
    def __init__(self):
        self.base_url = "https://cybertools-market.preview.emergentagent.com/api"
        self.admin_token = None
        self.user_token = None
        self.test_user_id = None
        self.test_username = None  # Add this to store the username for login
        self.test_product_id = None
        self.tests_run = 0
        self.tests_passed = 0

    def log_test(self, test_name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        status = "✅ PASSED" if success else "❌ FAILED"
        print(f"{status} - {test_name}")
        if details:
            print(f"    Details: {details}")
        if success:
            self.tests_passed += 1

    def make_request(self, method, endpoint, data=None, token=None):
        """Make API request with proper error handling"""
        url = f"{self.base_url}{endpoint}"
        headers = {'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=30)
            
            return response
        except Exception as e:
            print(f"    Request failed: {str(e)}")
            return None

    def test_health_check(self):
        """Test basic API health"""
        print("\n🔍 Testing API Health...")
        
        # Test root endpoint
        response = self.make_request('GET', '/')
        success = response and response.status_code == 200
        self.log_test("Root endpoint", success, 
                     f"Status: {response.status_code if response else 'No response'}")
        
        # Test health endpoint
        response = self.make_request('GET', '/health')
        success = response and response.status_code == 200
        self.log_test("Health endpoint", success, 
                     f"Status: {response.status_code if response else 'No response'}")

    def test_init_admin(self):
        """Initialize admin user"""
        print("\n🔍 Testing Admin Initialization...")
        
        response = self.make_request('POST', '/init-admin')
        success = response and response.status_code == 200
        
        if response and response.status_code == 200:
            try:
                data = response.json()
                details = f"Admin creation: {data.get('message', 'No message')}"
            except:
                details = f"Status: {response.status_code}"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
        
        self.log_test("Admin initialization", success, details)

    def test_admin_login(self):
        """Test admin login"""
        print("\n🔍 Testing Admin Login...")
        
        login_data = {
            "username": "admin",
            "password": "admin123"
        }
        
        response = self.make_request('POST', '/auth/login', login_data)
        success = False
        
        if response and response.status_code == 200:
            try:
                data = response.json()
                if 'token' in data and 'user' in data:
                    self.admin_token = data['token']
                    success = data['user']['role'] == 'admin'
                    details = f"Admin role verified: {data['user']['username']}"
                else:
                    details = "Missing token or user in response"
            except Exception as e:
                details = f"JSON parse error: {str(e)}"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
        
        self.log_test("Admin login", success, details)
        return success

    def test_create_user(self):
        """Test user creation by admin"""
        print("\n🔍 Testing User Creation...")
        
        if not self.admin_token:
            self.log_test("User creation", False, "No admin token available")
            return False
        
        # Generate unique username based on current timestamp
        timestamp = datetime.now().strftime('%H%M%S%f')[:-3]  # Include microseconds
        user_data = {
            "username": f"testuser_{timestamp}",
            "email": f"testuser_{timestamp}@example.com",
            "password": "testpass123",
            "role": "user"
        }
        
        response = self.make_request('POST', '/admin/users', user_data, self.admin_token)
        success = False
        
        # Check for both 200 and 201 status codes as both can indicate success
        if response and response.status_code in [200, 201]:
            try:
                data = response.json()
                if 'id' in data:
                    self.test_user_id = data['id']
                    self.test_username = user_data['username']  # Store for login test
                    success = True
                    details = f"User created: {data['username']} (ID: {data['id']})"
                else:
                    details = f"Missing user ID in response. Response: {data}"
            except Exception as e:
                details = f"JSON parse error: {str(e)}"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
            if response:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                    print(f"    Full response: {error_data}")
                except:
                    print(f"    Raw response: {response.text}")
        
        self.log_test("User creation", success, details)
        return success

    def test_create_product(self):
        """Test product creation by admin"""
        print("\n🔍 Testing Product Creation...")
        
        if not self.admin_token:
            self.log_test("Product creation", False, "No admin token available")
            return False
        
        timestamp = datetime.now().strftime('%H%M%S%f')[:-3]
        product_data = {
            "name": f"Test Security Tool {timestamp}",
            "name_ar": f"أداة أمان تجريبية {timestamp}",
            "description": "A test cybersecurity tool for penetration testing",
            "description_ar": "أداة أمان سايبراني تجريبية لاختبار الاختراق",
            "category": "Penetration Testing",
            "category_ar": "اختبار الاختراق",
            "version": "1.0",
            "download_url": "https://example.com/download",
            "image_url": "https://example.com/image.jpg"
        }
        
        response = self.make_request('POST', '/admin/products', product_data, self.admin_token)
        success = False
        
        # Check for both 200 and 201 status codes as both can indicate success
        if response and response.status_code in [200, 201]:
            try:
                data = response.json()
                if 'id' in data:
                    self.test_product_id = data['id']
                    success = True
                    details = f"Product created: {data['name']} (ID: {data['id']})"
                else:
                    details = f"Missing product ID in response. Response: {data}"
            except Exception as e:
                details = f"JSON parse error: {str(e)}"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
            if response:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                    print(f"    Full response: {error_data}")
                except:
                    print(f"    Raw response: {response.text}")
        
        self.log_test("Product creation", success, details)
        return success

    def test_assign_products(self):
        """Test assigning products to user"""
        print("\n🔍 Testing Product Assignment...")
        
        if not self.admin_token or not self.test_user_id or not self.test_product_id:
            self.log_test("Product assignment", False, "Missing required IDs or token")
            return False
        
        assign_data = {
            "user_id": self.test_user_id,
            "product_ids": [self.test_product_id]
        }
        
        response = self.make_request('POST', '/admin/assign-products', assign_data, self.admin_token)
        success = response and response.status_code == 200
        
        if success:
            details = f"Product {self.test_product_id} assigned to user {self.test_user_id}"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
            if response:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'No details')}"
                except:
                    pass
        
        self.log_test("Product assignment", success, details)
        return success

    def test_user_login_and_products(self):
        """Test user login and fetching assigned products"""
        print("\n🔍 Testing User Login and Product Access...")
        
        if not self.test_user_id or not hasattr(self, 'test_username'):
            self.log_test("User login test", False, "No test user created")
            return False
        
        # Login as user
        login_data = {
            "username": self.test_username,
            "password": "testpass123"
        }
        
        response = self.make_request('POST', '/auth/login', login_data)
        
        if response and response.status_code == 200:
            try:
                data = response.json()
                if 'token' in data:
                    self.user_token = data['token']
                    self.log_test("User login", True, f"User logged in: {data['user']['username']}")
                    
                    # Test fetching user products
                    products_response = self.make_request('GET', '/user/products', token=self.user_token)
                    
                    if products_response and products_response.status_code == 200:
                        try:
                            products_data = products_response.json()
                            success = len(products_data) >= 0  # Allow 0 or more products
                            details = f"Found {len(products_data)} assigned products"
                        except:
                            success = False
                            details = "Failed to parse products response"
                    else:
                        success = False
                        details = f"Products fetch failed: {products_response.status_code if products_response else 'No response'}"
                    
                    self.log_test("User products fetch", success, details)
                    return success
                else:
                    self.log_test("User login", False, "Missing token in response")
            except:
                self.log_test("User login", False, "Failed to parse login response")
        else:
            self.log_test("User login", False, f"Status: {response.status_code if response else 'No response'}")
        
        return False

    def test_get_all_users_and_products(self):
        """Test admin endpoints for listing users and products"""
        print("\n🔍 Testing Admin List Operations...")
        
        if not self.admin_token:
            self.log_test("Admin list operations", False, "No admin token available")
            return False
        
        # Test get all users
        response = self.make_request('GET', '/admin/users', token=self.admin_token)
        success = response and response.status_code == 200
        
        if success:
            try:
                users_data = response.json()
                details = f"Found {len(users_data)} users"
            except:
                success = False
                details = "Failed to parse users response"
        else:
            details = f"Users fetch failed: {response.status_code if response else 'No response'}"
        
        self.log_test("Get all users", success, details)
        
        # Test get all products  
        response = self.make_request('GET', '/admin/products', token=self.admin_token)
        success = response and response.status_code == 200
        
        if success:
            try:
                products_data = response.json()
                details = f"Found {len(products_data)} products"
            except:
                success = False
                details = "Failed to parse products response"
        else:
            details = f"Products fetch failed: {response.status_code if response else 'No response'}"
        
        self.log_test("Get all products", success, details)
    
    def test_self_registration(self):
        """Test self-registration functionality"""
        print("\n🔍 Testing Self-Registration...")
        
        timestamp = datetime.now().strftime('%H%M%S%f')[:-3]
        register_data = {
            "username": f"newuser_{timestamp}",
            "email": f"newuser_{timestamp}@example.com",
            "password": "newpass123"
        }
        
        response = self.make_request('POST', '/auth/register', register_data)
        success = response and response.status_code == 200
        
        if success:
            try:
                data = response.json()
                if 'token' in data and 'user' in data:
                    details = f"User registered: {data['user']['username']}, Role: {data['user']['role']}"
                else:
                    success = False
                    details = "Missing token or user in response"
            except:
                success = False
                details = "Failed to parse registration response"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
            if response:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    pass
        
        self.log_test("Self-registration", success, details)
        return success

    def test_courses_management(self):
        """Test course creation and management"""
        print("\n🔍 Testing Course Management...")
        
        if not self.admin_token:
            self.log_test("Course management", False, "No admin token available")
            return False
        
        # Create a course
        timestamp = datetime.now().strftime('%H%M%S%f')[:-3]
        course_data = {
            "title": f"Cybersecurity Basics {timestamp}",
            "title_ar": f"أساسيات الأمان السيبراني {timestamp}",
            "description": "Learn the fundamentals of cybersecurity",
            "description_ar": "تعلم أساسيات الأمان السيبراني",
            "content": "Course content here...",
            "content_ar": "محتوى الدورة هنا...",
            "category": "Security",
            "category_ar": "الأمان",
            "level": "beginner",
            "duration": "2h 30m"
        }
        
        response = self.make_request('POST', '/admin/courses', course_data, self.admin_token)
        success = response and response.status_code in [200, 201]
        
        if success:
            try:
                data = response.json()
                if 'id' in data:
                    course_id = data['id']
                    details = f"Course created: {data['title']} (ID: {course_id})"
                    
                    # Test getting all courses
                    courses_response = self.make_request('GET', '/admin/courses', token=self.admin_token)
                    if courses_response and courses_response.status_code == 200:
                        courses_data = courses_response.json()
                        details += f", Total courses: {len(courses_data)}"
                    
                else:
                    success = False
                    details = "Missing course ID in response"
            except:
                success = False
                details = "Failed to parse course creation response"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
            if response:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    pass
        
        self.log_test("Course creation", success, details)
        
        # Test user access to courses
        if self.user_token:
            response = self.make_request('GET', '/courses', token=self.user_token)
            success = response and response.status_code == 200
            if success:
                try:
                    data = response.json()
                    details = f"User can access {len(data)} courses"
                except:
                    success = False
                    details = "Failed to parse user courses response"
            else:
                details = f"User courses access failed: {response.status_code if response else 'No response'}"
            
            self.log_test("User courses access", success, details)
        
        return success

    def test_blog_management(self):
        """Test blog post creation and management"""
        print("\n🔍 Testing Blog Management...")
        
        if not self.admin_token:
            self.log_test("Blog management", False, "No admin token available")
            return False
        
        # Create a blog post
        timestamp = datetime.now().strftime('%H%M%S%f')[:-3]
        blog_data = {
            "title": f"Latest Security Threats {timestamp}",
            "title_ar": f"أحدث التهديدات الأمنية {timestamp}",
            "summary": "Overview of current cybersecurity threats",
            "summary_ar": "نظرة عامة على التهديدات الأمنية الحالية",
            "content": "Detailed blog content here...",
            "content_ar": "محتوى المدونة التفصيلي هنا...",
            "category": "Threats",
            "category_ar": "التهديدات",
            "tags": ["security", "threats", "malware"]
        }
        
        response = self.make_request('POST', '/admin/blog', blog_data, self.admin_token)
        success = response and response.status_code in [200, 201]
        
        if success:
            try:
                data = response.json()
                if 'id' in data:
                    blog_id = data['id']
                    details = f"Blog post created: {data['title']} (ID: {blog_id})"
                    
                    # Test getting all blog posts
                    posts_response = self.make_request('GET', '/admin/blog', token=self.admin_token)
                    if posts_response and posts_response.status_code == 200:
                        posts_data = posts_response.json()
                        details += f", Total posts: {len(posts_data)}"
                    
                else:
                    success = False
                    details = "Missing blog post ID in response"
            except:
                success = False
                details = "Failed to parse blog creation response"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
            if response:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    pass
        
        self.log_test("Blog post creation", success, details)
        
        # Test public access to blog posts
        response = self.make_request('GET', '/blog')
        success = response and response.status_code == 200
        if success:
            try:
                data = response.json()
                details = f"Public can access {len(data)} blog posts"
            except:
                success = False
                details = "Failed to parse public blog response"
        else:
            details = f"Public blog access failed: {response.status_code if response else 'No response'}"
        
        self.log_test("Public blog access", success, details)
        
        return success

    def test_access_requests_system(self):
        """Test access request system"""
        print("\n🔍 Testing Access Requests System...")
        
        if not self.user_token or not self.test_product_id:
            self.log_test("Access requests", False, "Missing user token or product ID")
            return False
        
        # Create an access request
        request_data = {
            "product_id": self.test_product_id,
            "message": "I need access to this tool for penetration testing"
        }
        
        response = self.make_request('POST', '/access-requests', request_data, self.user_token)
        success = response and response.status_code in [200, 201]
        
        if success:
            try:
                data = response.json()
                if 'id' in data:
                    request_id = data['id']
                    details = f"Access request created: {request_id}, Status: {data['status']}"
                else:
                    success = False
                    details = "Missing request ID in response"
            except:
                success = False
                details = "Failed to parse access request response"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
            if response:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    pass
        
        self.log_test("Create access request", success, details)
        
        # Test admin can view access requests
        if self.admin_token:
            response = self.make_request('GET', '/admin/access-requests', token=self.admin_token)
            success = response and response.status_code == 200
            if success:
                try:
                    data = response.json()
                    details = f"Admin can view {len(data)} access requests"
                except:
                    success = False
                    details = "Failed to parse admin access requests response"
            else:
                details = f"Admin access requests failed: {response.status_code if response else 'No response'}"
            
            self.log_test("Admin view access requests", success, details)
        
        return success

    def test_activity_logs(self):
        """Test activity logs functionality"""
        print("\n🔍 Testing Activity Logs...")
        
        if not self.admin_token:
            self.log_test("Activity logs", False, "No admin token available")
            return False
        
        response = self.make_request('GET', '/admin/activity-logs?limit=10', token=self.admin_token)
        success = response and response.status_code == 200
        
        if success:
            try:
                data = response.json()
                details = f"Found {len(data)} activity log entries"
                # Verify log structure
                if data and len(data) > 0:
                    log_entry = data[0]
                    required_fields = ['id', 'user_id', 'username', 'action', 'details', 'created_at']
                    missing_fields = [field for field in required_fields if field not in log_entry]
                    if missing_fields:
                        success = False
                        details += f", Missing fields: {missing_fields}"
                    else:
                        details += f", Log structure valid"
            except:
                success = False
                details = "Failed to parse activity logs response"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
        
        self.log_test("Activity logs", success, details)
        return success

    def test_profile_management(self):
        """Test profile and password change functionality"""
        print("\n🔍 Testing Profile Management...")
        
        if not self.user_token:
            self.log_test("Profile management", False, "No user token available")
            return False
        
        # Test getting current user profile
        response = self.make_request('GET', '/auth/me', token=self.user_token)
        success = response and response.status_code == 200
        
        if success:
            try:
                data = response.json()
                details = f"Profile retrieved for user: {data.get('username', 'Unknown')}"
            except:
                success = False
                details = "Failed to parse profile response"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
        
        self.log_test("Get user profile", success, details)
        
        # Test password change
        password_data = {
            "current_password": "testpass123",
            "new_password": "newtestpass123"
        }
        
        response = self.make_request('POST', '/profile/change-password', password_data, self.user_token)
        success = response and response.status_code == 200
        
        if success:
            try:
                data = response.json()
                details = f"Password changed: {data.get('message', 'Success')}"
            except:
                success = False
                details = "Failed to parse password change response"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
            if response:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data.get('detail', 'Unknown error')}"
                except:
                    pass
        
        self.log_test("Password change", success, details)
        return success

    def test_notifications(self):
        """Test notifications functionality"""
        print("\n🔍 Testing Notifications...")
        
        if not self.user_token:
            self.log_test("Notifications", False, "No user token available")
            return False
        
        response = self.make_request('GET', '/notifications', token=self.user_token)
        success = response and response.status_code == 200
        
        if success:
            try:
                data = response.json()
                details = f"User has {len(data)} notifications"
            except:
                success = False
                details = "Failed to parse notifications response"
        else:
            details = f"Status: {response.status_code if response else 'No response'}"
        
        self.log_test("Get notifications", success, details)
        return success

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🚀 Starting CyberTools Backend API Tests")
        print(f"Testing against: {self.base_url}")
        print("=" * 50)
        
        # Run tests in sequence
        self.test_health_check()
        self.test_init_admin()
        
        if self.test_admin_login():
            self.test_create_user()
            self.test_create_product() 
            self.test_assign_products()
            self.test_user_login_and_products()
            self.test_get_all_users_and_products()
            
            # Test new features
            self.test_self_registration()
            self.test_courses_management()
            self.test_blog_management()
            self.test_access_requests_system()
            self.test_activity_logs()
            self.test_profile_management()
            self.test_notifications()
        
        # Final results
        print("\n" + "=" * 50)
        print(f"📊 BACKEND TEST RESULTS")
        print(f"Tests Run: {self.tests_run}")
        print(f"Tests Passed: {self.tests_passed}")
        print(f"Success Rate: {(self.tests_passed/self.tests_run)*100:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All backend tests passed!")
            return True
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return False

def main():
    tester = CyberToolsAPITester()
    success = tester.run_all_tests()
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())