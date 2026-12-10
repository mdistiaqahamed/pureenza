// গ্রাহকের অর্ডারের তালিকা এই ফোন/ব্রাউজারেই সংরক্ষিত থাকে (লগইন লাগে না)
const KEY = "peMyOrders";

export const loadMyOrders = () => {
  try {
    const list = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(list) ? list : [];
  } catch {
    return [];
  }
};

export const saveMyOrder = (order) => {
  try {
    const rest = loadMyOrders().filter((item) => item.id !== order.id);
    localStorage.setItem(KEY, JSON.stringify([order, ...rest].slice(0, 20)));
  } catch {
    /* ব্রাউজার সংরক্ষণ বন্ধ থাকলে চুপচাপ বাদ */
  }
};
