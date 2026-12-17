import type { ReactNode } from 'react';

export type TableColumn = { key: string; label: string };

/**
 * Wraps a chart with an accessible name and a visually hidden data table, so screen
 * reader users get the same numbers sighted users see.
 */
export function ChartFrame({
  label,
  columns,
  rows,
  height,
  children,
}: {
  label: string;
  columns: TableColumn[];
  rows: Array<Record<string, string | number>>;
  height: number;
  children: ReactNode;
}) {
  return (
    <figure aria-label={label} className="relative m-0">
      <div style={{ height }} aria-hidden>
        {children}
      </div>
      <div className="sr-only">
        <table>
          <caption>{label}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th key={c.key} scope="col">
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c.key}>{r[c.key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
}
