/**
 * Компонент поиска материалов
 */

import React, { useState, useCallback, useEffect } from 'react';
import { Search, X, Filter } from 'lucide-react';
import { Material } from '../../types/color';
import { searchMaterials, POPULAR_MATERIALS } from '../../data/materials';

interface SearchBarProps {
  onSearch: (query: string, results: Material[]) => void;
  onClear: () => void;
  placeholder?: string;
  showPopular?: boolean;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  onClear,
  placeholder = 'Поиск материалов...',
  showPopular = true
}) => {
  const [query, setQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Material[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Debounced поиск
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim().length >= 2) {
        setIsSearching(true);
        const results = searchMaterials(query.trim());
        setSearchResults(results);
        onSearch(query.trim(), results);
        setIsSearching(false);
      } else if (query.trim().length === 0) {
        setSearchResults([]);
        onClear();
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, onSearch, onClear]);

  const handleInputChange = useCallback((value: string) => {
    setQuery(value);
    setShowSuggestions(value.length > 0);
  }, []);

  const handleClear = useCallback(() => {
    setQuery('');
    setSearchResults([]);
    setShowSuggestions(false);
    onClear();
  }, [onClear]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
  }, []);

  // Популярные поисковые запросы
  const popularSearches = [
    'белый', 'серый', 'бежевый', 'дуб', 'мрамор', 'краска', 'обои'
  ];

  // Предложения на основе ввода
  const suggestions = query.length > 0 
    ? popularSearches.filter(search => 
        search.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 5)
    : [];

  return (
    <div className="relative">
      {/* Основное поле поиска */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          {isSearching ? (
            <div className="animate-spin w-5 h-5 border-2 border-blue-400 border-t-transparent rounded-full" />
          ) : (
            <Search className="w-5 h-5 text-gray-400" />
          )}
        </div>
        
        <input
          type="text"
          value={query}
          onChange={(e) => handleInputChange(e.target.value)}
          onFocus={() => setShowSuggestions(query.length > 0)}
          placeholder={placeholder}
          className="w-full pl-10 pr-10 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        
        {query && (
          <button
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Результаты поиска и предложения */}
      {showSuggestions && (query.length > 0 || showPopular) && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-gray-800 border border-gray-600 rounded-lg shadow-lg z-50 max-h-96 overflow-y-auto">
          
          {/* Предложения автодополнения */}
          {suggestions.length > 0 && (
            <div className="p-3 border-b border-gray-700">
              <h4 className="text-xs font-semibold text-gray-400 mb-2">Предложения</h4>
              <div className="space-y-1">
                {suggestions.map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:bg-gray-700 rounded transition-colors"
                  >
                    <Search className="w-4 h-4 inline mr-2 text-gray-500" />
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Результаты поиска */}
          {query.length >= 2 && searchResults.length > 0 && (
            <div className="p-3 border-b border-gray-700">
              <h4 className="text-xs font-semibold text-gray-400 mb-2">
                Найдено материалов: {searchResults.length}
              </h4>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                {searchResults.slice(0, 8).map((material) => (
                  <div
                    key={material.id}
                    className="flex items-center space-x-3 p-2 hover:bg-gray-700 rounded cursor-pointer"
                    onClick={() => {
                      // Здесь можно добавить обработку клика по результату
                      setShowSuggestions(false);
                    }}
                  >
                    <div 
                      className="w-6 h-6 rounded border border-gray-600 flex-shrink-0"
                      style={{ backgroundColor: material.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        {material.name}
                      </div>
                      <div className="text-xs text-gray-400 truncate">
                        {material.manufacturer} • LRV: {material.lrv}%
                      </div>
                    </div>
                  </div>
                ))}
                {searchResults.length > 8 && (
                  <div className="text-xs text-gray-400 text-center py-2">
                    И еще {searchResults.length - 8} материалов...
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Популярные материалы */}
          {showPopular && query.length === 0 && (
            <div className="p-3">
              <h4 className="text-xs font-semibold text-gray-400 mb-2">Популярные материалы</h4>
              <div className="space-y-2">
                {POPULAR_MATERIALS.map((material) => (
                  <div
                    key={material.id}
                    className="flex items-center space-x-3 p-2 hover:bg-gray-700 rounded cursor-pointer"
                    onClick={() => {
                      handleSuggestionClick(material.name);
                      setShowSuggestions(false);
                    }}
                  >
                    <div 
                      className="w-6 h-6 rounded border border-gray-600 flex-shrink-0"
                      style={{ backgroundColor: material.color }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-white truncate">
                        {material.name}
                      </div>
                      <div className="text-xs text-gray-400 truncate">
                        {material.manufacturer} • LRV: {material.lrv}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Популярные запросы */}
          {query.length === 0 && (
            <div className="p-3 border-t border-gray-700">
              <h4 className="text-xs font-semibold text-gray-400 mb-2">Популярные запросы</h4>
              <div className="flex flex-wrap gap-2">
                {popularSearches.map((search, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(search)}
                    className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-gray-300 text-xs rounded-full transition-colors"
                  >
                    {search}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Пустые результаты */}
          {query.length >= 2 && searchResults.length === 0 && !isSearching && (
            <div className="p-6 text-center">
              <div className="text-4xl mb-2">🔍</div>
              <div className="text-sm text-gray-400 mb-2">
                По запросу "{query}" ничего не найдено
              </div>
              <div className="text-xs text-gray-500">
                Попробуйте изменить поисковый запрос
              </div>
            </div>
          )}
        </div>
      )}

      {/* Оверлей для закрытия предложений */}
      {showSuggestions && (
        <div 
          className="fixed inset-0 z-40"
          onClick={() => setShowSuggestions(false)}
        />
      )}
    </div>
  );
};