export const generateUniqueId = () =>
  Date.now().toString() + Math.random().toString(36).substring(2, 10);
