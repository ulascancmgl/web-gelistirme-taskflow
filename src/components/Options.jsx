/** @param {{ items: ReadonlyArray<{ value: string, label: string }> }} props */
export default function Options({ items }) {
  return items.map(({ value, label }) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}
