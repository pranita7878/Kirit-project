import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../services/api.service';
import { CourseService, SAMPLE_COURSES } from '../../services/course.service';
      
interface Category { category_id: number; category_name: string; }

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.css'
})
export class AdminComponent implements OnInit {
  activeSection = 'overview';
  pageTitle = 'Dashboard';
  databaseTables = ['category', 'courses', 'users', 'orders', 'order_items', 'contact'];
  selectedTable = '';
  tableData: any[] = [];
  tableColumns: string[] = [];
  tableLoading = false;
  tableError = '';
  categories: Category[] = [];
  categoryName = '';
  editingCategoryId: number | null = null;
  editingCourseId: number | null = null;
  saving = false;
  courseFormData: any = { title: '', description: '', category_id: null, level: 'Beginner', price: 0, duration: '', image: '' };
  editingTableRow: any = null;
  tableEditFields: string[] = [];
  tableEditData: any = {};
  tableEditSaving = false;

  constructor(private api: ApiService, private router: Router, private courseService: CourseService) {}

  ngOnInit(): void { this.loadCategories(); }

  showDashboard(): void {
    this.cancelTableEdit();
    this.activeSection = 'overview'; this.pageTitle = 'Dashboard'; this.selectedTable = '';
    this.tableData = []; this.tableColumns = []; this.tableError = '';
  }

  showAddCategory(): void {
    this.editingCategoryId = null; this.categoryName = '';
    this.activeSection = 'add-category'; this.pageTitle = 'Add Category'; this.loadCategories();
  }

  showAddCourse(): void {
    this.editingCourseId = null; this.resetCourseFields();
    this.activeSection = 'add-course'; this.pageTitle = 'Add Course'; this.loadCategories();
  }

  loadCategories(): void {
    this.api.get<Category[]>('/categories').subscribe({
      next: rows => this.categories = (rows || []).sort((a,b) => a.category_id - b.category_id),
      error: err => console.error('Category loading error:', err)
    });
  }

  saveCategory(): void {
    const name = this.categoryName.trim();
    if (!name) { alert('Please enter category name.'); return; }
    this.saving = true;
    const request = this.editingCategoryId !== null
      ? this.api.put<any>(`/categories/${this.editingCategoryId}`, { category_name: name })
      : this.api.post<any>('/categories', { category_name: name });
    request.subscribe({
      next: response => {
        this.saving = false; alert(response.message || 'Category saved successfully.');
        this.editingCategoryId = null; this.categoryName = ''; this.loadCategories();
        if (this.activeSection === 'database' && this.selectedTable === 'category') this.openTable('category');
      },
      error: err => { this.saving = false; alert(err.error?.message || 'Unable to save category.'); }
    });
  }

  editCategory(category: Category): void {
    this.editingCategoryId = Number(category.category_id);
    this.categoryName = category.category_name;
    this.activeSection = 'add-category'; this.pageTitle = 'Edit Category';
  }

  deleteCategory(category: Category): void {
    if (!confirm(`Delete category "${category.category_name}"?`)) return;
    this.api.delete<any>(`/categories/${category.category_id}`).subscribe({
      next: response => { alert(response.message || 'Category deleted.'); this.loadCategories(); if (this.activeSection === 'database') this.openTable('category'); },
      error: err => alert(err.error?.message || 'Unable to delete category.')
    });
  }

  saveCourse(): void {
    const c = this.courseFormData;
    if (!c.title.trim() || !c.description.trim() || !c.category_id || !c.level || c.price === '' || Number(c.price) < 0 || !c.image) {
      alert('Complete all required fields and upload a course image.'); return;
    }
    const payload = { title: c.title.trim(), description: c.description.trim(), category_id: Number(c.category_id), level: c.level, price: Number(c.price), duration: (c.duration || '').trim(), image: c.image };
    this.saving = true;
    const request = this.editingCourseId !== null
      ? this.api.put<any>(`/courses/${this.editingCourseId}`, payload)
      : this.api.post<any>('/courses', payload);
    request.subscribe({
      next: response => { this.saving = false; alert(response.message || 'Course saved successfully.'); this.resetCourseForm(); this.openTable('courses'); },
      error: err => { this.saving = false; alert(err.error?.message || 'Unable to save course.'); }
    });
  }

  editCourse(course: any): void {
    this.editingCourseId = Number(course.course_id ?? course.id);
    this.courseFormData = { title: course.title || '', description: course.description || '', category_id: course.category_id || null, level: course.level || 'Beginner', price: Number(course.price || 0), duration: course.duration || '', image: course.image || '' };
    this.activeSection = 'add-course'; this.pageTitle = 'Edit Course'; this.loadCategories();
  }

  deleteCourse(course: any): void {
    const id = Number(course.course_id ?? course.id);
    if (!confirm(`Delete course "${course.title}"?`)) return;
    this.api.delete<any>(`/courses/${id}`).subscribe({
      next: response => { alert(response.message || 'Course deleted.'); this.openTable('courses'); },
      error: err => alert(err.error?.message || 'Unable to delete course.')
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;
    const file = input.files[0];
    if (!file.type.startsWith('image/')) { alert('Select a valid image.'); input.value = ''; return; }
    if (file.size > 1024 * 1024) { alert('Image must be smaller than 1 MB.'); input.value = ''; return; }
    const reader = new FileReader();
    reader.onload = () => this.courseFormData.image = reader.result as string;
    reader.onerror = () => alert('Unable to read image.');
    reader.readAsDataURL(file);
  }

  removeImage(): void { this.courseFormData.image = ''; }
  resetCourseFields(): void { this.courseFormData = { title: '', description: '', category_id: null, level: 'Beginner', price: 0, duration: '', image: '' }; }
  resetCourseForm(): void { this.editingCourseId = null; this.resetCourseFields(); this.pageTitle = 'Add Course'; }

  openTable(table: string): void {
    if (!this.databaseTables.includes(table)) return;
    // Never carry an edit form from the previously selected table.
    this.cancelTableEdit();
    this.editingCategoryId = null;
    this.editingCourseId = null;
    this.selectedTable = table; this.activeSection = 'database'; this.pageTitle = this.formatTableName(table);
    this.tableLoading = true; this.tableError = ''; this.tableData = []; this.tableColumns = [];
    this.api.get<any>(`/admin/tables/${table}`).subscribe({
      next: response => {
        this.tableData = [...(response.data || [])];
        // Show five course rows in the admin catalogue even on a fresh database.
        // Sample rows are clearly marked and are read-only until saved as real records.
        if (table === 'courses' && this.tableData.length < 5) {
          const existingIds = new Set(this.tableData.map((row: any) => Number(row.course_id ?? row.id)));
          const samples = this.courseService.getSampleCourses().filter(course => !existingIds.has(course.id)).slice(0, 5 - this.tableData.length);
          this.tableData.push(...samples.map(course => ({
            course_id: course.id, title: course.title, category_id: course.category_id ?? 1, category: course.category,
            description: course.description, price: course.price, duration: course.duration,
            level: course.level, image: course.image, created_at: ['2025-01-12', '2025-02-08', '2025-03-16', '2025-04-21', '2025-05-09'][this.courseService.getSampleCourses().findIndex(item => item.id === course.id)] || '2025-01-01', is_demo: true
          })));
        }
        const idField = table === 'category' ? 'category_id' : table === 'courses' ? 'course_id' : table === 'orders' ? 'record_id' : table === 'order_items' ? 'order_item_id' : table === 'users' ? 'user_id' : table === 'admin' ? 'admin_id' : table === 'contact' ? 'contact_id' : table === 'checkout' ? 'checkout_id' : '';
        // Always sort numeric primary keys in ascending order, regardless of API row order.
        if (idField) {
          this.tableData.sort((a: any, b: any) => Number(a[idField] ?? 0) - Number(b[idField] ?? 0));
        }
        if (this.tableData.length) {
          this.tableColumns = Object.keys(this.tableData[0]).filter(column => column !== 'is_demo' && !(table === 'orders' && column === 'record_id'));
          if (table === 'courses' && !this.tableColumns.includes('created_at')) this.tableColumns.push('created_at');
        }
        this.tableLoading = false;
      },
      error: err => {
        if (table === 'courses') {
          this.tableData = this.courseService.getSampleCourses().map(course => ({ course_id: course.id, title: course.title, category_id: course.category_id ?? 1, category: course.category, description: course.description, price: course.price, duration: course.duration, level: course.level, image: course.image, created_at: ['2025-01-12', '2025-02-08', '2025-03-16', '2025-04-21', '2025-05-09'][this.courseService.getSampleCourses().findIndex(item => item.id === course.id)] || '2025-01-01', is_demo: true }));
          this.tableColumns = ['course_id', 'title', 'category_id', 'category', 'description', 'price', 'duration', 'level', 'image', 'created_at'];
          this.tableError = '';
        } else {
          this.tableError = err.error?.message || 'Unable to load database table.';
        }
        this.tableLoading = false;
      }
    });
  }

  editTableRecord(row: any): void {
    this.cancelTableEdit();
    if (row.is_demo && this.selectedTable === 'courses') {
      this.editingTableRow = { ...row, __primaryKey: 'course_id', __id: row.course_id, __isDemo: true };
      this.tableEditFields = ['title', 'category_id', 'category', 'description', 'price', 'duration', 'level', 'image'];
      this.tableEditData = {};
      this.tableEditFields.forEach(key => this.tableEditData[key] = row[key] ?? '');
      return;
    }
    const table = String(this.selectedTable || '').toLowerCase();
    if (table === 'category') { this.editCategory(row); return; }
    if (table === 'courses') { this.editCourse(row); return; }
    const primaryKeys: any = { admin: 'admin_id', users: 'user_id', customer: 'customer_id', contact: 'contact_id', orders: 'record_id', order_items: 'order_item_id', checkout: 'checkout_id' };
    const primaryKey = primaryKeys[table];
    this.editingTableRow = { ...row, __primaryKey: primaryKey, __id: row[primaryKey] };
    this.tableEditFields = Object.keys(row).filter(key => {
      const value = row[key];
      // Images/base64 data must not be placed in a text box or sent back as huge strings.
      const isImageData = typeof value === 'string' && value.startsWith('data:image/');
      return key !== primaryKey && key !== 'created_at' && key !== 'course_names' && key !== 'password' && !/image|photo|avatar|profile_picture/i.test(key) && !isImageData;
    });
    this.tableEditData = {};
    this.tableEditFields.forEach(key => this.tableEditData[key] = row[key] === null ? '' : row[key]);
  }

  cancelTableEdit(): void { this.editingTableRow = null; this.tableEditFields = []; this.tableEditData = {}; }

  saveTableRecord(): void {
    if (!this.editingTableRow) return;
    if (this.editingTableRow.__isDemo) {
      const title = String(this.tableEditData.title || '').trim();
      if (!title) { alert('Course title is required.'); return; }
      const updated = { ...this.tableEditData, title, category_id: Number(this.tableEditData.category_id || 1), price: Number(this.tableEditData.price || 0), id: Number(this.editingTableRow.__id) };
      this.courseService.updateSampleCourse(Number(this.editingTableRow.__id), updated);
      alert('Sample course updated successfully. Changes are saved in this browser and shown on the public course pages.');
      this.cancelTableEdit();
      this.refreshTable();
      return;
    }
    this.tableEditSaving = true;
    this.api.put<any>(`/admin/tables/${this.selectedTable}/${this.editingTableRow.__id}`, this.tableEditData).subscribe({
      next: response => { this.tableEditSaving = false; alert(response.message || 'Record updated.'); this.cancelTableEdit(); this.refreshTable(); },
      error: err => { this.tableEditSaving = false; alert(err.error?.message || 'Unable to update record.'); }
    });
  }

  deleteTableRecord(row: any): void {
    if (row.is_demo && this.selectedTable === 'courses') {
      if (!confirm(`Delete sample course \"${row.title}\"? It will be removed from the public course pages in this browser.`)) return;
      this.courseService.deleteSampleCourse(Number(row.course_id));
      alert('Sample course deleted from this browser catalogue.');
      this.refreshTable();
      return;
    }
    if (this.selectedTable === 'category') { this.deleteCategory(row); return; }
    if (this.selectedTable === 'courses') { this.deleteCourse(row); return; }
    const primaryKeys: any = { admin: 'admin_id', users: 'user_id', customer: 'customer_id', contact: 'contact_id', orders: 'record_id', order_items: 'order_item_id', checkout: 'checkout_id' };
    const id = row[primaryKeys[this.selectedTable]];
    if (!confirm(`Delete this ${this.formatTableName(this.selectedTable)} record (ID: ${id})? This action cannot be undone.`)) return;
    this.api.delete<any>(`/admin/tables/${this.selectedTable}/${id}`).subscribe({
      next: response => { alert(response.message || 'Record deleted.'); this.refreshTable(); },
      error: err => alert(err.error?.message || 'Unable to delete record. Related records may depend on it.')
    });
  }

  isLongTableField(field: string, value: any): boolean {
    return /description|message|address/i.test(field) || (typeof value === 'string' && value.length > 120 && value.length < 5000);
  }

  displayTableValue(field: string, value: any): string {
    if (typeof value !== 'string') return String(value);
    if (value.startsWith('data:image/')) return '[Image stored]';
    if (value.length > 500) return `[Long content hidden - ${value.length.toLocaleString()} characters]`;
    return value;
  }

  refreshTable(): void { if (this.selectedTable) this.openTable(this.selectedTable); }
  formatTableName(value: string): string { return value ? value.replace(/_/g, ' ').replace(/\b\w/g, x => x.toUpperCase()) : 'Dashboard'; }
  formatColumnName(value: string): string { return this.formatTableName(value); }
  getTableIcon(table: string): string { const icons: any = { admin: '♙', users: '♙', customer: '♧', category: '▦', courses: '▤', orders: '🛒', order_items: '▧', checkout: '✓', contact: '✉' }; return icons[table] || '▤'; }
  isImage(value: any): boolean { return typeof value === 'string' && (value.startsWith('data:image/') || /\.(jpg|jpeg|png|gif|webp|svg)(\?.*)?$/i.test(value) || /^(https?:|blob:|\/)/i.test(value)); }

  getImageSrc(value: any): string {
    if (typeof value !== 'string' || !value.trim()) return '';
    const image = value.trim();
    if (/^(https?:|data:image\/|blob:|\/)/i.test(image)) return image;
    return `/uploads/${image.replace(/^uploads\//i, '')}`;
  }
  logout(): void { localStorage.removeItem('edupro_admin_token'); localStorage.removeItem('edupro_admin'); this.router.navigate(['/admin-login']); }
}
