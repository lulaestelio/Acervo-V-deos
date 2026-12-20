import React, { useState, useEffect, useRef } from 'react';
import { X, Check } from 'lucide-react';
import { ColumnColorId } from '../types';
import { COLUMN_COLOR_ORDER, COLUMN_COLOR_THEMES } from '../data/defaults';

interface NewColumnModalProps {
  isOpen: boolean;
  defaultColorId: ColumnColorId;
  onClose: () => void;
  onCreate: (title: string, colorId: ColumnColorId) => void;
}

export const NewColumnModal: React.FC<NewColumnModalProps> = ({
  isOpen,
  defaultColorId,
  onClose,
  onCreate,
}) => {
  const [title, setTitle] = useState('');
  const [colorId, setColorId] = useState<ColumnColorId>(defaultColorId);
  const [error, setError] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setColorId(defaultColorId);
      setError('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [isOpen, defaultColorId]);

  useEffect(() => {
    if (!isOpen) return;
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = title.trim();
    if (!clean) {
      setError('Digite o nome da nova coluna.');
      inputRef.current?.focus();
      return;
    }
    onCreate(clean, colorId);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="new-column-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden text-white">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 id="new-column-modal-title" className="text-lg font-bold">
            Nova Coluna
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-lg bg-rose-500/15 border border-rose-500/40 px-3.5 py-2.5 text-sm text-rose-200"
            >
              {error}
            </div>
          )}

          <div>
            <label
              htmlFor="new-column-title"
              className="block text-sm font-semibold text-slate-100 mb-1.5"
            >
              Nome da coluna
            </label>
            <input
              ref={inputRef}
              id="new-column-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Trends de Áudio"
              className="w-full rounded-lg bg-slate-800/90 border border-slate-700 px-3.5 py-2.5 text-[0.9375rem] text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <span className="block text-sm font-semibold text-slate-100 mb-2.5">
              Cor da coluna
            </span>
            <div className="grid grid-cols-4 gap-2.5">
              {COLUMN_COLOR_ORDER.map((cId) => {
                const theme = COLUMN_COLOR_THEMES[cId];
                const selected = cId === colorId;
                return (
                  <button
                    key={cId}
                    type="button"
                    onClick={() => setColorId(cId)}
                    title={theme.label}
                    className={`h-11 rounded-xl border-2 flex items-center justify-center transition-all ${
                      selected
                        ? 'border-white scale-[1.03] shadow-md'
                        : 'border-white/15 opacity-85 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: theme.accentHex }}
                  >
                    {selected && <Check className="w-5 h-5 text-white drop-shadow" />}
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-xs text-slate-400">
              Selecionada: {COLUMN_COLOR_THEMES[colorId].label}
            </p>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg text-sm font-semibold bg-blue-600 hover:bg-blue-500 text-white transition-colors"
            >
              Criar Coluna
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
