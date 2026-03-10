// SQLite 存储 tags 为 JSON 字符串, 需要解析
export function parseEquipment(eq: any) {
  if (!eq) return eq;
  return {
    ...eq,
    tags: typeof eq.tags === 'string' ? JSON.parse(eq.tags) : eq.tags,
    noAdjacentTags: typeof eq.noAdjacentTags === 'string' ? JSON.parse(eq.noAdjacentTags) : eq.noAdjacentTags,
    specs: typeof eq.specs === 'string' ? JSON.parse(eq.specs) : eq.specs,
  };
}

export function parseEquipments(eqs: any[]) {
  return eqs.map(parseEquipment);
}
