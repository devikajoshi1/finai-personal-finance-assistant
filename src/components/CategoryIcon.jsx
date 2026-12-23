import {
    Car,
    Clapperboard,
    HeartPulse,
    House,
    Receipt,
    ShoppingBag,
    Tag,
    Utensils,
} from 'lucide-react';

const ICONS = {
    Food: Utensils,
    Transport: Car,
    Rent: House,
    Shopping: ShoppingBag,
    Bills: Receipt,
    Entertainment: Clapperboard,
    Health: HeartPulse,
};

function CategoryIcon({ category, size = 18, className }) {
    const Icon = ICONS[category] ?? Tag;
    return <Icon size={size} className={className} />;
}

export default CategoryIcon;
