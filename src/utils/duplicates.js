function sameTx(a, b) {
    return (
        a.title.toLowerCase() === b.title.toLowerCase() &&
        a.amount === b.amount &&
        a.date === b.date
    );
}

export function markDuplicates(rows, saved) {
    return rows.map((row, i) => {
        const before = rows.slice(0, i);
        const match = before.findIndex((r) => sameTx(r, row));

        if (match !== -1) {
            return {
                ...row,
                selected: false,
                duplicate: `Looks like a duplicate of row ${match + 1}`,
            };
        }
        if (saved.some((t) => sameTx(t, row))) {
            return {
                ...row,
                selected: false,
                duplicate: 'Already in your transactions',
            };
        }
        return { ...row, duplicate: '' };
    });
}