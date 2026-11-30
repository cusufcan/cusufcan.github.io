import type { Locale } from '../../i18n';

const en = {
  note: 'Interactive demo · sample data', reset: 'Reset',
  kilo: {
    today: 'Today', trend: 'Your weight trend', latest: 'Last weigh-in',
    todayWeight: 'Today’s weigh-in', chart: 'Weigh-ins and trend', log: 'Log weight',
    weight: 'Current weight (kg)', add: 'Add entry', error: 'Enter a valid weight (1–500)',
  },
  money: {
    summary: 'Summary', net: '{month} net', spent: '{percent}% of income spent',
    income: 'Income', expense: 'Expenses', budgets: 'Budgets',
    categories: ['Eating out', 'Groceries', 'Bills'], add: 'Add expense', category: 'Category',
    amount: 'Amount', save: 'Save', cancel: 'Cancel', error: 'Enter a valid amount',
  },
  menu: { today: 'Today', main: 'Main dish', total: 'Menu total {calories} kcal', vegetarian: 'Vegetarian option' },
};

export const demoLabels: Record<Locale, typeof en> = {
  en,
  tr: {
    note: 'Etkileşimli demo · örnek veri', reset: 'Sıfırla',
    kilo: {
      today: 'Bugün', trend: 'Kilo eğilimin', latest: 'Son ölçüm', todayWeight: 'Bugünkü ölçüm',
      chart: 'Ölçümler ve eğilim', log: 'Kilo kaydı', weight: 'Mevcut kilo (kg)',
      add: 'Kayıt ekle', error: 'Geçerli bir kilo gir (1–500)',
    },
    money: {
      summary: 'Özet', net: '{month} neti', spent: 'Gelirin %{percent}’i harcandı',
      income: 'Gelir', expense: 'Gider', budgets: 'Bütçeler',
      categories: ['Yeme içme', 'Market', 'Faturalar'], add: 'Harcama ekle', category: 'Kategori',
      amount: 'Tutar', save: 'Kaydet', cancel: 'Vazgeç', error: 'Geçerli bir tutar gir',
    },
    menu: { today: 'Bugün', main: 'Ana yemek', total: 'Menü toplamı {calories} kcal', vegetarian: 'Vejetaryen seçenek' },
  },
};
