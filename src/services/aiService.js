import { getGenerativeModel, Schema } from 'firebase/ai';
import { ai } from './firebase';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, PAYMENT_METHODS } from '../utils/categories';
import { todayString } from '../utils/format';

const ALL_CATEGORIES = [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES];

const transactionSchema = Schema.object({
    properties: {
        title: Schema.string({ description: 'Short name of the shop, person or source, e.g. "Swiggy"' }),
        amount: Schema.number({ description: 'Amount in rupees, a positive number' }),
        type: Schema.enumString({ enum: ['expense', 'income'] }),
        category: Schema.enumString({ enum: ALL_CATEGORIES }),
        date: Schema.string({ description: 'Date in YYYY-MM-DD format' }),
        payment: Schema.enumString({ enum: PAYMENT_METHODS }),
        note: Schema.string({ description: 'Short extra detail, or an empty string' }),
    },
});

const model = getGenerativeModel(ai, {
    model: 'gemini-3.5-flash-lite',
    generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: transactionSchema,
    },
});


function cleanResult(data) {
  const type = data.type === 'income' ? 'income' : 'expense';
  const list = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
  const amount = Number(data.amount);

  return {
    type,
    title: String(data.title ?? '').trim(),
    amount: amount > 0 ? amount : 0,
    category: list.includes(data.category) ? data.category : list[list.length - 1],
    date: /^\d{4}-\d{2}-\d{2}$/.test(data.date) ? data.date : todayString(),
    payment: PAYMENT_METHODS.includes(data.payment) ? data.payment : PAYMENT_METHODS[0],
    note: String(data.note ?? '').trim(),
  };
}

export async function parseTransaction(text) {
    const prompt = `You turn one short money message from a user in India into a transaction.
        Today is ${todayString()}. Turn words like "yesterday" or "last Monday" into a real date.
        If the payment method is not mentioned, use "UPI".
        Message: "${text}"`;

    const result = await model.generateContent(prompt);
    return cleanResult(JSON.parse(result.response.text()));
}
const listSchema = Schema.object({
    properties: {
        items: Schema.array({
            items: Schema.object({
                properties: {
                    ...transactionSchema.properties,
                    confidence: Schema.enumString({
                        enum: ['high', 'medium', 'low'],
                    }),
                },
            }),
        }),
    },
});

const listModel = getGenerativeModel(ai,{
    model: 'gemini-3.5-flash-lite',
    generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: listSchema,
    },
});
export async function extractTransactions(text) {
    const prompt = `Find every money transaction
        in these bank SMS or statement lines from India.
        Today is ${todayString()}.
        Dates like 02-11-26 mean day-month-year.
        Use a short merchant name in Title Case as the title.
        Ignore OTPs, offers and balance-only messages.
        If a message appears twice, list it twice.
        If there are none, return an empty list.
        Text:
        ${text}`;

    const result = await listModel.generateContent(prompt);
    const data = JSON.parse(result.response.text());
    const items = data.items ?? [];

    return items.map((item) => ({
        ...cleanResult(item),
        confidence: item.confidence ?? 'medium',
    }));
}