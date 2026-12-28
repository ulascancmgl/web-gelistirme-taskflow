/** Katman kuralları: pages -> components -> interfaces. */
const layer = (name, from, to) => ({
  name,
  severity: 'error',
  from: { path: from },
  to: { path: to },
});

module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    layer('components-know-pages', '^src/components/', '^src/(pages/|App|main)'),
    layer('interfaces-are-leaf', '^src/interfaces/', '^src/(?!interfaces/)|node_modules/'),
  ],
  options: { doNotFollow: { path: 'node_modules' } },
};
