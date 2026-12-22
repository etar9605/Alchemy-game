import React, { useEffect, useRef } from 'react';
import { PlayerGender } from '../types/game';
import { goToEtarbox, insideEtarbox } from '../game/etarbox';

interface TitleScreenProps {
  hasSave: boolean;
  savedDay: number;
  savedGold: number;
  savedGender?: PlayerGender;
  selectedGender: PlayerGender;
  onSelectGender: (gender: PlayerGender) => void;
  onStartContinue: () => void;
  onStartNew: () => void;
  onImportSave: (file: File) => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  hasSave,
  savedDay,
  savedGold,
  savedGender,
  selectedGender,
  onSelectGender,
  onStartContinue,
  onStartNew,
  onImportSave,
}) => {
  const importInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // A focused button keeps its own Enter / Space.
      if (e.target instanceof Element && e.target.closest('button, input')) return;
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        if (hasSave) onStartContinue();
        else onStartNew();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hasSave, onStartContinue, onStartNew]);

  return (
    <div className="fixed inset-0 z-30 flex flex-col items-center justify-between p-5 md:p-8 bg-gradient-to-b from-[#17211a]/80 via-[#17211a]/55 to-[#17211a]/90 backdrop-blur-[2px] pointer-events-auto overflow-y-auto">
      <div />

      {/* Centerpiece Character Selector & Title Lockup */}
      <div className="flex flex-col items-center text-center max-w-xl my-auto">
        <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#fbf6ec] tracking-tight drop-shadow-[0_3px_10px_rgba(0,0,0,0.65)] text-balance">
          Tiệm Thuốc Rừng Sương
        </h1>
        <p className="mt-2.5 text-sm sm:text-base text-[#f3ead8] max-w-md leading-relaxed drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]">
          Ẩn mình nơi bìa rừng sương, hái thảo mộc & khoáng chất, pha chế những lọ thuốc phép thuật và lắng nghe câu chuyện cùng dân làng.
        </p>

        {/* Character Gender Selector */}
        <div className="mt-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-[#e7dcc7] mb-2.5 drop-shadow">
            Chọn nhân vật phù thủy của bạn
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:gap-5">
            <button
              type="button"
              onClick={() => onSelectGender('female')}
              className={`group flex flex-col items-center rounded-2xl border-2 px-5 py-3 transition-all cursor-pointer ${
                selectedGender === 'female'
                  ? 'border-[#e9d3a6] bg-[#2c221a]/85 shadow-[0_8px_24px_rgba(0,0,0,0.35)] scale-[1.03]'
                  : 'border-[#7c5c3c]/70 bg-[#231b15]/80 opacity-80 hover:opacity-100 hover:border-[#bfa98a]'
              }`}
            >
              <img
                src="/assets/sprites/player_witch.webp"
                alt="Nữ Phù Thủy"
                referrerPolicy="no-referrer"
                className="h-32 sm:h-40 w-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)]"
                draggable={false}
              />
              <span className="mt-1.5 font-display text-sm font-bold text-[#fbf6ec]">
                Nữ Phù Thủy
              </span>
              <span className="text-[12px] text-[#cbb99b]">
                {selectedGender === 'female' ? 'Đang chọn' : 'Nhấn để chọn'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onSelectGender('male')}
              className={`group flex flex-col items-center rounded-2xl border-2 px-5 py-3 transition-all cursor-pointer ${
                selectedGender === 'male'
                  ? 'border-[#e9d3a6] bg-[#2c221a]/85 shadow-[0_8px_24px_rgba(0,0,0,0.35)] scale-[1.03]'
                  : 'border-[#7c5c3c]/70 bg-[#231b15]/80 opacity-80 hover:opacity-100 hover:border-[#bfa98a]'
              }`}
            >
              <img
                src="/assets/sprites/player_witch_male.webp"
                alt="Nam Phù Thủy"
                referrerPolicy="no-referrer"
                className="h-32 sm:h-40 w-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.5)]"
                draggable={false}
              />
              <span className="mt-1.5 font-display text-sm font-bold text-[#fbf6ec]">
                Nam Phù Thủy
              </span>
              <span className="text-[12px] text-[#cbb99b]">
                {selectedGender === 'male' ? 'Đang chọn' : 'Nhấn để chọn'}
              </span>
            </button>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {hasSave ? (
            <>
              <button
                onClick={onStartContinue}
                className="rounded-xl bg-[#5d4677] px-7 py-3 text-sm font-bold text-white shadow-lg hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
              >
                Chơi Tiếp (Ngày {savedDay} · {savedGold} Vàng)
              </button>
              <button
                onClick={onStartNew}
                className="rounded-xl bg-[#fbf6ec] border border-[#7c5c3c] px-5 py-3 text-sm font-semibold text-[#2c221a] shadow-lg hover:bg-[#f3ead8] transition-colors cursor-pointer whitespace-nowrap"
              >
                Bắt Đầu Mới
              </button>
            </>
          ) : (
            <button
              onClick={onStartNew}
              className="rounded-xl bg-[#5d4677] px-8 py-3.5 text-base font-bold text-white shadow-lg hover:bg-[#4a3761] transition-colors cursor-pointer whitespace-nowrap"
            >
              Bắt Đầu Chơi
            </button>
          )}
        </div>
        {hasSave && savedGender && selectedGender !== savedGender && (
          <p className="mt-3 max-w-md rounded-lg bg-[#17211a]/70 px-3 py-1.5 text-xs text-[#e7dcc7]">
            Nhân vật chọn ở đây chỉ dùng cho ván mới. Chơi Tiếp vẫn giữ{' '}
            {savedGender === 'male' ? 'Nam Phù Thủy' : 'Nữ Phù Thủy'} như bản lưu.
          </p>
        )}
        <button
          type="button"
          onClick={() => importInputRef.current?.click()}
          className="mt-3 text-xs font-semibold text-[#e7dcc7] underline underline-offset-4 decoration-[#e7dcc7]/50 hover:text-white cursor-pointer"
        >
          Nhập bản lưu từ tệp
        </button>
        {insideEtarbox && (
          <button
            type="button"
            onClick={goToEtarbox}
            className="mt-2 text-xs font-semibold text-[#e7dcc7] underline underline-offset-4 decoration-[#e7dcc7]/50 hover:text-white cursor-pointer"
          >
            Về Etarbox
          </button>
        )}
        <input
          ref={importInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) onImportSave(file);
          }}
        />
      </div>

      {/* Single Flat Control-Hint Line */}
      <div className="mt-4 rounded-full bg-[#17211a]/60 px-4 py-1.5 text-xs text-[#e7dcc7]/90 tracking-wide text-center">
        Chọn địa điểm · Nhấn hái nguyên liệu · Trò chuyện &amp; Bán thuốc
        <span className="pointer-coarse:hidden"> · B Pha chế · G Dược thư · Esc Tạm dừng</span>
      </div>
    </div>
  );
};
