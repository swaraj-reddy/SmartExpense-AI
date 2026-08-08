'use client';

const KEYS = {
  active: 'smartExpense.guest.active',
  profile: 'smartExpense.guest.profile',
  receipts: 'smartExpense.guest.receipts',
  chat: 'smartExpense.guest.chat',
};

export const guestStore = {
  isGuestMode(): boolean {
    if (typeof window === 'undefined') return false;
    return localStorage.getItem(KEYS.active) === 'true';
  },

  setGuestMode(active: boolean): void {
    if (typeof window === 'undefined') return;

    if (active) {
      localStorage.setItem(KEYS.active, 'true');
      // Set cookie for middleware routing access
      document.cookie = "smartexpense.guest=true; path=/; max-age=2592000; SameSite=Lax; Secure";
      this.initGuestData();
    } else {
      localStorage.removeItem(KEYS.active);
      // Remove cookie to trigger normal auth middleware redirects
      document.cookie = "smartexpense.guest=; path=/; max-age=0; SameSite=Lax; Secure";
    }
  },

  initGuestData(): void {
    if (typeof window === 'undefined') return;

    // Initialize guest profile if not already set
    if (!localStorage.getItem(KEYS.profile)) {
      const defaultProfile = {
        full_name: 'Guest User',
        email: 'guest@smartexpense.ai',
        monthly_budget: 8000,
        currency: 'INR',
      };
      localStorage.setItem(KEYS.profile, JSON.stringify(defaultProfile));
    }

    // Initialize default demo receipts if empty
    if (!localStorage.getItem(KEYS.receipts)) {
      const now = new Date();
      const formatLocal = (d: Date) => d.toISOString().split('T')[0];
      
      const date1 = new Date(now);
      date1.setDate(now.getDate() - 1); // Yesterday
      
      const date2 = new Date(now);
      date2.setDate(now.getDate() - 2); // 2 days ago
      
      const date3 = new Date(now);
      date3.setDate(now.getDate() - 4); // 4 days ago

      const demoReceipts = [
        {
          id: 'guest-rec-1',
          merchant: 'Whole Foods Market',
          amount: 4250,
          date: formatLocal(date1),
          category: 'groceries',
          paymentMethod: 'Credit Card',
          status: 'processed',
          items: [
            { name: 'Organic Salmon Filet', quantity: 1, price: 1500 },
            { name: 'Extra Virgin Olive Oil', quantity: 1, price: 1200 },
            { name: 'Organic Honey Crispy Apples', quantity: 2, price: 500 },
            { name: 'Almond Milk (Unsweetened)', quantity: 1, price: 250 },
            { name: 'Sourdough Bread', quantity: 2, price: 800 }
          ]
        },
        {
          id: 'guest-rec-2',
          merchant: 'Caffe Nero',
          amount: 480,
          date: formatLocal(date2),
          category: 'food',
          paymentMethod: 'UPI',
          status: 'processed',
          items: [
            { name: 'Cappuccino (Large)', quantity: 1, price: 220 },
            { name: 'Blueberry Crumble Muffin', quantity: 1, price: 260 }
          ]
        },
        {
          id: 'guest-rec-3',
          merchant: 'Uber Ride',
          amount: 850,
          date: formatLocal(date3),
          category: 'transport',
          paymentMethod: 'Paytm',
          status: 'processed',
          items: [
            { name: 'Ride to Airport', quantity: 1, price: 850 }
          ]
        }
      ];
      localStorage.setItem(KEYS.receipts, JSON.stringify(demoReceipts));
    }

    // Initialize empty chat history if not set
    if (!localStorage.getItem(KEYS.chat)) {
      localStorage.setItem(KEYS.chat, JSON.stringify([]));
    }
  },

  getGuestProfile() {
    if (typeof window === 'undefined') return null;
    const profile = localStorage.getItem(KEYS.profile);
    return profile ? JSON.parse(profile) : null;
  },

  updateGuestProfile(updatedFields: any): void {
    if (typeof window === 'undefined') return;
    const current = this.getGuestProfile() || {};
    const next = { ...current, ...updatedFields };
    localStorage.setItem(KEYS.profile, JSON.stringify(next));
  },

  getGuestReceipts(): any[] {
    if (typeof window === 'undefined') return [];
    const receipts = localStorage.getItem(KEYS.receipts);
    return receipts ? JSON.parse(receipts) : [];
  },

  saveGuestReceipt(receipt: any): void {
    if (typeof window === 'undefined') return;
    const receipts = this.getGuestReceipts();
    const idx = receipts.findIndex((r: any) => r.id === receipt.id);
    if (idx > -1) {
      receipts[idx] = receipt;
    } else {
      receipts.unshift(receipt);
    }
    localStorage.setItem(KEYS.receipts, JSON.stringify(receipts));
  },

  deleteGuestReceipt(id: string): void {
    if (typeof window === 'undefined') return;
    const receipts = this.getGuestReceipts();
    const filtered = receipts.filter((r: any) => r.id !== id);
    localStorage.setItem(KEYS.receipts, JSON.stringify(filtered));
  },

  clearGuestData(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(KEYS.active);
    localStorage.removeItem(KEYS.profile);
    localStorage.removeItem(KEYS.receipts);
    localStorage.removeItem(KEYS.chat);
    document.cookie = "smartexpense.guest=; path=/; max-age=0; SameSite=Lax; Secure";
  },
};
