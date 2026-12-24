import React from 'react';
import { HelpCircle, Sliders, Volume2, VolumeX, X } from 'lucide-react';
import { audio } from '../game/audio';
import { ControlScheme } from '../game/types';

interface SettingsModalProps {
  controlScheme: ControlScheme;
  onSetControlScheme: (scheme: ControlScheme) => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  controlScheme,
  onSetControlScheme,
  onClose,
}) => {
  const [muted, setMuted] = React.useState(audio.getMuted());
  const [sfxVol, setSfxVol] = React.useState(audio.getSfxVolume());
  const [musicVol, setMusicVol] = React.useState(audio.getMusicVolume());

  const handleMuteToggle = () => {
    const newMuted = audio.toggleMute();
    setMuted(newMuted);
  };

  const handleSfxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setSfxVol(val);
    audio.setSfxVolume(val);
  };

  const handleMusicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setMusicVol(val);
    audio.setMusicVolume(val);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="max-w-xs sm:max-w-md w-full bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col gap-3.5 sm:gap-5 text-left my-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 sm:w-5 sm:h-5 text-cyan-400" />
            <h2 className="text-lg sm:text-xl font-bold font-display text-white">
              Game Settings
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Audio Section */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Audio
            </span>
            <button
              onClick={handleMuteToggle}
              className="flex items-center gap-1.5 text-xs font-medium text-slate-300 hover:text-white"
            >
              {muted ? (
                <>
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" /> Unmute
                </>
              ) : (
                <>
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> Mute All
                </>
              )}
            </button>
          </div>

          <div className="space-y-3 bg-slate-950/50 p-3.5 rounded-xl border border-slate-800/80 text-xs">
            {/* SFX Volume */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-slate-300">Sound Effects</span>
                <span className="font-mono-nums text-slate-400">{Math.round(sfxVol * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={sfxVol}
                onChange={handleSfxChange}
                disabled={muted}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            {/* Music Volume */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-slate-300">Arcade Music</span>
                <span className="font-mono-nums text-slate-400">{Math.round(musicVol * 100)}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={musicVol}
                onChange={handleMusicChange}
                disabled={muted}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Controls Scheme */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Control Method
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(['mouse', 'keyboard', 'joystick'] as ControlScheme[]).map((scheme) => (
              <button
                key={scheme}
                onClick={() => onSetControlScheme(scheme)}
                className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize border transition-all ${
                  controlScheme === scheme
                    ? 'bg-cyan-600/20 text-cyan-300 border-cyan-500/60 shadow-sm'
                    : 'bg-slate-950/40 text-slate-400 border-slate-800 hover:text-slate-200 hover:bg-slate-800/40'
                }`}
              >
                {scheme === 'mouse' ? 'Mouse Cursor' : scheme === 'keyboard' ? 'WASD / Keys' : 'Touch Stick'}
              </button>
            ))}
          </div>
        </div>

        {/* Strategy Guide */}
        <div className="bg-slate-950/60 border border-slate-800/80 p-3.5 rounded-xl flex items-start gap-3">
          <HelpCircle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-300 space-y-1">
            <p className="font-semibold text-white">Pro Tactics</p>
            <p className="text-slate-400">
              Cut in front of opponents so their head hits your body segments. Defeated snakes drop clusters of huge mass orbs!
            </p>
          </div>
        </div>

        {/* Done Button */}
        <button
          onClick={onClose}
          className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-sm transition-colors mt-1"
        >
          Save & Close
        </button>
      </div>
    </div>
  );
};
