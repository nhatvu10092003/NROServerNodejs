// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export const registry = {};

export function registerService(name, instance) {
  registry[name] = instance;
  return instance;
}

export function getService(name) {
  return registry[name];
}
