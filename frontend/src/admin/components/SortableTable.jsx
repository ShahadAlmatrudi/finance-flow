import { useState } from "react";
import SortIcon from "./SortIcon";

// columns: [{ key, label, render?, sortable?, align? }]
export default function SortableTable({ columns, rows, initialSort, empty, pageSize = 50 }) {
  const [sort, setSort] = useState(initialSort);
  const [shown, setShown] = useState(pageSize);

  const sorted = [...rows].sort((a, b) => {
    const [x, y] = [a[sort.key], b[sort.key]];
    const order =
      typeof x === "number" ? x - y : String(x ?? "").localeCompare(String(y ?? ""));
    return sort.direction === "asc" ? order : -order;
  });

  const changeSort = (key) =>
    setSort({ key, direction: sort.key === key && sort.direction === "asc" ? "desc" : "asc" });

  if (rows.length === 0) return <p className="admin-empty-state">{empty}</p>;

  return (
    <>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              {columns.map(({ key, label, sortable = true, align }) => (
                <th
                  key={key}
                  className={align}
                  aria-sort={
                    sort.key === key ? (sort.direction === "asc" ? "ascending" : "descending") : undefined
                  }
                >
                  {sortable ? (
                    <button type="button" className="sort-btn" onClick={() => changeSort(key)}>
                      {label}
                      <SortIcon active={sort.key === key} direction={sort.direction} />
                    </button>
                  ) : (
                    label
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sorted.slice(0, shown).map((row) => (
              <tr key={row._id || row.name}>
                {columns.map(({ key, render, align }) => (
                  <td key={key} className={align}>{render ? render(row) : row[key]}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {rows.length > shown && (
        <button type="button" className="admin-secondary-btn" onClick={() => setShown(shown + pageSize)}>
          Show more
        </button>
      )}
    </>
  );
}
