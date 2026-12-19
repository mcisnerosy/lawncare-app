import type { ReactNode } from "react";

export interface Column<Row> {
  header: string;
  cell: (row: Row) => ReactNode;
}

interface DataTableProps<Row> {
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string | number;
  emptyText: string;
  isHighlighted?: (row: Row) => boolean;
}

// On narrow screens CSS stacks each row into a card. That would make browsers drop
// the table semantics, so the roles are spelled out to keep them for screen readers.
export function DataTable<Row>({ caption, columns, rows, rowKey, emptyText, isHighlighted }: DataTableProps<Row>)
{
  if (rows.length === 0)
  {
    return <p className="empty-state">{emptyText}</p>;
  }

  return (
    <table role="table" className="data-table">
      <caption className="visually-hidden">{caption}</caption>
      <thead role="rowgroup">
        <tr role="row">
          {columns.map((column) => <th role="columnheader" scope="col" key={column.header}>{column.header}</th>)}
        </tr>
      </thead>
      <tbody role="rowgroup">
        {rows.map((row) => (
          <tr role="row" key={rowKey(row)} className={isHighlighted?.(row) ? "highlighted" : undefined}>
            {columns.map((column) => (
              <td role="cell" key={column.header} data-label={column.header}>{column.cell(row)}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
