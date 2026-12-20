import React, { useState, useRef, useEffect } from 'react';
import { Check, Copy, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import { ColumnColorTheme, VideoItem } from '../types';
import { normalizeSafeUrl } from '../utils/url';

interface VideoCardProps {
  item: VideoItem;
  creators: string[];
  theme: ColumnColorTheme;
  onToggleSent: (creator: string) => void;
  onToggleHidden: () => void;
  onToggleHighlight: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddCreator: (name: string) => void;
  onRemoveCreator: (name: string) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  item,
  creators,
  theme,
  onToggleSent,
  onToggleHidden,
  onToggleHighlight,
  onEdit,
  onDelete,
  onAddCreator,
  onRemoveCreator,
}) => {
  const [isAddingCreator, setIsAddingCreator] = useState(false);
  const [newCreatorName, setNewCreatorName] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isSummaryExpanded, setIsSummaryExpanded] = useState(false);
  const [isSummaryOverflowing, setIsSummaryOverflowing] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const creatorInputRef = useRef<HTMLInputElement>(null);
  const summaryTextRef = useRef<HTMLParagraphElement>(null);
  const copyTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (isAddingCreator) {
      creatorInputRef.current?.focus();
    }
  }, [isAddingCreator]);

  useEffect(() => {
    if (isSummaryExpanded) return;
    const checkOverflow = () => {
      const el = summaryTextRef.current;
      if (!el) return;
      setIsSummaryOverflowing(el.scrollWidth > el.clientWidth + 1);
    };
    checkOverflow();
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [item.summary, isSummaryExpanded]);

  useEffect(() => {
    return () => {
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
    };
  }, []);

  const safeUrl = normalizeSafeUrl(item.url);
  const hasSummary = item.summary.trim().length > 0;

  const handleCopyLink = async () => {
    if (!safeUrl) return;
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(safeUrl);
        copied = true;
      }
    } catch {
      copied = false;
    }

    if (!copied) {
      const textarea = document.createElement('textarea');
      textarea.value = safeUrl;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        copied = document.execCommand('copy');
      } finally {
        document.body.removeChild(textarea);
      }
    }

    if (copied) {
      setCopiedLink(true);
      if (copyTimeoutRef.current !== null) {
        window.clearTimeout(copyTimeoutRef.current);
      }
      copyTimeoutRef.current = window.setTimeout(() => {
        setCopiedLink(false);
      }, 1800);
    }
  };

  const handleCreatorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newCreatorName.trim();
    if (trimmed) {
      onAddCreator(trimmed);
      setNewCreatorName('');
      setIsAddingCreator(false);
    }
  };

  return (
    <article
      className={`rounded-lg px-3 py-2 transition-colors duration-150 border space-y-1.5 ${
        item.hidden ? 'opacity-70 border-dashed' : ''
      }`}
      style={{
        backgroundColor: item.highlighted ? '#631A22' : theme.cardBg,
        borderColor: item.highlighted ? '#EF4444' : theme.borderHex,
      }}
    >
      {/* Top row: Video Title Link + Compact Actions */}
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            {safeUrl ? (
              <a
                href={safeUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Abrir link: ${safeUrl}`}
                className="text-[0.90625rem] font-semibold leading-tight text-amber-300 underline decoration-amber-300/60 underline-offset-3 hover:text-amber-200 hover:decoration-amber-200 transition-colors break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm"
              >
                {item.title || 'Título do vídeo'}
              </a>
            ) : (
              <button
                type="button"
                onClick={onEdit}
                title="Nenhum link adicionado ainda. Clique para adicionar link."
                className="text-left text-[0.90625rem] font-semibold leading-tight text-amber-300/90 underline decoration-dashed decoration-amber-300/50 underline-offset-3 hover:text-amber-200 transition-colors break-words focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 rounded-sm"
              >
                {item.title || 'Título do vídeo'}
              </button>
            )}

            {safeUrl && (
              <button
                type="button"
                onClick={handleCopyLink}
                title={copiedLink ? 'Link copiado' : 'Copiar link do vídeo'}
                aria-label={copiedLink ? 'Link copiado' : `Copiar link de ${item.title}`}
                className={`inline-flex items-center justify-center w-6 h-6 rounded border transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                  copiedLink
                    ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                    : 'bg-white/10 border-white/20 text-slate-200 hover:bg-white/20 hover:text-white'
                }`}
              >
                {copiedLink ? (
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                ) : (
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            )}
          </div>
        </div>

        {/* Compact action icon buttons */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleHidden}
            title={item.hidden ? 'Exibir vídeo novamente' : 'Ocultar vídeo'}
            aria-label={
              item.hidden
                ? `Exibir ${item.title} novamente`
                : `Ocultar ${item.title}`
            }
            className={`inline-flex items-center justify-center w-6 h-6 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
              item.hidden
                ? 'bg-amber-400/90 hover:bg-amber-300 text-slate-950'
                : 'bg-white/10 hover:bg-blue-600/90 text-blue-300 hover:text-white'
            }`}
          >
            {item.hidden ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onToggleHighlight}
            aria-pressed={Boolean(item.highlighted)}
            title={item.highlighted ? 'Remover destaque' : 'Destacar vídeo'}
            aria-label={
              item.highlighted
                ? `Remover destaque de ${item.title}`
                : `Destacar ${item.title}`
            }
            className={`inline-flex items-center justify-center w-6 h-6 rounded transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 ${
              item.highlighted
                ? 'bg-red-500 hover:bg-red-400 text-white'
                : 'bg-white/10 hover:bg-red-600/85 text-red-300 hover:text-white'
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-3.5 h-3.5"
              aria-hidden="true"
            >
              <line x1="12" y1="5" x2="12" y2="14" />
              <circle cx="12" cy="19" r="1.2" fill="currentColor" stroke="none" />
            </svg>
          </button>

          <button
            type="button"
            onClick={onEdit}
            title="Editar nomenclatura, link e resumo"
            className="px-2 h-6 rounded bg-white/10 hover:bg-white/20 text-[0.6875rem] font-medium text-white transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            Editar
          </button>

          {confirmDelete ? (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onDelete}
                className="px-1.5 h-6 rounded bg-rose-600 hover:bg-rose-500 text-[0.6875rem] font-semibold text-white transition-colors whitespace-nowrap"
              >
                Excluir
              </button>
              <button
                type="button"
                onClick={() => setConfirmDelete(false)}
                className="px-1.5 h-6 rounded bg-white/10 hover:bg-white/20 text-[0.6875rem] text-slate-200 transition-colors whitespace-nowrap"
              >
                Não
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              title="Excluir vídeo"
              aria-label={`Excluir ${item.title}`}
              className="inline-flex items-center justify-center w-6 h-6 rounded bg-white/5 hover:bg-rose-600/80 text-slate-300 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Enviado section (slim row) */}
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[0.75rem] font-semibold text-slate-200">
          Enviado:
        </span>

        {creators.map((creator) => {
          const isSent = item.sentTo.includes(creator);
          return (
            <div
              key={creator}
              className={`group/creator inline-flex items-center rounded border transition-all duration-150 overflow-hidden ${
                isSent
                  ? 'bg-amber-400 border-amber-300 text-slate-950 shadow-xs'
                  : 'bg-black/25 border-white/25 text-slate-100 hover:border-white/55'
              }`}
            >
              <button
                type="button"
                onClick={() => onToggleSent(creator)}
                aria-pressed={isSent}
                title={
                  isSent
                    ? `Enviado para ${creator} (clique para desmarcar)`
                    : `Marcar como enviado para ${creator}`
                }
                className={`inline-flex items-center gap-1 pl-2 pr-1.5 py-0.5 text-[0.75rem] whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-amber-300 ${
                  isSent
                    ? 'font-semibold hover:bg-amber-300'
                    : 'font-medium hover:bg-black/40'
                }`}
              >
                {isSent && <Check className="w-3 h-3 stroke-[2.5]" aria-hidden="true" />}
                <span>{creator}</span>
              </button>
              <button
                type="button"
                onClick={() => onRemoveCreator(creator)}
                title={`Excluir ${creator} da lista de envio`}
                aria-label={`Excluir ${creator} da lista de envio`}
                className={`inline-flex items-center justify-center px-1 py-0.5 self-stretch transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-400 ${
                  isSent
                    ? 'text-slate-900/65 hover:text-rose-900 hover:bg-amber-500/50 border-l border-amber-500/40'
                    : 'text-slate-400 hover:text-rose-300 hover:bg-rose-500/20 border-l border-white/15'
                }`}
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          );
        })}

        {isAddingCreator ? (
          <form onSubmit={handleCreatorSubmit} className="inline-flex items-center gap-1">
            <input
              ref={creatorInputRef}
              type="text"
              value={newCreatorName}
              onChange={(e) => setNewCreatorName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setIsAddingCreator(false);
                  setNewCreatorName('');
                }
              }}
              placeholder="Nome..."
              aria-label="Novo nome para envio"
              className="w-20 rounded bg-black/45 border border-white/35 px-1.5 py-0.5 text-[0.75rem] text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <button
              type="submit"
              className="px-1.5 py-0.5 rounded bg-amber-400 hover:bg-amber-300 text-slate-950 text-[0.6875rem] font-semibold"
            >
              Ok
            </button>
            <button
              type="button"
              onClick={() => {
                setIsAddingCreator(false);
                setNewCreatorName('');
              }}
              className="px-1.5 py-0.5 rounded bg-white/10 hover:bg-white/20 text-slate-200 text-[0.6875rem]"
            >
              ✕
            </button>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setIsAddingCreator(true)}
            title="Adicionar novo nome na lista de envio"
            aria-label="Adicionar novo nome na lista de envio"
            className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/15 hover:bg-white/25 text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Resumo section (single line when collapsed with white "Ver completo" at the end) */}
      <div className="text-[0.78125rem] leading-snug text-slate-200">
        {isSummaryExpanded && hasSummary ? (
          <p className="break-words">
            <span className="font-semibold text-white mr-1">Resumo:</span>
            <span className="text-slate-200/95">{item.summary}</span>
            <button
              type="button"
              onClick={() => setIsSummaryExpanded(false)}
              className="ml-1.5 text-[0.75rem] font-semibold text-white hover:text-amber-200 underline decoration-white/60 underline-offset-2 whitespace-nowrap"
            >
              Ver menos
            </button>
          </p>
        ) : (
          <div className="flex items-baseline gap-1.5 min-w-0">
            <p ref={summaryTextRef} className="truncate min-w-0 flex-1">
              <span className="font-semibold text-white mr-1">Resumo:</span>
              {hasSummary && (
                <span className="text-slate-200/95">{item.summary}</span>
              )}
            </p>
            {hasSummary && isSummaryOverflowing && (
              <button
                type="button"
                onClick={() => setIsSummaryExpanded(true)}
                className="text-[0.75rem] font-semibold text-white hover:text-amber-200 underline decoration-white/60 underline-offset-2 shrink-0 whitespace-nowrap"
              >
                Ver completo
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};
