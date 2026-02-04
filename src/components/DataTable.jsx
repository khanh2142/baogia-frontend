import React, { useState, useMemo } from 'react';
import { Table, Input, InputGroup } from 'rsuite';
import { Search, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const { Column, HeaderCell, Cell } = Table;

function cn(...inputs) {
    return twMerge(clsx(inputs));
}

const DataTable = ({
    columns,
    data,
    loading = false,
    emptyMessage = "Không có dữ liệu.",
    onRowClick,
    maxHeight = 600,
    className
}) => {
    const [sortColumn, setSortColumn] = useState();
    const [sortType, setSortType] = useState();

    const handleSortColumn = (sortColumn, sortType) => {
        setSortColumn(sortColumn);
        setSortType(sortType);
    };

    const sortedData = useMemo(() => {
        if (!data || !Array.isArray(data)) return [];
        let result = [...data];

        if (sortColumn && sortType) {
            result.sort((a, b) => {
                let x = a[sortColumn];
                let y = b[sortColumn];

                // Handle null/undefined
                if (x === null || x === undefined) x = '';
                if (y === null || y === undefined) y = '';

                // Handle numbers vs strings
                if (typeof x === 'string') x = x.toLowerCase();
                if (typeof y === 'string') y = y.toLowerCase();

                if (x < y) return sortType === 'asc' ? -1 : 1;
                if (x > y) return sortType === 'asc' ? 1 : -1;
                return 0;
            });
        }

        return result;
    }, [data, sortColumn, sortType]);

    return (
        <div className={cn("w-full bg-white dark:bg-slate-900 rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800", className)}>
            <Table
                virtualized
                autoHeight={!maxHeight}
                height={maxHeight}
                data={sortedData}
                loading={loading}
                onSortColumn={handleSortColumn}
                sortColumn={sortColumn}
                sortType={sortType}
                onRowClick={onRowClick}
                rowKey="id"
                renderEmpty={() => (
                    <div className="flex items-center justify-center p-20 text-slate-400 text-xs italic">
                        {loading ? (
                            <div className="flex flex-col items-center gap-3">
                                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                                <span>Đang tải dữ liệu...</span>
                            </div>
                        ) : emptyMessage}
                    </div>
                )}
                className="dark:bg-slate-900 dark:text-slate-300"
                rowClassName="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                headerHeight={50}
            >
                {columns.map((col, index) => {
                    const width = typeof col.width === 'string' ? parseInt(col.width) : col.width;
                    const flexGrow = col.flexGrow || (width ? 0 : 1);

                    return (
                        <Column
                            key={col.key || index}
                            dataKey={col.key}
                            width={width}
                            align={col.align}
                            sortable={true}
                            flexGrow={flexGrow}
                        >
                            <HeaderCell className="bg-slate-800 text-white font-bold text-xs uppercase ">
                                {col.label}
                            </HeaderCell>
                            <Cell
                                dataKey={col.key}
                                className="text-xs font-medium border-b border-slate-50 dark:border-slate-800">
                                {(rowData, rowIndex) => (
                                    col.render ? col.render(rowData[col.key], rowData, rowIndex) : rowData[col.key]
                                )}
                            </Cell>
                        </Column>
                    );
                })}
            </Table>
        </div>
    );
};

export default DataTable;
