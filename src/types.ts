export type ColumnColorId =
  | 'emerald'
  | 'violet'
  | 'blue'
  | 'orange'
  | 'rose'
  | 'cyan'
  | 'indigo'
  | 'olive';

export interface ColumnColorTheme {
  id: ColumnColorId;
  label: string;
  accentHex: string;
  columnBg: string;
  cardBg: string;
  borderHex: string;
  buttonBg: string;
  buttonHoverBg: string;
}

export interface VideoItem {
  id: string;
  title: string;
  url: string;
  summary: string;
  sentTo: string[];
  createdAt: number;
  hidden?: boolean;
  highlighted?: boolean;
}

export interface BoardColumn {
  id: string;
  title: string;
  colorId: ColumnColorId;
  items: VideoItem[];
}

export interface BoardState {
  columns: BoardColumn[];
  creators: string[];
}
