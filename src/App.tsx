import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Search, X, Users, RotateCcw } from 'lucide-react';
import { BoardState, ColumnColorId, VideoItem } from './types';
import { COLUMN_COLOR_ORDER, DEFAULT_BOARD_STATE } from './data/defaults';
import { BoardColumn } from './components/BoardColumn';
import { VideoModal } from './components/VideoModal';
import { NewColumnModal } from './components/NewColumnModal';

const STORAGE_KEY = 'acervo-videos-board-v1';

function loadBoardState(): BoardState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_BOARD_STATE;
    const parsed = JSON.parse(raw) as BoardState;
    if (
      parsed &&
      Array.isArray(parsed.columns) &&
      Array.isArray(parsed.creators) &&
      parsed.columns.length > 0
    ) {
      return parsed;
    }
  } catch {
    // fallback to default state
  }
  return DEFAULT_BOARD_STATE;
}

export default function App() {
  const [board, setBoard] = useState<BoardState>(loadBoardState);
  const [searchQuery, setSearchQuery] = useState('');
  const [creatorFilter, setCreatorFilter] = useState<string>('ALL');

  // Column drag-and-drop state
  const [draggingColId, setDraggingColId] = useState<string | null>(null);
  const [dropTargetColId, setDropTargetColId] = useState<string | null>(null);

  // Add / Edit video modal state
  const [videoModalState, setVideoModalState] = useState<{
    isOpen: boolean;
    mode: 'create' | 'edit';
    columnId: string;
    item: VideoItem | null;
  }>({
    isOpen: false,
    mode: 'create',
    columnId: '',
    item: null,
  });

  // New column modal state
  const [isNewColModalOpen, setIsNewColModalOpen] = useState(false);

  // Creator manager popover state
  const [showCreatorsManager, setShowCreatorsManager] = useState(false);
  const [newGlobalCreator, setNewGlobalCreator] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(board));
    } catch {
      // ignore storage quota errors
    }
  }, [board]);

  const nextDefaultColor: ColumnColorId = useMemo(() => {
    const used = new Set(board.columns.map((c) => c.colorId));
    const available = COLUMN_COLOR_ORDER.find((c) => !used.has(c));
    return available ?? COLUMN_COLOR_ORDER[board.columns.length % COLUMN_COLOR_ORDER.length];
  }, [board.columns]);

  // Column actions
  const handleAddColumn = (title: string, colorId: ColumnColorId) => {
    const newColId = `col-${Date.now()}`;
    setBoard((prev) => ({
      ...prev,
      columns: [
        ...prev.columns,
        {
          id: newColId,
          title,
          colorId,
          items: [],
        },
      ],
    }));
    setIsNewColModalOpen(false);
  };

  const handleRenameColumn = (columnId: string, newTitle: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId ? { ...col, title: newTitle } : col
      ),
    }));
  };

  const handleChangeColumnColor = (columnId: string, colorId: ColumnColorId) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId ? { ...col, colorId } : col
      ),
    }));
  };

  const handleDeleteColumn = (columnId: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.filter((col) => col.id !== columnId),
    }));
  };

  const moveColumnByOffset = (columnId: string, offset: -1 | 1) => {
    setBoard((prev) => {
      const idx = prev.columns.findIndex((c) => c.id === columnId);
      const targetIdx = idx + offset;
      if (idx === -1 || targetIdx < 0 || targetIdx >= prev.columns.length) {
        return prev;
      }
      const nextCols = [...prev.columns];
      const [moved] = nextCols.splice(idx, 1);
      nextCols.splice(targetIdx, 0, moved);
      return { ...prev, columns: nextCols };
    });
  };

  const handleDropColumn = (targetColId: string) => {
    if (!draggingColId || draggingColId === targetColId) {
      setDraggingColId(null);
      setDropTargetColId(null);
      return;
    }

    setBoard((prev) => {
      const fromIdx = prev.columns.findIndex((c) => c.id === draggingColId);
      const toIdx = prev.columns.findIndex((c) => c.id === targetColId);
      if (fromIdx === -1 || toIdx === -1) return prev;
      const nextCols = [...prev.columns];
      const [moved] = nextCols.splice(fromIdx, 1);
      nextCols.splice(toIdx, 0, moved);
      return { ...prev, columns: nextCols };
    });

    setDraggingColId(null);
    setDropTargetColId(null);
  };

  // Video item actions
  const handleSaveVideo = (data: {
    title: string;
    url: string;
    summary: string;
    sentTo: string[];
  }) => {
    const { mode, columnId, item } = videoModalState;
    if (mode === 'create') {
      const newVideo: VideoItem = {
        id: `vid-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: data.title,
        url: data.url,
        summary: data.summary,
        sentTo: data.sentTo,
        createdAt: Date.now(),
      };
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === columnId
            ? { ...col, items: [newVideo, ...col.items] }
            : col
        ),
      }));
    } else if (mode === 'edit' && item) {
      setBoard((prev) => ({
        ...prev,
        columns: prev.columns.map((col) =>
          col.id === columnId
            ? {
                ...col,
                items: col.items.map((existing) =>
                  existing.id === item.id
                    ? {
                        ...existing,
                        title: data.title,
                        url: data.url,
                        summary: data.summary,
                        sentTo: data.sentTo,
                      }
                    : existing
                ),
              }
            : col
        ),
      }));
    }

    setVideoModalState((prev) => ({ ...prev, isOpen: false, item: null }));
  };

  const handleQuickRenameVideo = (
    columnId: string,
    itemId: string,
    newTitle: string
  ) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId
          ? {
              ...col,
              items: col.items.map((item) =>
                item.id === itemId ? { ...item, title: newTitle } : item
              ),
            }
          : col
      ),
    }));
  };

  const handleDeleteVideo = (columnId: string, itemId: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((col) =>
        col.id === columnId
          ? {
              ...col,
              items: col.items.filter((item) => item.id !== itemId),
            }
          : col
      ),
    }));
  };

  const handleToggleSent = (
    columnId: string,
    itemId: string,
    creator: string
  ) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((col) => {
        if (col.id !== columnId) return col;
        return {
          ...col,
          items: col.items.map((item) => {
            if (item.id !== itemId) return item;
            const exists = item.sentTo.includes(creator);
            return {
              ...item,
              sentTo: exists
                ? item.sentTo.filter((c) => c !== creator)
                : [...item.sentTo, creator],
            };
          }),
        };
      }),
    }));
  };

  const handleToggleHiddenVideo = (columnId: string, itemId: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: prev.columns.map((col) => {
        if (col.id !== columnId) return col;
        return {
          ...col,
          items: col.items.map((item) =>
            item.id === itemId ? { ...item, hidden: !item.hidden } : item
          ),
        };
      }),
    }));
  };

  const handleAddCreator = (rawName: string) => {
    const clean = rawName.trim();
    if (!clean) return;
    setBoard((prev) => {
      if (
        prev.creators.some(
          (c) => c.toLowerCase() === clean.toLowerCase()
        )
      ) {
        return prev;
      }
      return {
        ...prev,
        creators: [...prev.creators, clean],
      };
    });
  };

  const handleRemoveCreator = (name: string) => {
    setBoard((prev) => ({
      ...prev,
      creators: prev.creators.filter((c) => c !== name),
      columns: prev.columns.map((col) => ({
        ...col,
        items: col.items.map((item) => ({
          ...item,
          sentTo: item.sentTo.filter((c) => c !== name),
        })),
      })),
    }));
    if (creatorFilter === name) {
      setCreatorFilter('ALL');
    }
  };

  const filterItems = (items: VideoItem[]) => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.sentTo.some((c) => c.toLowerCase().includes(q));

      const matchesCreator =
        creatorFilter === 'ALL'
          ? true
          : creatorFilter === 'UNSENT'
          ? item.sentTo.length === 0
          : item.sentTo.includes(creatorFilter);

      return matchesQuery && matchesCreator;
    });
  };

  const activeModalColumnTitle =
    board.columns.find((c) => c.id === videoModalState.columnId)?.title ?? '';

  const totalVideos = board.columns.reduce(
    (sum, col) => sum + col.items.length,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#DFE3E8] text-slate-900">
      {/* Top Bar */}
      <header className="bg-white/90 backdrop-blur-sm border-b border-slate-300/80 px-6 py-3.5 flex items-center justify-between gap-8 sticky top-0 z-30">
        <div className="flex items-center gap-4 min-w-0">
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Acervo de Vídeos
          </h1>
          <span className="hidden sm:inline text-sm text-slate-500 tabular-nums whitespace-nowrap">
            {board.columns.length} colunas · {totalVideos} vídeos
          </span>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setIsNewColModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nova Coluna</span>
          </button>
        </div>
      </header>

      {/* Workspace Filter & Creator Toolbar */}
      <div className="px-6 py-3.5 bg-[#E8EBEF] border-b border-slate-300/70 flex flex-wrap items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full sm:w-80">
          <Search
            className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar título, resumo ou nome..."
            aria-label="Buscar vídeos"
            className="w-full rounded-lg bg-white border border-slate-300 pl-10 pr-9 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filter by Sent Recipient */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-slate-600 mr-1">
            Filtrar envio:
          </span>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/80 rounded-lg">
            <button
              type="button"
              onClick={() => setCreatorFilter('ALL')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                creatorFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos
            </button>
            <button
              type="button"
              onClick={() => setCreatorFilter('UNSENT')}
              className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                creatorFilter === 'UNSENT'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Não enviados
            </button>
            {board.creators.map((creator) => (
              <button
                key={creator}
                type="button"
                onClick={() => setCreatorFilter(creator)}
                className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  creatorFilter === creator
                    ? 'bg-amber-400 text-slate-950 shadow-xs'
                    : 'text-slate-700 hover:text-slate-950'
                }`}
              >
                {creator}
              </button>
            ))}
          </div>

          {/* Manage Creators Toggle */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowCreatorsManager((v) => !v)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-300 hover:border-slate-400 text-xs font-semibold text-slate-700 transition-colors whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5" />
              <span>Nomes ({board.creators.length})</span>
            </button>

            {showCreatorsManager && (
              <div className="absolute right-0 top-10 z-40 w-72 rounded-xl bg-white border border-slate-200 shadow-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    Lista de Envios
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowCreatorsManager(false)}
                    aria-label="Fechar lista de nomes"
                    className="text-slate-400 hover:text-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (newGlobalCreator.trim()) {
                      handleAddCreator(newGlobalCreator);
                      setNewGlobalCreator('');
                    }
                  }}
                  className="flex gap-1.5 mb-3"
                >
                  <input
                    type="text"
                    value={newGlobalCreator}
                    onChange={(e) => setNewGlobalCreator(e.target.value)}
                    placeholder="Adicionar nome..."
                    className="flex-1 min-w-0 rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold"
                  >
                    Adicionar
                  </button>
                </form>

                <ul className="space-y-1.5 max-h-48 overflow-y-auto">
                  {board.creators.map((creator) => (
                    <li
                      key={creator}
                      className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-slate-100 text-sm text-slate-800"
                    >
                      <span className="font-medium truncate">{creator}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCreator(creator)}
                        title={`Remover ${creator}`}
                        aria-label={`Remover ${creator}`}
                        className="text-slate-400 hover:text-rose-600 p-0.5"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {(searchQuery || creatorFilter !== 'ALL') && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setCreatorFilter('ALL');
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpar filtros</span>
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Columns Canvas (columns ONLY grow vertically) */}
      <main className="flex-1 overflow-x-auto board-scroll p-6">
        <div className="flex items-start gap-6 min-w-max pb-6">
          {board.columns.map((column, idx) => {
            const visibleItems = filterItems(column.items);
            return (
              <BoardColumn
                key={column.id}
                column={column}
                items={visibleItems}
                totalItemCount={column.items.length}
                creators={board.creators}
                index={idx}
                totalColumns={board.columns.length}
                isDragging={draggingColId === column.id}
                isDropTarget={
                  dropTargetColId === column.id && draggingColId !== column.id
                }
                onDragStart={(colId) => setDraggingColId(colId)}
                onDragOver={(e, colId) => {
                  e.preventDefault();
                  if (draggingColId && draggingColId !== colId) {
                    setDropTargetColId(colId);
                  }
                }}
                onDrop={handleDropColumn}
                onDragEnd={() => {
                  setDraggingColId(null);
                  setDropTargetColId(null);
                }}
                onMoveLeft={() => moveColumnByOffset(column.id, -1)}
                onMoveRight={() => moveColumnByOffset(column.id, 1)}
                onRenameColumn={(newTitle) =>
                  handleRenameColumn(column.id, newTitle)
                }
                onChangeColor={(colorId) =>
                  handleChangeColumnColor(column.id, colorId)
                }
                onDeleteColumn={() => handleDeleteColumn(column.id)}
                onOpenAddVideo={() =>
                  setVideoModalState({
                    isOpen: true,
                    mode: 'create',
                    columnId: column.id,
                    item: null,
                  })
                }
                onEditVideo={(item) =>
                  setVideoModalState({
                    isOpen: true,
                    mode: 'edit',
                    columnId: column.id,
                    item,
                  })
                }
                onQuickRenameVideo={(itemId, newTitle) =>
                  handleQuickRenameVideo(column.id, itemId, newTitle)
                }
                onDeleteVideo={(itemId) =>
                  handleDeleteVideo(column.id, itemId)
                }
                onToggleSent={(itemId, creator) =>
                  handleToggleSent(column.id, itemId, creator)
                }
                onToggleHiddenVideo={(itemId) =>
                  handleToggleHiddenVideo(column.id, itemId)
                }
                onAddCreator={handleAddCreator}
                onRemoveCreator={handleRemoveCreator}
              />
            );
          })}

          {/* Add Column "+" Button on the right (matching user mockup) */}
          <div className="shrink-0 self-start pt-32 pl-2 pr-6">
            <button
              type="button"
              onClick={() => setIsNewColModalOpen(true)}
              title="Adicionar nova coluna"
              aria-label="Adicionar nova coluna"
              className="w-16 h-16 rounded-full bg-slate-600/80 hover:bg-slate-800 text-white shadow-md hover:shadow-lg flex items-center justify-center transition-all duration-150 hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-900"
            >
              <Plus className="w-8 h-8 stroke-[2.2]" />
            </button>
          </div>
        </div>
      </main>

      {/* Add / Edit Video Modal */}
      <VideoModal
        isOpen={videoModalState.isOpen}
        mode={videoModalState.mode}
        columnTitle={activeModalColumnTitle}
        initialItem={videoModalState.item}
        creators={board.creators}
        onClose={() =>
          setVideoModalState((prev) => ({ ...prev, isOpen: false, item: null }))
        }
        onSave={handleSaveVideo}
      />

      {/* New Column Modal */}
      <NewColumnModal
        isOpen={isNewColModalOpen}
        defaultColorId={nextDefaultColor}
        onClose={() => setIsNewColModalOpen(false)}
        onCreate={handleAddColumn}
      />
    </div>
  );
}
