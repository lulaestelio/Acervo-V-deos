import React, { useState, useEffect, useRef } from 'react';
import { X, Check, Link as LinkIcon, Type, FileText } from 'lucide-react';
import { VideoItem } from '../types';
import { normalizeSafeUrl } from '../utils/url';

interface VideoModalProps {
  isOpen: boolean;
  mode: 'create' | 'edit';
  columnTitle: string;
  initialItem?: VideoItem | null;
  creators: string[];
  onClose: () => void;
  onSave: (data: {
    title: string;
    url: string;
    summary: string;
    sentTo: string[];
  }) => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  mode,
  columnTitle,
  initialItem,
  creators,
  onClose,
  onSave,
}) => {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [summary, setSummary] = useState('');
  const [sentTo, setSentTo] = useState<string[]>([]);
  const [error, setError] = useState('');

  const titleInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle(initialItem?.title ?? '');
      setUrl(initialItem?.url ?? '');
      setSummary(initialItem?.summary ?? '');
      setSentTo(initialItem?.sentTo ?? []);
      setError('');
      setTimeout(() => {
        titleInputRef.current?.focus();
      }, 40);
    }
  }, [isOpen, initialItem]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const toggleCreator = (name: string) => {
    setSentTo((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('Informe a nomenclatura (título) do vídeo.');
      titleInputRef.current?.focus();
      return;
    }

    const cleanUrl = url.trim();
    let finalUrl = '';
    if (cleanUrl) {
      const normalized = normalizeSafeUrl(cleanUrl);
      if (!normalized) {
        setError('Link inválido. Use um endereço web válido (ex: https://...).');
        return;
      }
      finalUrl = normalized;
    }

    onSave({
      title: cleanTitle,
      url: finalUrl,
      summary: summary.trim(),
      sentTo,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/65 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700/80 shadow-2xl overflow-hidden text-white">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Coluna: {columnTitle}
            </p>
            <h2 id="video-modal-title" className="text-lg font-bold text-white">
              {mode === 'create' ? 'Adicionar Novo Vídeo' : 'Editar Vídeo'}
            </h2>
          </div>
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

          {/* Nomenclatura */}
          <div>
            <label
              htmlFor="video-title-input"
              className="flex items-center gap-2 text-sm font-semibold text-slate-100 mb-1.5"
            >
              <Type className="w-4 h-4 text-slate-400" aria-hidden="true" />
              Nomenclatura
            </label>
            <input
              ref={titleInputRef}
              id="video-title-input"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Gancho de academia nos 3s iniciais"
              className="w-full rounded-lg bg-slate-800/90 border border-slate-700 px-3.5 py-2.5 text-[0.9375rem] text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {/* Link */}
          <div>
            <label
              htmlFor="video-url-input"
              className="flex items-center gap-2 text-sm font-semibold text-slate-100 mb-1.5"
            >
              <LinkIcon className="w-4 h-4 text-slate-400" aria-hidden="true" />
              Link do vídeo
            </label>
            <input
              id="video-url-input"
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.instagram.com/reel/..."
              className="w-full rounded-lg bg-slate-800/90 border border-slate-700 px-3.5 py-2.5 text-[0.9375rem] text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="mt-1 text-xs text-slate-400">
              Ao clicar na nomenclatura na coluna, você será redirecionado para este link.
            </p>
          </div>

          {/* Resumo */}
          <div>
            <label
              htmlFor="video-summary-input"
              className="flex items-center gap-2 text-sm font-semibold text-slate-100 mb-1.5"
            >
              <FileText className="w-4 h-4 text-slate-400" aria-hidden="true" />
              Resumo
            </label>
            <textarea
              id="video-summary-input"
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Descreva os detalhes importantes: roupa, ângulo da câmera, texto na tela, ritmo..."
              className="w-full rounded-lg bg-slate-800/90 border border-slate-700 px-3.5 py-2.5 text-[0.9375rem] leading-relaxed text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
            />
          </div>

          {/* Enviado para (opcional) */}
          <div>
            <span className="block text-sm font-semibold text-slate-100 mb-2">
              Enviado para (opcional)
            </span>
            <div className="flex flex-wrap gap-2">
              {creators.map((creator) => {
                const active = sentTo.includes(creator);
                return (
                  <button
                    key={creator}
                    type="button"
                    onClick={() => toggleCreator(creator)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium border transition-colors ${
                      active
                        ? 'bg-amber-400 border-amber-300 text-slate-950 font-semibold'
                        : 'bg-slate-800 border-slate-600 text-slate-200 hover:border-slate-400'
                    }`}
                  >
                    {active && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                    <span>{creator}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Footer actions */}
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
              {mode === 'create' ? 'Adicionar Vídeo' : 'Salvar Alterações'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
