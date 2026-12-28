/** Katman kuralları: pages -> components, hooks -> utils -> interfaces. Depoyu yalnızca main.jsx oluşturur. */
const layer = (name, from, to) => ({
  name,
  severity: 'error',
  from: { path: from },
  to: { path: to },
});

module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    layer('components-know-pages', '^src/components/', '^src/(pages|hooks|services)/|^src/(App|main)'),
    layer('services-know-ui', '^src/(services|utils)/', '^src/(pages|components|hooks)/|node_modules/react'),
    layer('store-is-injected', '^src/(pages|components|hooks|App)', '^src/services/'),
    layer('interfaces-are-leaf', '^src/interfaces/', '^src/(?!interfaces/)|node_modules/'),
  ],
  options: { doNotFollow: { path: 'node_modules' } },
};
