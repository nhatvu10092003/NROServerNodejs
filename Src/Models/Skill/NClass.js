// Copyright (c) 2026 Nhat Vu
// Author: Nhat Vu
// Email: nhatvu10092003@outlook.com
// Phone: 0348253995
export class NClass {
  constructor() {
    this.classId = 0;
    this.name = '';
    this.skillTemplatess = [];
  }

  getSkillTemplate(tempId) {
    const t = this.skillTemplatess.find((s) => s.id === tempId);
    if (!t) throw new Error('Khong tim thay skill template ' + tempId + ' o class ' + this.classId);
    return t;
  }
}
