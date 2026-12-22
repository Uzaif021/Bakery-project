/**
 * Generic admin data table.
 * columns: Array<{ key, header, render?(row), className?, headerClassName? }>
 */
export default function DataTable({ columns = [], rows = [], rowKey = (row, index) => row.id || index, caption, emptyState, rowClassName }) {
  if (!rows || rows.length === 0) {
    return emptyState || null;
  }
  return (
    <div className="card overflow-hidden">
      <div className="relative overflow-x-auto">
        <table className="min-w-full divide-y divide-beige text-left text-sm">
          {caption ? <caption className="sr-only">{caption}</caption> : null}
          <thead className="bg-cream/70">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  scope="col"
                  className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-dark/70 ${col.headerClassName || ''}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-beige/70">
            {rows.map((row, index) => (
              <tr
                key={rowKey(row, index)}
                className={`transition hover:bg-cream/40 ${
                  typeof rowClassName === 'function' ? rowClassName(row) || '' : ''
                }`}
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-4 py-3 align-middle ${col.className || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
