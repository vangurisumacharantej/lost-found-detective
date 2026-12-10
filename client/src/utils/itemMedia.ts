import backpackImg from '../assets/items/backpack.jpg';
import booksImg from '../assets/items/books.jpg';
import bottleImg from '../assets/items/bottle.jpg';
import campusImg from '../assets/items/campus.jpg';
import earbudsFoundImg from '../assets/items/earbuds-found.jpg';
import earbudsLostImg from '../assets/items/earbuds-lost.jpg';
import glassesReadingImg from '../assets/items/glasses-reading.jpg';
import sunglassesImg from '../assets/items/glasses.jpg';
import handbagImg from '../assets/items/handbag.jpg';
import headphonesImg from '../assets/items/headphones.jpg';
import jacketImg from '../assets/items/jacket.jpg';
import keysImg from '../assets/items/keys.jpg';
import laptopImg from '../assets/items/laptop.jpg';
import pencilImg from '../assets/items/pencil.jpg';
import phoneImg from '../assets/items/phone.jpg';
import walletImg from '../assets/items/wallet.jpg';
import watchImg from '../assets/items/watch.jpg';
import type { ItemCategory } from '../types/domain';

export const ITEM_MEDIA = {
  campus: campusImg,
  earbudsLost: earbudsLostImg,
  earbudsFound: earbudsFoundImg,
  backpack: backpackImg,
  handbag: handbagImg,
  glassesReading: glassesReadingImg,
  sunglasses: sunglassesImg,
  wallet: walletImg,
  keys: keysImg,
  bottle: bottleImg,
  watch: watchImg,
  headphones: headphonesImg,
  phone: phoneImg,
  laptop: laptopImg,
  pencil: pencilImg,
  books: booksImg,
  jacket: jacketImg,
} as const;

export interface SamplePhotoPreset {
  id: string;
  label: string;
  category: ItemCategory;
  imageUrl: string;
}

export const SAMPLE_PHOTO_PRESETS: SamplePhotoPreset[] = [
  {
    id: 'preset-earbuds',
    label: 'Wireless Earbuds',
    category: 'electronics',
    imageUrl: ITEM_MEDIA.earbudsLost,
  },
  {
    id: 'preset-backpack',
    label: 'Commuter Backpack',
    category: 'bags',
    imageUrl: ITEM_MEDIA.backpack,
  },
  {
    id: 'preset-handbag',
    label: 'Chain Handbag',
    category: 'bags',
    imageUrl: ITEM_MEDIA.handbag,
  },
  {
    id: 'preset-glasses',
    label: 'Reading Glasses',
    category: 'accessories',
    imageUrl: ITEM_MEDIA.glassesReading,
  },
  {
    id: 'preset-wallet',
    label: 'Leather Card Wallet',
    category: 'documents',
    imageUrl: ITEM_MEDIA.wallet,
  },
  {
    id: 'preset-watch',
    label: 'Smartwatch',
    category: 'electronics',
    imageUrl: ITEM_MEDIA.watch,
  },
  {
    id: 'preset-keys',
    label: 'Keys & Tag',
    category: 'miscellaneous',
    imageUrl: ITEM_MEDIA.keys,
  },
  {
    id: 'preset-headphones',
    label: 'Headphones',
    category: 'electronics',
    imageUrl: ITEM_MEDIA.headphones,
  },
  {
    id: 'preset-books',
    label: 'Hardcover Books',
    category: 'miscellaneous',
    imageUrl: ITEM_MEDIA.books,
  },
  {
    id: 'preset-bottle',
    label: 'Water Bottle',
    category: 'miscellaneous',
    imageUrl: ITEM_MEDIA.bottle,
  },
  {
    id: 'preset-laptop',
    label: 'Laptop & Desk Gear',
    category: 'electronics',
    imageUrl: ITEM_MEDIA.laptop,
  },
];

export function getFallbackPhotoForCategory(category: ItemCategory): string {
  switch (category) {
    case 'electronics':
      return ITEM_MEDIA.headphones;
    case 'accessories':
      return ITEM_MEDIA.glassesReading;
    case 'bags':
      return ITEM_MEDIA.backpack;
    case 'documents':
      return ITEM_MEDIA.wallet;
    case 'clothing':
      return ITEM_MEDIA.jacket;
    case 'miscellaneous':
      return ITEM_MEDIA.bottle;
  }
}
