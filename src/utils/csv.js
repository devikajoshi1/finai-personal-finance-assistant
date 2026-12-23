const COLUMNS = ['date', 'title', 'type', 'category', 'amount', 'payment', 'note'];

// Wrap a value in quotes and double any quotes inside, so commas don't break columns.
function cell(value) {
    const text = String(value ?? '');
    return `"${text.replaceAll('"', '""')}"`;
}

export function toCsv(transactions) {
    const header = COLUMNS.join(',');
    const lines = transactions.map((t) => COLUMNS.map((c) => cell(t[c])).join(','));
    return [header, ...lines].join('\n');
}

export function downloadFile(name, text) {
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    link.click();
    URL.revokeObjectURL(url);
}
