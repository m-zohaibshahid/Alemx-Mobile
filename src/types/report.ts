export interface Category {
  id: string;
  title: string;
  description: string;
}

export interface CategoryListScreenProps {
  categories: Category[];
  screenTitle: string;
  onSelectCategory: (category: Category) => void;
  navigationRoute?: string;
}
