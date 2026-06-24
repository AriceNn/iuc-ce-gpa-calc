const curriculumsMap = import.meta.glob('./*.js');

export async function getCurriculumAsync(departmentId) {
  if (!departmentId || departmentId === 'index') return {};
  const loader = curriculumsMap[`./${departmentId}.js`];
  if (!loader) return {};
  const mod = await loader();
  return mod.CURRICULUM;
}
