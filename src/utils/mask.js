export function maskAccountNumbers(text) {
    return text
        .replace(/X+\d{3,6}/gi, 'XXXX')
        .replace(/\d{9,18}/g, 'XXXX');
}