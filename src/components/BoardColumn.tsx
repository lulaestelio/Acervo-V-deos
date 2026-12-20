import React, { useState, useRef, useEffect } from 'react';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  Palette,
  Pencil,
  Plus,
  Trash2,
} from 'lucide-react';
import { BoardColumn as BoardColumnType, ColumnColorId, VideoItem } from '../types';
import { COLUMN_COLOR_ORDER, COLUMN_COLOR_THEMES } from '../data/defaults';
import { VideoCard } from './VideoCard';

interface BoardColumnProps {
  column: BoardColumnType;
  items: VideoItem[];
  totalItemCount: number;
  creators: string[];
  index: number;
  totalColumns: number;
  isDragging: boolean;
  isDropTarget: boolean;
  onDragStart: (columnId: string) => void;
  onDragOver: (e: React.DragEvent, columnId: string) => void;
  onDrop: (columnId: string) => void;
  onDragEnd: () => void;
  onMoveLeft: () => void;
  onMoveRight: () => void;
  onRenameColumn: (title: string) => void;
  onChangeColor: (colorId: ColumnColorId) => void;
  onDeleteColumn: () => void;
  onOpenAddVideo: () => void;
  onEditVideo: (item: VideoItem) => void;
  onQuickRenameVideo: (itemId: string, newTitle: string) => void;
  onDeleteVideo: (itemId: string) => void;
  onToggleSent: (itemId: string, creator: string) => void;
  onToggleHiddenVideo: (itemId: string) => void;
  onAddCreator: (name: string) => void;
  onRemoveCreator: (name: string) => void;
}

export const BoardColumn: React.FC<BoardColumnProps> = ({
  column,
  items,
  totalItemCount,
  creators,
  index,
  totalColumns,
  isDragging,
  isDropTarget,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
  onMoveLeft,
  onMoveRight,
  onRenameColumn,
  onChangeColor,
  onDeleteColumn,
  onOpenAddVideo,
  onEditVideo,
  onQuickRenameVideo,
  onDeleteVideo,
  onToggleSent,
  onToggleHiddenVideo,
  onAddCreator,
  onRemoveCreator,
}) => {
  const theme = COLUMN_COLOR_THEMES[column.colorId] ?? COLUMN_COLOR_THEMES.emerald;

  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [confirmDeleteCol, setConfirmDeleteCol] = useState(false);
  const [showHidden, setShowHidden] = useState(false);

  const activeItems = items.filter((item) => !item.hidden);
  const hiddenItems = items.filter((item) => item.hidden);
  const totalActiveCount = column.items.filter((item) => !item.hidden).length;

  const titleInputRef = useRef<HTMLInputElement>(null);
  const colorPickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setTitleDraft(column.title);
  }, [column.title]);

  useEffect(() => {
    if (isEditingTitle) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (!showColorPicker) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (
        colorPickerRef.current &&
        !colorPickerRef.current.contains(e.target as Node)
      ) {
        setShowColorPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showColorPicker]);

  const commitColumnTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== column.title) {
      onRenameColumn(trimmed);
    } else {
      setTitleDraft(column.title);
    }
    setIsEditingTitle(false);
  };

  return (
    <section
      onDragOver={(e) => onDragOver(e, column.id)}
      onDrop={(e) => {
        e.preventDefault();
        onDrop(column.id);
      }}
      aria-label={`Coluna ${column.title}`}
      className={`w-[90vw] sm:w-[30.625rem] lg:w-[33.125rem] shrink-0 self-start rounded-2xl border overflow-visible transition-all duration-150 shadow-lg ${
        isDragging ? 'opacity-50 scale-[0.99]' : 'opacity-100'
      } ${isDropTarget ? 'ring-2 ring-amber-400 ring-offset-2 ring-offset-[#DFE3E8]' : ''}`}
      style={{
        backgroundColor: theme.columnBg,
        borderColor: theme.borderHex,
      }}
    >
      {/* Top column color bar */}
      <div
        className="h-2 w-full rounded-t-[0.9375rem]"
        style={{ backgroundColor: theme.accentHex }}
      />

      {/* Column Header & Controls */}
      <div
        draggable={!isEditingTitle}
        onDragStart={(e) => {
          e.dataTransfer.effectAllowed = 'move';
          e.dataTransfer.setData('text/plain', column.id);
          onDragStart(column.id);
        }}
        onDragEnd={onDragEnd}
        className="p-4 pb-3"
      >
        <div className="flex items-start justify-between gap-2">
          {/* Drag handle + Column Title */}
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <span
              title="Arraste para reordenar esta coluna"
              className="inline-flex items-center justify-center w-7 h-8 rounded-md text-slate-400 hover:text-white hover:bg-white/10 cursor-grab active:cursor-grabbing shrink-0"
            >
              <GripVertical className="w-4 h-4" />
            </span>

            {isEditingTitle ? (
              <input
                ref={titleInputRef}
                type="text"
                value={titleDraft}
                onChange={(e) => setTitleDraft(e.target.value)}
                onBlur={commitColumnTitle}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitColumnTitle();
                  } else if (e.key === 'Escape') {
                    setTitleDraft(column.title);
                    setIsEditingTitle(false);
                  }
                }}
                aria-label="Editar nome da coluna"
                className="w-full rounded-lg bg-black/40 border border-white/40 px-3 py-1 text-xl font-bold text-white focus:outline-none focus:ring-2 focus:ring-amber-400"
              />
            ) : (
              <div className="flex items-center gap-2 min-w-0">
                <h2
                  onClick={() => setIsEditingTitle(true)}
                  title="Clique para editar o nome da coluna"
                  className="text-xl sm:text-2xl font-bold tracking-tight text-white truncate cursor-pointer hover:text-amber-200 transition-colors"
                >
                  {column.title}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditingTitle(true)}
                  aria-label={`Renomear coluna ${column.title}`}
                  title="Renomear coluna"
                  className="inline-flex items-center justify-center w-7 h-7 rounded-md text-slate-300 hover:text-white hover:bg-white/15 transition-colors shrink-0"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          {/* Reorder arrows, color picker, delete column */}
          <div className="flex items-center gap-1 shrink-0 relative">
            <button
              type="button"
              onClick={onMoveLeft}
              disabled={index === 0}
              title="Mover coluna para a esquerda"
              aria-label={`Mover ${column.title} para a esquerda`}
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-25 disabled:pointer-events-none transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onMoveRight}
              disabled={index === totalColumns - 1}
              title="Mover coluna para a direita"
              aria-label={`Mover ${column.title} para a direita`}
              className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-300 hover:text-white hover:bg-white/10 disabled:opacity-25 disabled:pointer-events-none transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Color picker trigger */}
            <div ref={colorPickerRef} className="relative">
              <button
                type="button"
                onClick={() => setShowColorPicker((v) => !v)}
                title="Escolher cor da coluna"
                aria-label={`Escolher cor da coluna ${column.title}`}
                aria-expanded={showColorPicker}
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-200 hover:text-white hover:bg-white/10 transition-colors"
              >
                <Palette className="w-4 h-4" />
              </button>

              {showColorPicker && (
                <div
                  className="absolute right-0 top-10 z-30 w-56 rounded-xl bg-slate-900 border border-slate-700 p-3 shadow-2xl"
                  role="menu"
                  aria-label="Paleta de cores da coluna"
                >
                  <p className="text-xs font-semibold text-slate-300 mb-2.5">
                    Cor da coluna
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {COLUMN_COLOR_ORDER.map((cId) => {
                      const cTheme = COLUMN_COLOR_THEMES[cId];
                      const selected = cId === column.colorId;
                      return (
                        <button
                          key={cId}
                          type="button"
                          onClick={() => {
                            onChangeColor(cId);
                            setShowColorPicker(false);
                          }}
                          title={cTheme.label}
                          aria-label={cTheme.label}
                          className={`h-9 rounded-lg border-2 transition-transform hover:scale-105 flex items-center justify-center ${
                            selected ? 'border-white ring-2 ring-white/40' : 'border-white/20'
                          }`}
                          style={{ backgroundColor: cTheme.accentHex }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {totalColumns > 1 && (
              <button
                type="button"
                onClick={() => {
                  if (totalItemCount === 0) {
                    onDeleteColumn();
                  } else {
                    setConfirmDeleteCol((v) => !v);
                  }
                }}
                title="Excluir coluna"
                aria-label={`Excluir coluna ${column.title}`}
                className="inline-flex items-center justify-center w-8 h-8 rounded-md text-slate-400 hover:text-rose-300 hover:bg-rose-500/15 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Confirm delete column banner */}
        {confirmDeleteCol && (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-lg bg-rose-950/80 border border-rose-500/40 px-3 py-2 text-xs text-rose-100">
            <span>Excluir coluna e seus {totalItemCount} vídeos?</span>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setConfirmDeleteCol(false);
                  onDeleteColumn();
                }}
                className="px-2.5 py-1 rounded-md bg-rose-600 hover:bg-rose-500 text-white font-semibold"
              >
                Excluir
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteCol(false)}
                className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 text-slate-200"
              >
                Cancelar
              </button>
            </div>
          </div>
        )}

        {/* Adicionar Novo button + item count */}
        <div className="mt-3 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onOpenAddVideo}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-sm font-semibold text-white shadow-sm transition-all duration-150 hover:brightness-110 active:scale-[0.98] whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            style={{ backgroundColor: theme.buttonBg }}
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Adicionar Novo</span>
          </button>

          <span className="text-xs font-medium text-slate-300/80 tabular-nums">
            {activeItems.length === totalActiveCount
              ? `${totalActiveCount} ${totalActiveCount === 1 ? 'vídeo' : 'vídeos'}`
              : `${activeItems.length} de ${totalActiveCount} vídeos`}
          </span>
        </div>

        <div className="mt-3 border-b border-white/15" />
      </div>

      {/* Vertical Stack of Video Cards */}
      <div className="px-4 pb-4 flex flex-col gap-2">
        {activeItems.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/20 px-4 py-5 text-center">
            <p className="text-sm text-slate-300">
              {totalItemCount === 0
                ? 'Nenhum vídeo nesta coluna ainda.'
                : hiddenItems.length > 0 && totalActiveCount === 0
                ? 'Todos os vídeos desta coluna estão ocultos.'
                : 'Nenhum vídeo corresponde ao filtro atual.'}
            </p>
            {totalItemCount === 0 && (
              <button
                type="button"
                onClick={onOpenAddVideo}
                className="mt-2 text-sm font-semibold text-amber-300 hover:text-amber-200 underline underline-offset-4"
              >
                Adicionar primeiro vídeo
              </button>
            )}
          </div>
        ) : (
          activeItems.map((item) => (
            <VideoCard
              key={item.id}
              item={item}
              creators={creators}
              theme={theme}
              onToggleSent={(creator) => onToggleSent(item.id, creator)}
              onToggleHidden={() => onToggleHiddenVideo(item.id)}
              onEdit={() => onEditVideo(item)}
              onQuickRename={(newTitle) => onQuickRenameVideo(item.id, newTitle)}
              onDelete={() => onDeleteVideo(item.id)}
              onAddCreator={onAddCreator}
              onRemoveCreator={onRemoveCreator}
            />
          ))
        )}

        {/* Hidden items when expanded */}
        {showHidden && hiddenItems.length > 0 && (
          <div className="mt-1 pt-2 border-t border-white/10 flex flex-col gap-2">
            {hiddenItems.map((item) => (
              <VideoCard
                key={item.id}
                item={item}
                creators={creators}
                theme={theme}
                onToggleSent={(creator) => onToggleSent(item.id, creator)}
                onToggleHidden={() => onToggleHiddenVideo(item.id)}
                onEdit={() => onEditVideo(item)}
                onQuickRename={(newTitle) =>
                  onQuickRenameVideo(item.id, newTitle)
                }
                onDelete={() => onDeleteVideo(item.id)}
                onAddCreator={onAddCreator}
                onRemoveCreator={onRemoveCreator}
              />
            ))}
          </div>
        )}

        {/* Bottom-right "> Exibir ocultos" toggle */}
        {hiddenItems.length > 0 && (
          <div className="pt-1 flex justify-end">
            <button
              type="button"
              onClick={() => setShowHidden((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-medium text-slate-200 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded px-1 py-0.5"
            >
              {showHidden ? (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>
                {showHidden ? 'Ocultar ocultos' : 'Exibir ocultos'} ({hiddenItems.length})
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
