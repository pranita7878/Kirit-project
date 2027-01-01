
import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ApiService {

  private readonly keys: Record<string, string> = {
    categories: 'edupro_categories',
    courses: 'edupro_courses',
    users: 'edupro_users',
    contact: 'edupro_contacts',
    orders: 'edupro_orders',
    checkout: 'edupro_orders',
    order_items: 'edupro_order_items',
    admin: 'edupro_admins'
  };

  private readonly idFields: Record<string, string> = {
    categories: 'category_id',
    courses: 'course_id',
    users: 'user_id',
    contact: 'contact_id',
    orders: 'record_id',
    checkout: 'checkout_id',
    order_items: 'order_item_id',
    admin: 'admin_id'
  };

  constructor() {
    if (!localStorage.getItem(this.keys['categories'])) {
      this.write('categories', [
        { category_id: 1, category_name: 'Web Development' },
        { category_id: 2, category_name: 'Programming' },
        { category_id: 3, category_name: 'Data Science' }
      ]);
    }

    if (!localStorage.getItem(this.keys['courses'])) {
      this.write('courses', []);
    }

    if (!localStorage.getItem(this.keys['users'])) {
      this.write('users', []);
    }

    if (!localStorage.getItem(this.keys['orders'])) {
      this.write('orders', []);
    }

    if (!localStorage.getItem(this.keys['order_items'])) {
      this.write('order_items', []);
    }

    if (!localStorage.getItem(this.keys['contact'])) {
      this.write('contact', []);
    }
  }

  // GET REQUEST
  get<T>(url: string): Observable<T> {

    const path = this.clean(url);

    if (path === '/categories') {
      return of(this.read('categories') as T);
    }

    if (path === '/courses') {
      return of(
        this.read('courses').map(c => this.courseView(c)) as T
      );
    }

    const table = path.match(
      /^\/admin\/tables\/([^/]+)$/
    );

    if (table) {
      return of({
        success: true,
        data: this.read(this.tableName(table[1]))
      } as T);
    }

    return throwError(
      () => new Error(`Unsupported local request: ${url}`)
    );
  }

  // POST REQUEST
  post<T>(url: string, data: any): Observable<T> {

    const path = this.clean(url);

    // USER SIGNUP
    if (path === '/auth/signup') {

      const users = this.read('users');

      const email = String(data.email || '')
        .trim()
        .toLowerCase();

      if (
        users.some(
          u => String(u.email).toLowerCase() === email
        )
      ) {
        return this.fail(
          'An account with this email already exists.'
        );
      }

      const user = {
        user_id: this.nextId(users, 'user_id'),
        ...data,
        email,
        created_at: new Date().toISOString()
      };

      users.push(user);

      this.write('users', users);

      return of({
        success: true,
        message: 'Account created.'
      } as T);
    }

    // USER LOGIN
    if (path === '/auth/login') {

      const email = String(data.email || '')
        .trim()
        .toLowerCase();

      const user = this.read('users').find(
        u =>
          String(u.email).toLowerCase() === email &&
          u.password === data.password
      );

      return user
        ? of({
            token: 'local-user-session',
            user: this.publicUser(user)
          } as T)
        : this.fail('Invalid email or password.');
    }

    // ADD CATEGORY
    if (path === '/categories') {
      return of(
        this.insert('categories', {
          category_name: data.category_name
        }) as T
      );
    }

    // ADD COURSE
    if (path === '/courses') {
      return of(
        this.insert('courses', data) as T
      );
    }

    // CHECKOUT
    if (path === '/checkout') {

      const orders = this.read('orders');

      const orderId = this.nextId(
        orders,
        'record_id'
      );

      const orderNumber = `EDU-${Date.now()}`;

      const courses = this.read('courses');
      const orderItems = this.read('order_items');

      const items = Array.isArray(data.items)
        ? data.items
        : [];

      if (!items.length) {
        return this.fail('Your cart is empty.');
      }

      const normalizedItems = items.map((item: any) => {

        const course = courses.find((c: any) =>
          Number(c.course_id ?? c.id) ===
          Number(item.id ?? item.course_id)
        );

        const quantity = Math.max(
          1,
          Number(item.quantity) || 1
        );

        const price = Number(
          course?.price ?? item.price ?? 0
        );

        return {
          order_id: orderId,
          course_id: Number(
            course?.course_id ??
            item.id ??
            item.course_id
          ),
          course_title:
            course?.title ??
            item.title ??
            item.course_title ??
            'Course',
          quantity,
          price,
          subtotal: price * quantity
        };
      });

      const total = normalizedItems.reduce(
        (sum: number, item: any) =>
          sum + item.subtotal,
        0
      );

      orders.push({
        record_id: orderId,
        orderNumber,
        name: data.name,
        email: data.email,
        phone: data.phone,
        address: data.address,
        paymentMethod: data.paymentMethod,
        total,
        date: new Date().toISOString(),
        status: 'Completed'
      });

      normalizedItems.forEach((item: any) => {

        orderItems.push({
          ...item,
          order_item_id: this.nextId(
            orderItems,
            'order_item_id'
          )
        });

      });

      this.write('orders', orders);
      this.write('order_items', orderItems);

      return of({
        orderId,
        orderNumber,
        total,
        success: true
      } as T);
    }

    // CONTACT FORM
    if (path === '/contact') {

      this.insert('contact', {
        ...data,
        created_at: new Date().toISOString()
      });

      return of({
        success: true,
        message: 'Message saved on this device.'
      } as T);
    }

    // ADMIN LOGIN
    if (path === '/admin/login') {

      return data.email === 'admin@edupro.com' &&
        data.password === 'Admin@123'

        ? of({
            token: 'local-admin-session',
            admin: {
              name: 'EduPro Admin',
              email: data.email
            }
          } as T)

        : this.fail(
            'Invalid admin email or password.'
          );
    }

    return this.fail(
      `Unsupported local request: ${url}`
    );
  }

  // PUT REQUEST
  put<T>(url: string, data: any): Observable<T> {

    const path = this.clean(url);

    // EDIT USER PROFILE
    const profileMatch = path.match(
      /^\/auth\/profile\/(\d+)$/
    );

    if (profileMatch) {

      const userId = Number(profileMatch[1]);

      const users = this.read('users');

      const index = users.findIndex(
        user => Number(user.user_id) === userId
      );

      if (index === -1) {
        return this.fail(
          'User account not found.'
        );
      }

      const fullName = String(
        data.full_name || ''
      ).trim();

      const email = String(
        data.email || ''
      ).trim().toLowerCase();

      const phone = String(
        data.phone || ''
      ).trim();

      if (!fullName || !email) {
        return this.fail(
          'Name and email are required.'
        );
      }

      // EMAIL VALIDATION
      const emailPattern =
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailPattern.test(email)) {
        return this.fail(
          'Please enter a valid email address.'
        );
      }

      // CHECK DUPLICATE EMAIL
      const emailExists = users.some(
        (user, i) =>
          i !== index &&
          String(user.email).toLowerCase() === email
      );

      if (emailExists) {
        return this.fail(
          'This email address is already registered.'
        );
      }

      // UPDATE PROFILE
      users[index] = {
        ...users[index],
        full_name: fullName,
        email,
        phone
      };

      this.write('users', users);

      return of({
        success: true,
        message: 'Profile updated successfully.',
        user: this.publicUser(users[index])
      } as T);
    }

    // UPDATE CATEGORY / COURSE / ADMIN
    const match =
      path.match(/^\/(categories|courses)\/(\d+)$/) ||
      path.match(/^\/admin\/tables\/([^/]+)\/(\d+)$/);

    if (!match) {
      return this.fail(
        `Unsupported local request: ${url}`
      );
    }

    const table = this.tableName(match[1]);
    const idField = this.idFields[table];

    const rows = this.read(table);

    const index = rows.findIndex(
      r => Number(r[idField]) === Number(match[2])
    );

    if (index < 0) {
      return this.fail('Record not found.');
    }

    rows[index] = {
      ...rows[index],
      ...data,
      [idField]: rows[index][idField]
    };

    this.write(table, rows);

    return of({
      success: true,
      message: 'Record updated successfully.'
    } as T);
  }

  // DELETE REQUEST
  delete<T>(url: string): Observable<T> {

    const path = this.clean(url);

    const match =
      path.match(/^\/(categories|courses)\/(\d+)$/) ||
      path.match(/^\/admin\/tables\/([^/]+)\/(\d+)$/);

    if (!match) {
      return this.fail(
        `Unsupported local request: ${url}`
      );
    }

    const table = this.tableName(match[1]);
    const idField = this.idFields[table];

    const rows = this.read(table).filter(
      r => Number(r[idField]) !== Number(match[2])
    );

    this.write(table, rows);

    return of({
      success: true,
      message: 'Record deleted successfully.'
    } as T);
  }

  // HELPER METHODS

  private clean(url: string): string {

    return url
      .split('?')[0]
      .replace(/^\/api/, '')
      .replace(/\/$/, '') || '/';
  }

  private tableName(name: string): string {

    return name === 'category'
      ? 'categories'
      : name;
  }

  private read(table: string): any[] {

    try {
      return JSON.parse(
        localStorage.getItem(
          this.keys[table] || `edupro_${table}`
        ) || '[]'
      );
    } catch {
      return [];
    }
  }

  private write(
    table: string,
    rows: any[]
  ): void {

    localStorage.setItem(
      this.keys[table] || `edupro_${table}`,
      JSON.stringify(rows)
    );
  }

  private nextId(
    rows: any[],
    field: string
  ): number {

    return rows.reduce(
      (max, row) =>
        Math.max(max, Number(row[field]) || 0),
      0
    ) + 1;
  }

  private insert(
    table: string,
    data: any
  ): any {

    const rows = this.read(table);
    const field = this.idFields[table];

    const row = {
      ...data,
      [field]: this.nextId(rows, field),
      created_at: new Date().toISOString()
    };

    rows.push(row);

    this.write(table, rows);

    return {
      success: true,
      message: 'Saved successfully.',
      data: row
    };
  }

  private courseView(c: any): any {

    const category = this.read('categories').find(
      x => x.category_id === Number(c.category_id)
    );

    return {
      ...c,
      id: c.course_id,
      category:
        category?.category_name || 'Uncategorized'
    };
  }

  private publicUser(user: any): any {

    const { password, ...safe } = user;

    return safe;
  }

  private orderTotal(items: any[]): number {

    const courses = this.read('courses');

    return (items || []).reduce(
      (sum, item) =>
        sum +
        Number(
          courses.find(
            c => Number(c.course_id) === Number(item.id)
          )?.price || 0
        ) * Number(item.quantity || 1),
      0
    );
  }

  private fail<T>(message: string): Observable<T> {

    return throwError(
      () => ({
        error: {
          message
        }
      })
    );
  }
}
