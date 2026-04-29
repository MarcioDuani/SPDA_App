import { useState, useMemo, useRef, useEffect } from 'react';
import { NG_DATA, STATES } from '../data/ngData';
import { Search, MapPin, ChevronDown, X, Zap } from 'lucide-react';

interface NgSelectorProps {
  value: number;         // ng atual
  onChange: (ng: number, city: string, state: string) => void;
}

export default function NgSelector({ value, onChange }: NgSelectorProps) {
  const [selectedState, setSelectedState] = useState('');
  const [searchText, setSearchText] = useState('');
  const [open, setOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Fechar ao clicar fora
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Filtrar municípios
  const filtered = useMemo(() => {
    let base = NG_DATA;

    if (selectedState) {
      base = base.filter(e => e.state === selectedState);
    }

    if (searchText.trim().length >= 2) {
      const q = searchText.trim().toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');  // remove acentos
      base = base.filter(e => {
        const norm = e.city.toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return norm.includes(q) || e.state.toLowerCase().includes(q);
      });
    }

    return base.slice(0, 80); // limitar para performance
  }, [selectedState, searchText]);

  const totalFiltered = useMemo(() => {
    let base = NG_DATA;
    if (selectedState) base = base.filter(e => e.state === selectedState);
    if (searchText.trim().length >= 2) {
      const q = searchText.trim().toLowerCase()
        .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      base = base.filter(e => {
        const norm = e.city.toLowerCase()
          .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        return norm.includes(q) || e.state.toLowerCase().includes(q);
      });
    }
    return base.length;
  }, [selectedState, searchText]);

  const handleSelect = (entry: typeof NG_DATA[0]) => {
    onChange(entry.ng, entry.city, entry.state);
    setSelectedLabel(`${entry.city} — ${entry.state} (NG = ${entry.ng})`);
    setOpen(false);
    setSearchText('');
  };

  const handleClear = () => {
    onChange(-1, '', '');
    setSelectedLabel('');
    setSelectedState('');
    setSearchText('');
  };

  const handleOpen = () => {
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // Badge de cor por NG
  const ngColor = (ng: number) => {
    if (ng <= 4)  return 'bg-blue-900/50 text-blue-300 border-blue-700';
    if (ng <= 8)  return 'bg-emerald-900/50 text-emerald-300 border-emerald-700';
    if (ng <= 14) return 'bg-yellow-900/50 text-yellow-300 border-yellow-700';
    if (ng <= 20) return 'bg-orange-900/50 text-orange-300 border-orange-700';
    return 'bg-red-900/50 text-red-300 border-red-700';
  };

  const ngLabel = (ng: number) => {
    if (ng <= 4)  return 'Muito Baixo';
    if (ng <= 8)  return 'Baixo';
    if (ng <= 14) return 'Moderado';
    if (ng <= 20) return 'Alto';
    return 'Muito Alto';
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Campo principal (trigger) */}
      <div
        onClick={handleOpen}
        className={`w-full flex items-center gap-2 bg-slate-900 border rounded px-2 py-1.5 cursor-pointer transition-all
          ${open ? 'border-blue-500 ring-1 ring-blue-500/40' : 'border-slate-600 hover:border-slate-500'}`}
      >
        <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
        {selectedLabel ? (
          <span className="flex-1 text-xs text-white truncate">{selectedLabel}</span>
        ) : (
          <span className="flex-1 text-xs text-slate-400">Buscar município ou selecionar estado...</span>
        )}
        <div className="flex items-center gap-1 shrink-0">
          {value > 0 && (
            <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${ngColor(value)}`}>
              NG={value}
            </span>
          )}
          {selectedLabel && (
            <button onClick={e => { e.stopPropagation(); handleClear(); }}
              className="text-slate-500 hover:text-slate-300 transition-colors">
              <X className="w-3 h-3" />
            </button>
          )}
          <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {/* Dropdown */}
      {open && (
        <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-600 rounded-lg shadow-2xl overflow-hidden">

          {/* Filtros */}
          <div className="p-2 space-y-1.5 border-b border-slate-700">
            {/* Busca por nome */}
            <div className="flex items-center gap-1.5 bg-slate-800 rounded px-2 py-1 border border-slate-600 focus-within:border-blue-500">
              <Search className="w-3 h-3 text-slate-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                placeholder="Digite o nome do município..."
                value={searchText}
                onChange={e => setSearchText(e.target.value)}
                className="flex-1 bg-transparent text-xs text-white outline-none placeholder-slate-500"
              />
              {searchText && (
                <button onClick={() => setSearchText('')}>
                  <X className="w-3 h-3 text-slate-500 hover:text-slate-300" />
                </button>
              )}
            </div>

            {/* Filtro por estado */}
            <div className="flex items-center gap-1.5">
              <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
              <select
                value={selectedState}
                onChange={e => setSelectedState(e.target.value)}
                className="flex-1 bg-slate-800 border border-slate-600 rounded px-2 py-0.5 text-xs text-white outline-none focus:border-blue-500"
              >
                <option value="">Todos os estados</option>
                {STATES.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              {selectedState && (
                <button onClick={() => setSelectedState('')}
                  className="text-slate-500 hover:text-slate-300 transition-colors">
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            {/* Contador */}
            <p className="text-[9px] text-slate-500 px-0.5">
              {totalFiltered > 80
                ? `${totalFiltered} municípios encontrados — mostrando 80. Refine a busca.`
                : `${totalFiltered} município${totalFiltered !== 1 ? 's' : ''} encontrado${totalFiltered !== 1 ? 's' : ''}`}
            </p>
          </div>

          {/* Lista */}
          <div className="max-h-48 overflow-y-auto">
            {filtered.length === 0 ? (
              <div className="p-4 text-center text-xs text-slate-500">
                Nenhum município encontrado. Tente outra busca.
              </div>
            ) : (
              filtered.map((entry, i) => (
                <button
                  key={`${entry.state}-${entry.city}-${i}`}
                  type="button"
                  onClick={() => handleSelect(entry)}
                  className="w-full flex items-center gap-2 px-3 py-1.5 hover:bg-slate-800 transition-colors text-left group"
                >
                  <div className="flex-1 min-w-0">
                    <span className="text-xs text-white leading-none block truncate group-hover:text-blue-300 transition-colors">
                      {entry.city}
                    </span>
                    <span className="text-[9px] text-slate-500">{entry.state}</span>
                  </div>
                  <div className="shrink-0 flex items-center gap-1">
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${ngColor(entry.ng)}`}>
                      {entry.ng}
                    </span>
                    <span className={`hidden group-hover:block text-[9px] ${ngColor(entry.ng).split(' ')[1]}`}>
                      {ngLabel(entry.ng)}
                    </span>
                  </div>
                </button>
              ))
            )}
          </div>

          {/* Legenda NG */}
          <div className="border-t border-slate-700 p-2">
            <p className="text-[9px] text-slate-500 mb-1 flex items-center gap-1">
              <Zap className="w-2.5 h-2.5" /> Escala NG (raios/km²/ano):
            </p>
            <div className="flex gap-1 flex-wrap">
              {[
                { label: '≤4 Muito Baixo', cls: 'bg-blue-900/50 text-blue-300 border-blue-700' },
                { label: '≤8 Baixo',       cls: 'bg-emerald-900/50 text-emerald-300 border-emerald-700' },
                { label: '≤14 Moderado',   cls: 'bg-yellow-900/50 text-yellow-300 border-yellow-700' },
                { label: '≤20 Alto',       cls: 'bg-orange-900/50 text-orange-300 border-orange-700' },
                { label: '>20 Muito Alto', cls: 'bg-red-900/50 text-red-300 border-red-700' },
              ].map(b => (
                <span key={b.label} className={`text-[9px] px-1.5 py-0.5 rounded border ${b.cls}`}>{b.label}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
