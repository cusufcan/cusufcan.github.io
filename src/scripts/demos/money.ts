import { scrollDemo } from './scroll';

export const income = 3_170_000;
export const initialExpenses = 2_207_665;
// Dining, groceries and bills, in the order shown in the Summary capture.
export const budgets = [
  { spent: 187_050, limit: 200_000 },
  { spent: 438_540, limit: 500_000 },
  { spent: 214_075, limit: 250_000 },
];

export function moneyFormatter(locale: string) {
  const tr = locale === 'tr';
  const number = new Intl.NumberFormat(tr ? 'tr-TR' : 'en-US');
  return (minor: number, signed = false) => {
    const whole = number.format(Math.floor(Math.abs(minor) / 100));
    const cents = String(Math.abs(minor) % 100).padStart(2, '0');
    const amount = `${whole}${tr ? ',' : '.'}${cents}`;
    const sign = minor < 0 ? '−' : signed && minor > 0 ? '+' : '';
    return tr ? `${sign}${amount}\u00a0₺` : `${sign}₺${amount}`;
  };
}

export const spentPercent = (spent: number, limit: number) => Math.round(100 * spent / limit);

function parseAmount(input: string, locale: string) {
  const raw = input.trim().replace(/^₺\s*|\s*₺$/g, '');
  const tr = locale === 'tr';
  const pattern = tr ? /^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/
    : /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/;
  if (!pattern.test(raw)) return 0;
  const [whole, fractional = ''] = raw.split(tr ? ',' : '.');
  return Number(whole.replace(/[,.]/g, '')) * 100 + Number(fractional.padEnd(2, '0'));
}

export function setupMoney(root: HTMLElement) {
  const format = moneyFormatter(root.lang);
  const open = root.querySelector<HTMLButtonElement>('[data-add]')!;
  const form = root.querySelector('form')!;
  const input = form.querySelector('input')!;
  const category = form.querySelector('select')!;
  const net = root.querySelector('[data-net]')!;
  const ratio = root.querySelector('[data-ratio]')!;
  const expense = root.querySelector('[data-expense]')!;
  const budgetRows = [...root.querySelectorAll<HTMLElement>('[data-budget]')];
  const added = budgets.map(() => 0);

  function draw() {
    const total = initialExpenses + added.reduce((sum, amount) => sum + amount, 0);
    net.textContent = format(income - total, true);
    ratio.textContent = root.dataset.spent!.replace('{percent}', String(spentPercent(total, income)));
    expense.textContent = format(total);
    budgetRows.forEach((row, index) => {
      const { spent, limit } = budgets[index];
      const amount = spent + added[index];
      const percent = spentPercent(amount, limit);
      row.querySelector('[data-budget-amount]')!.textContent = `${format(amount)} / ${format(limit)}`;
      const track = row.querySelector<HTMLElement>('[role="progressbar"]')!;
      track.style.setProperty('--fill', String(Math.min(1, amount / limit)));
      track.setAttribute('aria-valuenow', String(Math.min(100, percent)));
      track.setAttribute('aria-valuetext', `${percent}%`);
    });
  }

  function close(focusButton = false) {
    form.reset();
    input.setCustomValidity('');
    form.hidden = true;
    open.setAttribute('aria-expanded', 'false');
    if (focusButton) {
      open.focus({ preventScroll: true });
      // Keep the trigger visible even if it sits below the initial viewport on a small phone.
      const buttonBottom = root.scrollTop + open.getBoundingClientRect().bottom - root.getBoundingClientRect().top;
      scrollDemo(root, Math.max(0, buttonBottom - root.clientHeight + 28));
    }
  }

  open.addEventListener('click', () => {
    if (!form.hidden) {
      close(true);
      return;
    }
    form.hidden = false;
    open.setAttribute('aria-expanded', 'true');
    category.focus({ preventScroll: true });
    const formTop = root.scrollTop + form.getBoundingClientRect().top - root.getBoundingClientRect().top;
    scrollDemo(root, formTop - parseFloat(getComputedStyle(root).scrollPaddingTop));
  });
  input.addEventListener('input', () => input.setCustomValidity(''));
  form.querySelector('[data-cancel]')!.addEventListener('click', () => close(true));
  form.addEventListener('submit', event => {
    event.preventDefault();
    const amount = parseAmount(input.value, root.lang);
    const index = category.selectedIndex;
    const total = initialExpenses + added.reduce((sum, value) => sum + value, 0) + amount;
    if (amount <= 0 || !Number.isSafeInteger(total)) {
      input.setCustomValidity(root.dataset.error!);
      input.reportValidity();
      return;
    }
    added[index] += amount;
    draw();
    close(true);
  });
  root.querySelector('[data-reset]')!.addEventListener('click', () => {
    added.fill(0);
    draw();
    close();
  });
}
