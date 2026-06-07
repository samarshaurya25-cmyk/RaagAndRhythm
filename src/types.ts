export interface User {
  id: number;
  name: string;
  username: string;
  email: string;
  role: 'admin' | 'teacher' | 'student';
  mobile?: string;
  address?: string;
  referral_code?: string;
  is_approved: number;
  profile_photo?: string;
  qualifications?: string;
  certificates?: string;
  created_at: string;
  active_students?: number;
  payable_amount?: number;
}

export interface Course {
  id: number;
  name: string;
  description: string;
  price: number;
  teacher_id: number;
  difficulty_level: 'Beginner' | 'Intermediate' | 'Advanced';
  course_type?: 'Guitar' | 'Vocal' | 'Tabla';
  teacher_name?: string;
  teacher_qualifications?: string;
  enrollment_status?: 'pending' | 'enrolled' | null;
  hours_per_month?: number;
  classes_per_month?: number;
  is_one_to_one?: number;
}

export interface Enrollment {
  id: number;
  student_id: number;
  course_id: number;
  status: 'pending' | 'enrolled';
  transaction_id: string;
  payment_screenshot: string;
  mobile: string;
  address: string;
  referral_code?: string;
  registration_fee?: number;
  discount_amount?: number;
  total_paid?: number;
  last_payment_date?: string;
  next_payment_date?: string;
  last_reminder_sent?: string;
  created_at: string;
  student_name?: string;
  course_name?: string;
  course_description?: string;
  student_mobile?: string;
  student_address?: string;
}

export interface Attendance {
  id: number;
  enrollment_id: number;
  class_date: string;
  status: 'present' | 'absent';
  student_name?: string;
  course_name?: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  contents: string;
  mrp: number;
  discount_percent: number;
  images: string[];
}

export interface Coupon {
  id: number;
  code: string;
  discount_amount: number;
  is_active: number;
}

export interface Order {
  id: number;
  user_id: number;
  product_id: number;
  product_name: string;
  status: 'pending' | 'dispatched' | 'delivered' | 'rejected';
  transaction_id: string;
  payment_screenshot: string;
  address_line1: string;
  address_line2: string;
  landmark: string;
  city: string;
  state: string;
  pincode: string;
  coupon_code?: string;
  discount_amount: number;
  final_amount: number;
  created_at: string;
  user_name?: string;
  user_mobile?: string;
}

export interface AppSettings {
  admin_upi_id: string;
  referral_discount: string;
  whatsapp_number: string;
  certificate_template?: string;
  logo?: string;
  theme?: 'dark' | 'midnight' | 'studio';
  pending_payment_message?: string;
  about_mission?: string;
  about_team?: string;
  about_studio?: string;
}

export interface Note {
  id: number;
  teacher_id: number;
  course_id: number;
  title: string;
  content: string;
  file_url?: string;
  created_at: string;
  course_name?: string;
  teacher_name?: string;
}
