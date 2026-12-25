export interface DrinkSpec {
  id: string;
  name: string;
  brand: 'Monster' | 'Red Bull' | 'Volt';
  volumeMl: number;
  caffeineMg: number;
  taurineMg: number;
  sugarG: number;
  caloriesKcal: number;
  priceRub: number;
  flavorTag: string;
  description: string;
}

export const DRINKS_CATALOG: DrinkSpec[] = [
  {
    id: 'monster-ultra-paradise',
    name: 'Monster Ultra Paradise',
    brand: 'Monster',
    volumeMl: 500,
    caffeineMg: 150,
    taurineMg: 2000,
    sugarG: 0,
    caloriesKcal: 14,
    priceRub: 169,
    flavorTag: 'Киви · Лайм · Огурец',
    description: 'Освежающий тропический вкус без сахара и лишних калорий с мягким цитрусовым финишем.',
  },
  {
    id: 'monster-mango-loco',
    name: 'Monster Mango Loco',
    brand: 'Monster',
    volumeMl: 500,
    caffeineMg: 160,
    taurineMg: 2000,
    sugarG: 55,
    caloriesKcal: 240,
    priceRub: 179,
    flavorTag: 'Сочный манго · Тропики',
    description: 'Насыщенный сокосодержащий энергетик с ярким вкусом спелого манго и экзотических фруктов.',
  },
  {
    id: 'monster-energy-original',
    name: 'Monster Energy Original',
    brand: 'Monster',
    volumeMl: 500,
    caffeineMg: 160,
    taurineMg: 2000,
    sugarG: 54,
    caloriesKcal: 235,
    priceRub: 165,
    flavorTag: 'Классический · Сладкий',
    description: 'Классическая формула Monster с плотным характерным вкусом и мощным зарядом бодрости.',
  },
  {
    id: 'red-bull-classic',
    name: 'Red Bull Classic',
    brand: 'Red Bull',
    volumeMl: 250,
    caffeineMg: 80,
    taurineMg: 1000,
    sugarG: 27,
    caloriesKcal: 115,
    priceRub: 149,
    flavorTag: 'Классический · Кисло-сладкий',
    description: 'Эталонный энергетик в компактной банке для быстрой концентрации перед работой или учебой.',
  },
  {
    id: 'red-bull-peach-edition',
    name: 'Red Bull Peach Edition',
    brand: 'Red Bull',
    volumeMl: 250,
    caffeineMg: 80,
    taurineMg: 1000,
    sugarG: 27,
    caloriesKcal: 112,
    priceRub: 159,
    flavorTag: 'Белый персик',
    description: 'Мягкий фруктовый вкус белого персика с фирменной кислинкой Red Bull.',
  },
  {
    id: 'red-bull-purple-edition',
    name: 'Red Bull Purple Edition',
    brand: 'Red Bull',
    volumeMl: 250,
    caffeineMg: 80,
    taurineMg: 1000,
    sugarG: 27,
    caloriesKcal: 114,
    priceRub: 159,
    flavorTag: 'Ягоды асаи',
    description: 'Яркий ягодный профиль асаи с умеренной сладостью и легким освежающим послевкусием.',
  },
  {
    id: 'neon-voltage',
    name: 'Neon Voltage',
    brand: 'Volt',
    volumeMl: 450,
    caffeineMg: 135,
    taurineMg: 1080,
    sugarG: 48,
    caloriesKcal: 205,
    priceRub: 119,
    flavorTag: 'Голубика · Гранат',
    description: 'Ягодный микс голубики и терпкого граната со сбалансированной дозировкой кофеина.',
  },
];
