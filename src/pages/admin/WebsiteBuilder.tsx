import React, { useState, useEffect, useMemo } from 'react';
import { 
  Globe, Layout, Sparkles, Image as ImageIcon, MessageSquare, 
  MapPin, Phone, Mail, Clock, Search, Save, Plus, Trash2, 
  Eye, Star, ArrowRight, ExternalLink, RefreshCw, Layers, Monitor,
  Smartphone, Tablet, ChevronRight, ChevronDown, Check, ShieldCheck, 
  Award, ThumbsUp, Info, Undo2, Redo2, Code, Settings, Link as LinkIcon,
  HelpCircle, Menu, X, CheckCircle, Wrench, Hammer, FileText, ToggleLeft, 
  Sliders, Palette, Type, HelpCircle as QuestionIcon, ArrowUp, ArrowDown
} from 'lucide-react';
import { useAppStore } from '../../store/DataContext';
import { defaultSectionStyle, SectionStyle } from '../../hooks/useSiteSettings';
import { toast } from 'react-hot-toast';
import { PublicLayout } from '../../layouts/PublicLayout';
import { IFramePreview } from '../../components/IFramePreview';
import { ImageUploader } from '../../components/ImageUploader';
import { supabase } from '../../lib/supabase';

const AVAILABLE_ICONS: Record<string, any> = {
  Wrench,
  Hammer,
  Sparkles,
  Award,
  ShieldCheck,
  Clock,
  ThumbsUp,
  Phone,
  Mail,
  MapPin,
  Star,
  Info
};

interface SectionStyleControlProps {
  sectionId: string;
  sectionStyles: Record<string, SectionStyle>;
  onUpdateStyle: (sectionId: string, key: keyof SectionStyle, value: any) => void;
  isOpen?: boolean;
  onToggle?: () => void;
  activeSubTab?: 'templates' | 'bg' | 'layout' | 'text' | 'visibility' | 'animation';
  setActiveSubTab?: (tab: 'templates' | 'bg' | 'layout' | 'text' | 'visibility' | 'animation') => void;
}

const SectionStyleControl = React.memo(({
  sectionId,
  sectionStyles,
  onUpdateStyle,
  isOpen: isOpenProp,
  onToggle: onToggleProp,
  activeSubTab: activeSubTabProp,
  setActiveSubTab: setActiveSubTabProp
}: SectionStyleControlProps) => {
  // Use local state for isOpen to prevent collapsing upon any input changes or re-renders
  const [localIsOpen, setLocalIsOpen] = useState(() => {
    return localStorage.getItem(`expanded_style_section_${sectionId}`) === 'true';
  });

  const isOpen = isOpenProp !== undefined ? isOpenProp : localIsOpen;

  const handleToggle = () => {
    if (onToggleProp) {
      onToggleProp();
    } else {
      setLocalIsOpen(prev => {
        const next = !prev;
        localStorage.setItem(`expanded_style_section_${sectionId}`, String(next));
        return next;
      });
    }
  };

  // Use local active subtab defaulting to 'templates'
  const [localActiveSubTab, setLocalActiveSubTab] = useState<'templates' | 'bg' | 'layout' | 'text' | 'visibility' | 'animation'>('templates');
  const activeSubTab = activeSubTabProp || localActiveSubTab;
  const setActiveSubTab = setActiveSubTabProp || ((tab: any) => setLocalActiveSubTab(tab));

  const style: SectionStyle = {
    ...defaultSectionStyle(sectionId),
    ...(sectionStyles[sectionId] || {})
  };

  const updateStyle = (key: keyof SectionStyle, value: any) => {
    onUpdateStyle(sectionId, key, value);
  };

  const gradientPresets = [
    { name: 'None', value: '' },
    { name: 'Cool Slate', value: 'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)' },
    { name: 'Warm Sunset', value: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%)' },
    { name: 'Dark Ocean', value: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' },
    { name: 'Tech Blue', value: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)' }
  ];

  return (
    <div className="border border-neutral-200 rounded-2xl bg-white shadow-xs overflow-hidden my-4 text-left">
      <button
        type="button"
        onClick={handleToggle}
        className="w-full flex items-center justify-between p-4 bg-neutral-50/50 hover:bg-neutral-50 transition-colors"
      >
        <div className="flex items-center space-x-2.5">
          <Palette className="w-4 h-4 text-blue-600 animate-pulse" />
          <span className="text-xs font-extrabold text-neutral-800 uppercase tracking-wide">
            🎨 Section Style Controls ({sectionId})
          </span>
        </div>
        {isOpen ? <ChevronDown className="w-4 h-4 text-neutral-500" /> : <ChevronRight className="w-4 h-4 text-neutral-500" />}
      </button>

      {isOpen && (
        <div className="p-4 border-t border-neutral-100 bg-white space-y-4">
          {/* SUBTABS */}
          <div className="flex border-b border-neutral-100 pb-2 overflow-x-auto gap-1">
            {(['templates', 'bg', 'layout', 'text', 'visibility', 'animation'] as const).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setActiveSubTab(sub)}
                className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg whitespace-nowrap transition-all ${
                  activeSubTab === sub
                    ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/20'
                    : 'text-neutral-500 hover:bg-neutral-50'
                }`}
              >
                {sub === 'templates' ? 'Templates' : sub === 'bg' ? 'Background' : sub === 'layout' ? 'Layout' : sub === 'text' ? 'Text' : sub === 'visibility' ? 'Visibility' : 'Animation'}
              </button>
            ))}
          </div>

          {/* TAB CONTENT: TEMPLATE LIBRARY */}
          {activeSubTab === 'templates' && (
            <div className="space-y-4 text-xs">
              <span className="text-[10px] text-neutral-400 block mb-2 leading-relaxed">
                Select a template layout style for this section. The text and image content will remain intact but display in a different format.
              </span>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { id: 'template_1', name: 'Default', desc: 'The original professional layout that preserves all headings, description, and elements.' },
                  { id: 'template_2', name: 'Layout 2: Reversed Split', desc: 'Symmetrical reversed layout with text on the right side and visual elements on the left.' },
                  { id: 'template_3', name: 'Layout 3: Centered Elegant', desc: 'Centered typography with generous margins, perfect for minimalist presentations.' },
                  { id: 'template_4', name: 'Layout 4: Bento Spotlight', desc: 'Advanced asymmetric bento-styled blocks with subtle outlines and badges.' },
                  { id: 'template_5', name: 'Layout 5: Asymmetric Editorial', desc: 'Dramatic layout featuring high-contrast editorial spacing and layered frames.' }
                ].map((t) => {
                  const isSelected = (style.templateId || 'template_1') === t.id;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => updateStyle('templateId', t.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all relative ${
                        isSelected 
                          ? 'border-blue-600 bg-blue-50/40 shadow-xs' 
                          : 'border-neutral-200 hover:border-neutral-300 bg-white hover:bg-neutral-50/50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <span className="font-extrabold text-neutral-800 text-[11px] block">{t.name}</span>
                          <span className="text-[10px] text-neutral-400 block leading-normal">{t.desc}</span>
                        </div>
                        {isSelected && (
                          <span className="px-2 py-0.5 bg-blue-600 text-white font-extrabold text-[8px] uppercase tracking-wider rounded-full">
                            Active
                          </span>
                        )}
                      </div>

                      {/* Mini visual blueprint layout block to represent each layout style */}
                      <div className="mt-3.5 border border-neutral-150 rounded-lg p-2 bg-neutral-50 flex flex-col gap-1.5 overflow-hidden">
                        {t.id === 'template_1' && (
                          <div className="flex gap-2 items-center">
                            <div className="flex-1 space-y-1">
                              <div className="h-2.5 w-3/4 bg-neutral-300 rounded-sm"></div>
                              <div className="h-1.5 w-full bg-neutral-200 rounded-sm"></div>
                              <div className="h-1.5 w-2/3 bg-neutral-200 rounded-sm"></div>
                              <div className="h-3.5 w-8 bg-blue-500/20 rounded-md mt-1"></div>
                            </div>
                            <div className="w-10 h-10 bg-neutral-300 rounded-md shrink-0 flex items-center justify-center">
                              <span className="text-[8px] text-neutral-400">Image</span>
                            </div>
                          </div>
                        )}
                        {t.id === 'template_2' && (
                          <div className="flex gap-2 items-center">
                            <div className="w-10 h-10 bg-neutral-300 rounded-md shrink-0 flex items-center justify-center">
                              <span className="text-[8px] text-neutral-400">Image</span>
                            </div>
                            <div className="flex-1 space-y-1">
                              <div className="h-2.5 w-3/4 bg-neutral-300 rounded-sm"></div>
                              <div className="h-1.5 w-full bg-neutral-200 rounded-sm"></div>
                              <div className="h-1.5 w-2/3 bg-neutral-200 rounded-sm"></div>
                              <div className="h-3.5 w-8 bg-blue-500/20 rounded-md mt-1"></div>
                            </div>
                          </div>
                        )}
                        {t.id === 'template_3' && (
                          <div className="flex flex-col items-center text-center space-y-1 py-1">
                            <div className="h-2.5 w-2/3 bg-neutral-300 rounded-sm"></div>
                            <div className="h-1.5 w-3/4 bg-neutral-200 rounded-sm"></div>
                            <div className="h-1.5 w-1/2 bg-neutral-200 rounded-sm"></div>
                            <div className="h-3 w-10 bg-blue-500/20 rounded-md mt-1"></div>
                          </div>
                        )}
                        {t.id === 'template_4' && (
                          <div className="grid grid-cols-2 gap-1.5 py-0.5">
                            <div className="border border-neutral-200 p-1 rounded bg-white space-y-1">
                              <div className="h-1.5 w-3/4 bg-neutral-300 rounded-xs"></div>
                              <div className="h-1 w-full bg-neutral-200 rounded-xs"></div>
                            </div>
                            <div className="border border-neutral-200 p-1 rounded bg-white space-y-1">
                              <div className="h-1.5 w-3/4 bg-neutral-300 rounded-xs"></div>
                              <div className="h-1 w-full bg-neutral-200 rounded-xs"></div>
                            </div>
                          </div>
                        )}
                        {t.id === 'template_5' && (
                          <div className="flex flex-col gap-1 py-0.5">
                            <div className="h-2 w-1/3 bg-blue-500/20 rounded-xs"></div>
                            <div className="flex gap-2 items-start">
                              <div className="flex-1 space-y-1">
                                <div className="h-2.5 w-full bg-neutral-300 rounded-sm"></div>
                                <div className="h-1.5 w-5/6 bg-neutral-200 rounded-sm"></div>
                              </div>
                              <div className="w-14 h-8 bg-neutral-300 rounded-sm shrink-0"></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB CONTENT: BACKGROUND */}
          {activeSubTab === 'bg' && (
            <div className="space-y-4 text-xs">
              {/* Background Color */}
              <div>
                <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Background Color</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={style.backgroundColor || '#ffffff'}
                    onChange={(e) => updateStyle('backgroundColor', e.target.value)}
                    className="w-8 h-8 rounded-lg border border-neutral-200 cursor-pointer"
                  />
                  <input
                    type="text"
                    value={style.backgroundColor || ''}
                    onChange={(e) => updateStyle('backgroundColor', e.target.value)}
                    placeholder="#ffffff"
                    className="flex-1 px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Background Gradient */}
              <div>
                <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Background Gradient</label>
                <input
                  type="text"
                  value={style.backgroundGradient || ''}
                  onChange={(e) => updateStyle('backgroundGradient', e.target.value)}
                  placeholder="linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)"
                  className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500 mb-2"
                />
                <div className="flex flex-wrap gap-1.5">
                  {gradientPresets.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() => updateStyle('backgroundGradient', preset.value)}
                      className="px-2 py-1 text-[9px] font-bold border border-neutral-200 rounded-lg hover:bg-neutral-50 text-neutral-600 transition-colors"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Background Video (Url) */}
              <div>
                <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Background Video (MP4 URL)</label>
                <input
                  type="text"
                  value={style.backgroundVideo || ''}
                  onChange={(e) => updateStyle('backgroundVideo', e.target.value)}
                  placeholder="https://example.com/video.mp4"
                  className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>

              {/* Background Overlay Color & Opacity */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Overlay Color</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={style.backgroundOverlayColor || '#000000'}
                      onChange={(e) => updateStyle('backgroundOverlayColor', e.target.value)}
                      className="w-7 h-7 rounded-lg border border-neutral-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={style.backgroundOverlayColor || ''}
                      onChange={(e) => updateStyle('backgroundOverlayColor', e.target.value)}
                      placeholder="#000000"
                      className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Overlay Opacity ({style.overlayOpacity ?? 0}%)</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={style.overlayOpacity ?? 0}
                    onChange={(e) => updateStyle('overlayOpacity', Number(e.target.value))}
                    className="w-full h-1.5 bg-neutral-100 rounded-lg appearance-none cursor-pointer mt-2"
                  />
                </div>
              </div>

              {/* Background Image & Position & Size & Repeat */}
              <div className="border-t border-neutral-100 pt-3 space-y-3">
                <ImageUploader
                  imageUrl={style.backgroundImage || ''}
                  onUploadSuccess={(url) => updateStyle('backgroundImage', url)}
                  onDelete={() => updateStyle('backgroundImage', '')}
                  folder="gallery"
                  label="Upload Background Image"
                />

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Bg Position</label>
                    <select
                      value={style.backgroundPosition || 'center'}
                      onChange={(e) => updateStyle('backgroundPosition', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="center">Center</option>
                      <option value="top">Top</option>
                      <option value="bottom">Bottom</option>
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Bg Size</label>
                    <select
                      value={style.backgroundSize || 'cover'}
                      onChange={(e) => updateStyle('backgroundSize', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="cover">Cover</option>
                      <option value="contain">Contain</option>
                      <option value="auto">Auto</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Bg Repeat</label>
                    <select
                      value={style.backgroundRepeat || 'no-repeat'}
                      onChange={(e) => updateStyle('backgroundRepeat', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="no-repeat">No Repeat</option>
                      <option value="repeat">Repeat</option>
                      <option value="repeat-x">Repeat X</option>
                      <option value="repeat-y">Repeat Y</option>
                    </select>
                  </div>
                  <div className="flex items-center space-x-2 mt-4">
                    <input
                      type="checkbox"
                      id={`${sectionId}-fixed-bg`}
                      checked={!!style.fixedBackground}
                      onChange={(e) => updateStyle('fixedBackground', e.target.checked)}
                      className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor={`${sectionId}-fixed-bg`} className="font-bold text-neutral-700 text-[10px] uppercase tracking-wider select-none cursor-pointer">
                      Fixed (Parallax)
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: LAYOUT */}
          {activeSubTab === 'layout' && (
            <div className="space-y-4 text-xs">
              {/* Width / Boxed option */}
              <div>
                <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Section Width Content Area</label>
                <select
                  value={style.sectionWidth || 'boxed'}
                  onChange={(e) => updateStyle('sectionWidth', e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="boxed">Boxed (Centered Container)</option>
                  <option value="full">Full Width (Stretched to screen edge)</option>
                </select>
              </div>

              {/* Child Card Style */}
              <div>
                <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Child Card Design Style</label>
                <select
                  value={style.cardStyle || 'shadowed'}
                  onChange={(e) => updateStyle('cardStyle', e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="flat">Flat Minimalist (Solid bg)</option>
                  <option value="bordered">Bordered Clean (Thin outline)</option>
                  <option value="shadowed">Premium Soft Shadow</option>
                  <option value="glass">Frosted Glass (Blur & Transparency)</option>
                </select>
              </div>

              {/* Full Width / Width */}
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-3">
                <div className="flex flex-col">
                  <span className="font-bold text-neutral-700 uppercase tracking-wide text-[10px]">Full Width Layout</span>
                  <span className="text-[10px] text-neutral-400">Stretch content to edge</span>
                </div>
                <input
                  type="checkbox"
                  checked={!!style.fullWidth}
                  onChange={(e) => updateStyle('fullWidth', e.target.checked)}
                  className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                />
              </div>

              {!style.fullWidth && (
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Container Max Width ({style.containerWidth}px)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="600"
                      max="1920"
                      step="20"
                      value={style.containerWidth || 1280}
                      onChange={(e) => updateStyle('containerWidth', Number(e.target.value))}
                      className="flex-1 h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                    />
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={() => updateStyle('containerWidth', 1000)}
                        className="px-1.5 py-0.5 border text-[9px] font-bold rounded hover:bg-neutral-50 text-neutral-600"
                      >
                        1000
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStyle('containerWidth', 1280)}
                        className="px-1.5 py-0.5 border text-[9px] font-bold rounded hover:bg-neutral-50 text-neutral-600"
                      >
                        1280
                      </button>
                      <button
                        type="button"
                        onClick={() => updateStyle('containerWidth', 1536)}
                        className="px-1.5 py-0.5 border text-[9px] font-bold rounded hover:bg-neutral-50 text-neutral-600"
                      >
                        1536
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Paddings */}
              <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150 space-y-3.5">
                <span className="font-extrabold text-neutral-700 uppercase tracking-wide text-[9px] block text-center border-b border-neutral-100 pb-1.5">PADDING</span>
                
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Top ({style.paddingTop}px)</label>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      step="4"
                      value={style.paddingTop || 0}
                      onChange={(e) => updateStyle('paddingTop', Number(e.target.value))}
                      className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Bottom ({style.paddingBottom}px)</label>
                    <input
                      type="range"
                      min="0"
                      max="200"
                      step="4"
                      value={style.paddingBottom || 0}
                      onChange={(e) => updateStyle('paddingBottom', Number(e.target.value))}
                      className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3.5 border-t border-neutral-100 pt-3">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Left ({style.paddingLeft}px)</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="2"
                      value={style.paddingLeft || 0}
                      onChange={(e) => updateStyle('paddingLeft', Number(e.target.value))}
                      className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Right ({style.paddingRight}px)</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="2"
                      value={style.paddingRight || 0}
                      onChange={(e) => updateStyle('paddingRight', Number(e.target.value))}
                      className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Margins */}
              <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150 space-y-3.5">
                <span className="font-extrabold text-neutral-700 uppercase tracking-wide text-[9px] block text-center border-b border-neutral-100 pb-1.5">MARGINS</span>
                <div className="grid grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Margin Top ({style.sectionMarginTop}px)</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={style.sectionMarginTop || 0}
                      onChange={(e) => updateStyle('sectionMarginTop', Number(e.target.value))}
                      className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Margin Bottom ({style.sectionMarginBottom}px)</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      step="5"
                      value={style.sectionMarginBottom || 0}
                      onChange={(e) => updateStyle('sectionMarginBottom', Number(e.target.value))}
                      className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                    />
                  </div>
                </div>
              </div>

              {/* Border and Shadow */}
              <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150 space-y-3.5">
                <span className="font-extrabold text-neutral-700 uppercase tracking-wide text-[9px] block text-center border-b border-neutral-100 pb-1.5">BORDER & SHADOW</span>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Radius ({style.borderRadius}px)</label>
                    <input
                      type="range"
                      min="0"
                      max="40"
                      value={style.borderRadius || 0}
                      onChange={(e) => updateStyle('borderRadius', Number(e.target.value))}
                      className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer mt-2"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Shadow</label>
                    <select
                      value={style.shadow || 'none'}
                      onChange={(e) => updateStyle('shadow', e.target.value)}
                      className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                    >
                      <option value="none">None</option>
                      <option value="sm">Small (sm)</option>
                      <option value="md">Medium (md)</option>
                      <option value="lg">Large (lg)</option>
                      <option value="xl">Extra Large (xl)</option>
                      <option value="2xl">Double XL (2xl)</option>
                      <option value="inner">Inner shadow</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-neutral-100 pt-3">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Border Width ({style.borderWidth}px)</label>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={style.borderWidth || 0}
                      onChange={(e) => updateStyle('borderWidth', Number(e.target.value))}
                      className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer mt-2"
                    />
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Border Style</label>
                    <select
                      value={style.borderStyle || 'none'}
                      onChange={(e) => updateStyle('borderStyle', e.target.value)}
                      className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                    >
                      <option value="none">None</option>
                      <option value="solid">Solid</option>
                      <option value="dashed">Dashed</option>
                      <option value="dotted">Dotted</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Border Color</label>
                    <div className="flex gap-1 items-center">
                      <input
                        type="color"
                        value={style.borderColor || '#e2e8f0'}
                        onChange={(e) => updateStyle('borderColor', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border"
                      />
                      <input
                        type="text"
                        value={style.borderColor || ''}
                        onChange={(e) => updateStyle('borderColor', e.target.value)}
                        placeholder="#ccc"
                        className="w-full px-1 py-0.5 text-[9px] border rounded bg-white text-neutral-800"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: TEXT */}
          {activeSubTab === 'text' && (
            <div className="space-y-4 text-xs">
              {/* Text Alignment */}
              <div>
                <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Content Text Alignment</label>
                <div className="flex border border-neutral-200 rounded-xl overflow-hidden divide-x bg-white shadow-2xs">
                  {(['left', 'center', 'right'] as const).map((align) => (
                    <button
                      key={align}
                      type="button"
                      onClick={() => updateStyle('textAlignment', align)}
                      className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider transition-colors ${
                        (style.textAlignment || 'left') === align
                          ? 'bg-blue-600 text-white'
                          : 'text-neutral-600 hover:bg-neutral-50'
                      }`}
                    >
                      {align}
                    </button>
                  ))}
                </div>
              </div>

              {/* Typography Font overrides */}
              <div>
                <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Typography Font Family</label>
                <select
                  value={style.fontFamily || 'sans'}
                  onChange={(e) => updateStyle('fontFamily', e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none"
                >
                  <option value="sans">Sans-Serif (Elegant Inter)</option>
                  <option value="serif">Serif (Editorial Playfair)</option>
                  <option value="mono">Monospace (Technical JetBrains)</option>
                  <option value="space">Space Grotesk (Tech Forward)</option>
                </select>
              </div>

              {/* Button Shape Override */}
              <div>
                <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Button Shape Overrides</label>
                <select
                  value={style.buttonStyle || 'rounded-xl'}
                  onChange={(e) => updateStyle('buttonStyle', e.target.value)}
                  className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none"
                >
                  <option value="rounded-none">Square / Sharp (rounded-none)</option>
                  <option value="rounded-lg">Slightly Curved (rounded-lg)</option>
                  <option value="rounded-xl">Standard Pill (rounded-xl)</option>
                  <option value="rounded-full">Fully Circular (rounded-full)</option>
                </select>
              </div>

              {/* Heading & Description Colors */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Heading Color</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={style.headingColor || '#0f172a'}
                      onChange={(e) => updateStyle('headingColor', e.target.value)}
                      className="w-7 h-7 rounded-lg border border-neutral-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={style.headingColor || ''}
                      onChange={(e) => updateStyle('headingColor', e.target.value)}
                      placeholder="#0f172a"
                      className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Description Color</label>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={style.descriptionColor || '#475569'}
                      onChange={(e) => updateStyle('descriptionColor', e.target.value)}
                      className="w-7 h-7 rounded-lg border border-neutral-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={style.descriptionColor || ''}
                      onChange={(e) => updateStyle('descriptionColor', e.target.value)}
                      placeholder="#475569"
                      className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                    />
                  </div>
                </div>
              </div>

              {/* Link and Accent overrides */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Link Color</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="color"
                      value={style.linkColor || '#3b82f6'}
                      onChange={(e) => updateStyle('linkColor', e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border"
                    />
                    <input
                      type="text"
                      value={style.linkColor || ''}
                      onChange={(e) => updateStyle('linkColor', e.target.value)}
                      placeholder="#3b82f6"
                      className="w-full px-1 py-0.5 text-[9px] border rounded bg-white text-neutral-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Button Color</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="color"
                      value={style.buttonColorOverride || '#2563EB'}
                      onChange={(e) => updateStyle('buttonColorOverride', e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border"
                    />
                    <input
                      type="text"
                      value={style.buttonColorOverride || ''}
                      onChange={(e) => updateStyle('buttonColorOverride', e.target.value)}
                      placeholder="Default"
                      className="w-full px-1 py-0.5 text-[9px] border rounded bg-white text-neutral-800"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Accent Override</label>
                  <div className="flex items-center gap-1">
                    <input
                      type="color"
                      value={style.accentColorOverride || '#10B981'}
                      onChange={(e) => updateStyle('accentColorOverride', e.target.value)}
                      className="w-6 h-6 rounded cursor-pointer border"
                    />
                    <input
                      type="text"
                      value={style.accentColorOverride || ''}
                      onChange={(e) => updateStyle('accentColorOverride', e.target.value)}
                      placeholder="Default"
                      className="w-full px-1 py-0.5 text-[9px] border rounded bg-white text-neutral-800"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: VISIBILITY */}
          {activeSubTab === 'visibility' && (
            <div className="space-y-4 text-xs">
              {/* Show/Hide Section */}
              <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                <div className="flex flex-col">
                  <span className="font-bold text-neutral-700 uppercase tracking-wide text-[10px]">Show Section on Website</span>
                  <span className="text-[10px] text-neutral-400">Completely enable or disable</span>
                </div>
                <input
                  type="checkbox"
                  checked={!!style.showSection}
                  onChange={(e) => updateStyle('showSection', e.target.checked)}
                  className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                />
              </div>

              {/* Device specific visibility toggles */}
              <div className="space-y-3 pt-1">
                <span className="font-extrabold text-neutral-700 uppercase tracking-wide text-[9px] block">Responsive Devices Visibility</span>
                
                <div className="flex items-center justify-between p-2 hover:bg-neutral-50 rounded-xl border border-neutral-150">
                  <div className="flex items-center space-x-2">
                    <Monitor className="w-4 h-4 text-neutral-500" />
                    <span className="font-semibold text-neutral-700 text-xs">Desktop Screens</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={!!style.visibleOnDesktop}
                    onChange={(e) => updateStyle('visibleOnDesktop', e.target.checked)}
                    className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4.5 w-4.5 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-2 hover:bg-neutral-50 rounded-xl border border-neutral-150">
                  <div className="flex items-center space-x-2">
                    <Tablet className="w-4 h-4 text-neutral-500" />
                    <span className="font-semibold text-neutral-700 text-xs">Tablet Screens</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={!!style.visibleOnTablet}
                    onChange={(e) => updateStyle('visibleOnTablet', e.target.checked)}
                    className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4.5 w-4.5 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between p-2 hover:bg-neutral-50 rounded-xl border border-neutral-150">
                  <div className="flex items-center space-x-2">
                    <Smartphone className="w-4 h-4 text-neutral-500" />
                    <span className="font-semibold text-neutral-700 text-xs">Mobile Screens</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={!!style.visibleOnMobile}
                    onChange={(e) => updateStyle('visibleOnMobile', e.target.checked)}
                    className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4.5 w-4.5 cursor-pointer"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB CONTENT: ANIMATION */}
          {activeSubTab === 'animation' && (
            <div className="space-y-4 text-xs">
              {/* Entrance Animation */}
              <div>
                <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Entrance Animation</label>
                <select
                  value={style.animationType || 'fade'}
                  onChange={(e) => updateStyle('animationType', e.target.value as any)}
                  className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                >
                  <option value="none">None (No animation)</option>
                  <option value="fade">Fade In</option>
                  <option value="slide-up">Slide Up</option>
                  <option value="zoom">Zoom In</option>
                </select>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default function WebsiteBuilder() {
  const { data, updateData } = useAppStore();
  
  const websiteSettings = data.websiteSettings || {};
  const testimonials = data.testimonials || [];
  const galleryImages = data.galleryImages || [];
  const publicServices = (data.settings?.services || []).filter(
    (s: any) => s.status?.toLowerCase() === 'public' || s.status?.toLowerCase() === 'published' || s.visibility === 'public'
  );

  const builderData = (websiteSettings.socialLinks as any)?.builderData || {};

  // ----------------------------------------------------
  // CONSOLIDATED STATE - ALL 21 TABS DATA INITIALIZATION
  // ----------------------------------------------------
  
  // 1. General Settings
  const [companyName, setCompanyName] = useState(websiteSettings.companyName || 'ServiceFlow Inc.');
  const [companySlogan, setCompanySlogan] = useState(websiteSettings.companySlogan || 'Premium Local Property Solutions');
  const [globalSpacing, setGlobalSpacing] = useState<'small' | 'medium' | 'large'>(builderData.globalSpacing || 'medium');
  const [containerWidth, setContainerWidth] = useState<'narrow' | 'standard' | 'wide'>(builderData.containerWidth || 'standard');
  const [cardStyle, setCardStyle] = useState<'shadow' | 'bordered' | 'flat'>(builderData.cardStyle || 'bordered');

  // 2. Branding
  const [companyLogo, setCompanyLogo] = useState(websiteSettings.companyLogo || '');
  const [seoFavicon, setSeoFavicon] = useState(websiteSettings.seoFavicon || '');

  // 3. Header
  const [stickyHeader, setStickyHeader] = useState<boolean>(builderData.stickyHeader !== false);
  const [transparentHeader, setTransparentHeader] = useState<boolean>(builderData.transparentHeader !== false);
  const [navCtaText, setNavCtaText] = useState(builderData.navCtaText || 'Get Estimate');
  const [navCtaLink, setNavCtaLink] = useState(builderData.navCtaLink || '/estimate');
  const [menuItems, setMenuItems] = useState<Array<{ label: string, link: string }>>(
    builderData.menuItems || [
      { label: 'Home', link: '/' },
      { label: 'Services', link: '/services' },
      { label: 'About', link: '/about' },
      { label: 'Reviews', link: '/reviews' },
      { label: 'Contact', link: '/contact' },
    ]
  );

  // Advanced Header Settings
  const [headerLayout, setHeaderLayout] = useState<'transparent' | 'solid' | 'glassmorphism' | 'floating' | 'sticky'>(builderData.headerLayout || 'sticky');
  const [headerKeepTransparentAtTop, setHeaderKeepTransparentAtTop] = useState<boolean>(builderData.headerKeepTransparentAtTop !== false);
  const [headerScrollBgColor, setHeaderScrollBgColor] = useState<string>(builderData.headerScrollBgColor || '#FFFFFF');
  const [headerScrollBlur, setHeaderScrollBlur] = useState<number>(builderData.headerScrollBlur !== undefined ? builderData.headerScrollBlur : 8);
  const [headerScrollShadow, setHeaderScrollShadow] = useState<string>(builderData.headerScrollShadow || 'shadow-md');
  const [headerScrollHeight, setHeaderScrollHeight] = useState<number>(builderData.headerScrollHeight !== undefined ? builderData.headerScrollHeight : 70);
  const [headerScrollLogoSize, setHeaderScrollLogoSize] = useState<number>(builderData.headerScrollLogoSize !== undefined ? builderData.headerScrollLogoSize : 32);
  const [headerScrollMenuColor, setHeaderScrollMenuColor] = useState<string>(builderData.headerScrollMenuColor || '#1F2937');
  const [headerScrollButtonColor, setHeaderScrollButtonColor] = useState<string>(builderData.headerScrollButtonColor || '#2563EB');
  const [headerScrollAnim, setHeaderScrollAnim] = useState<'fade' | 'slide' | 'scale'>(builderData.headerScrollAnim || 'fade');
  const [headerScrollAnimDuration, setHeaderScrollAnimDuration] = useState<number>(builderData.headerScrollAnimDuration !== undefined ? builderData.headerScrollAnimDuration : 0.3);

  const [headerBgColor, setHeaderBgColor] = useState<string>(builderData.headerBgColor || '#FFFFFF');
  const [headerTextColor, setHeaderTextColor] = useState<string>(builderData.headerTextColor || '#1F2937');
  const [headerMenuHoverColor, setHeaderMenuHoverColor] = useState<string>(builderData.headerMenuHoverColor || '#2563EB');
  const [headerMenuActiveColor, setHeaderMenuActiveColor] = useState<string>(builderData.headerMenuActiveColor || '#2563EB');
  const [headerPhoneIconColor, setHeaderPhoneIconColor] = useState<string>(builderData.headerPhoneIconColor || '#2563EB');
  const [headerCtaBgColor, setHeaderCtaBgColor] = useState<string>(builderData.headerCtaBgColor || '#2563EB');
  const [headerCtaTextColor, setHeaderCtaTextColor] = useState<string>(builderData.headerCtaTextColor || '#FFFFFF');
  const [headerCtaHoverColor, setHeaderCtaHoverColor] = useState<string>(builderData.headerCtaHoverColor || '#1D4ED8');
  const [headerAdminBtnColor, setHeaderAdminBtnColor] = useState<string>(builderData.headerAdminBtnColor || '#4B5563');
  const [headerHamburgerColor, setHeaderHamburgerColor] = useState<string>(builderData.headerHamburgerColor || '#1F2937');

  const [showTopBar, setShowTopBar] = useState<boolean>(builderData.showTopBar === true);
  const [topBarPhone, setTopBarPhone] = useState<string>(builderData.topBarPhone || '');
  const [topBarEmail, setTopBarEmail] = useState<string>(builderData.topBarEmail || '');
  const [topBarHours, setTopBarHours] = useState<string>(builderData.topBarHours || '');
  const [topBarSocials, setTopBarSocials] = useState<string[]>(builderData.topBarSocials || ['facebook', 'instagram', 'twitter']);

  const [companyLogoWhite, setCompanyLogoWhite] = useState<string>(builderData.companyLogoWhite || '');
  const [companyLogoDark, setCompanyLogoDark] = useState<string>(builderData.companyLogoDark || '');
  const [headerAutoSwitchLogo, setHeaderAutoSwitchLogo] = useState<boolean>(builderData.headerAutoSwitchLogo !== false);
  const [logoWidth, setLogoWidth] = useState<number>(builderData.logoWidth !== undefined ? builderData.logoWidth : 140);
  const [logoHeight, setLogoHeight] = useState<number>(builderData.logoHeight !== undefined ? builderData.logoHeight : 40);

  const [headerMenuFont, setHeaderMenuFont] = useState<'sans' | 'serif' | 'mono'>(builderData.headerMenuFont || 'sans');
  const [headerMenuFontSize, setHeaderMenuFontSize] = useState<number>(builderData.headerMenuFontSize !== undefined ? builderData.headerMenuFontSize : 14);
  const [headerMenuLetterSpacing, setHeaderMenuLetterSpacing] = useState<'tight' | 'normal' | 'wide' | 'wider'>(builderData.headerMenuLetterSpacing || 'normal');
  const [headerMenuWeight, setHeaderMenuWeight] = useState<'font-normal' | 'font-medium' | 'font-semibold' | 'font-bold'>(builderData.headerMenuWeight || 'font-semibold');
  const [headerMenuAlignment, setHeaderMenuAlignment] = useState<'left' | 'center' | 'right'>(builderData.headerMenuAlignment || 'center');
  const [headerMenuItemGap, setHeaderMenuItemGap] = useState<number>(builderData.headerMenuItemGap !== undefined ? builderData.headerMenuItemGap : 24);
  const [headerMenuHoverEffect, setHeaderMenuHoverEffect] = useState<'underline' | 'background' | 'line' | 'scale' | 'none'>(builderData.headerMenuHoverEffect || 'none');

  const [headerWidthMode, setHeaderWidthMode] = useState<'full' | 'boxed'>(builderData.headerWidthMode || 'boxed');
  const [headerContainerWidth, setHeaderContainerWidth] = useState<number>(builderData.headerContainerWidth !== undefined ? builderData.headerContainerWidth : 1280);
  const [headerPadding, setHeaderPadding] = useState<number>(builderData.headerPadding !== undefined ? builderData.headerPadding : 16);

  const [headerBtnPrimaryText, setHeaderBtnPrimaryText] = useState<string>(builderData.headerBtnPrimaryText || '');
  const [headerBtnPrimaryBg, setHeaderBtnPrimaryBg] = useState<string>(builderData.headerBtnPrimaryBg || '');
  const [headerBtnPrimaryTextColor, setHeaderBtnPrimaryTextColor] = useState<string>(builderData.headerBtnPrimaryTextColor || '');
  const [headerBtnPrimaryRadius, setHeaderBtnPrimaryRadius] = useState<string>(builderData.headerBtnPrimaryRadius || '');
  const [headerBtnPrimaryPadding, setHeaderBtnPrimaryPadding] = useState<string>(builderData.headerBtnPrimaryPadding || '');
  const [headerBtnPrimaryShadow, setHeaderBtnPrimaryShadow] = useState<string>(builderData.headerBtnPrimaryShadow || '');
  const [headerBtnPrimaryHoverAnim, setHeaderBtnPrimaryHoverAnim] = useState<'grow' | 'shrink' | 'none'>(builderData.headerBtnPrimaryHoverAnim || 'grow');

  const [headerBtnSecondaryText, setHeaderBtnSecondaryText] = useState<string>(builderData.headerBtnSecondaryText || 'Admin');
  const [headerBtnSecondaryBg, setHeaderBtnSecondaryBg] = useState<string>(builderData.headerBtnSecondaryBg || '');
  const [headerBtnSecondaryTextColor, setHeaderBtnSecondaryTextColor] = useState<string>(builderData.headerBtnSecondaryTextColor || '');
  const [headerBtnSecondaryRadius, setHeaderBtnSecondaryRadius] = useState<string>(builderData.headerBtnSecondaryRadius || '');
  const [headerBtnSecondaryPadding, setHeaderBtnSecondaryPadding] = useState<string>(builderData.headerBtnSecondaryPadding || '');
  const [headerBtnSecondaryShadow, setHeaderBtnSecondaryShadow] = useState<string>(builderData.headerBtnSecondaryShadow || '');
  const [headerBtnSecondaryHoverAnim, setHeaderBtnSecondaryHoverAnim] = useState<'grow' | 'shrink' | 'none'>(builderData.headerBtnSecondaryHoverAnim || 'none');

  const [mobileLogoSize, setMobileLogoSize] = useState<number>(builderData.mobileLogoSize !== undefined ? builderData.mobileLogoSize : 36);
  const [mobileHamburgerColor, setMobileHamburgerColor] = useState<string>(builderData.mobileHamburgerColor || '#1F2937');
  const [mobileDrawerBg, setMobileDrawerBg] = useState<string>(builderData.mobileDrawerBg || '#FFFFFF');
  const [mobileDrawerTextColor, setMobileDrawerTextColor] = useState<string>(builderData.mobileDrawerTextColor || '#1F2937');
  const [mobileDrawerAnim, setMobileDrawerAnim] = useState<'slide-left' | 'slide-right' | 'fade'>(builderData.mobileDrawerAnim || 'slide-left');

  // 4. Hero Section
  const [heroTitle, setHeroTitle] = useState(websiteSettings.heroTitle || 'We Take Care of the Job. You Enjoy the Space.');
  const [heroSubtitle, setHeroSubtitle] = useState(websiteSettings.heroSubtitle || 'Premium, white-glove property services for residential and commercial spaces. Fast, fully insured, and eco-friendly practices.');
  const [heroImage, setHeroImage] = useState(websiteSettings.heroImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop');
  const [heroVideoUrl, setHeroVideoUrl] = useState(builderData.heroVideoUrl || '');
  const [heroOverlay, setHeroOverlay] = useState<number>(builderData.heroOverlay || 50);
  const [heroBadge, setHeroBadge] = useState<string>(builderData.heroBadge || 'Eco-Friendly Disposal Experts');
  const [heroStats, setHeroStats] = useState<Array<{ label: string, value: string }>>(
    builderData.heroStats || [
      { label: 'Happy Customers', value: '2,500+' },
      { label: 'Verified Reviews', value: '4.9★' },
      { label: 'Years Experience', value: '15+' },
    ]
  );
  const [heroRating, setHeroRating] = useState<number>(builderData.heroRating || 5);
  const [heroPhone, setHeroPhone] = useState(builderData.heroPhone || '(555) 123-4567');

  // 5. About Story
  const [aboutTitle, setAboutTitle] = useState(builderData.aboutTitle || 'Dedicated to Elite Standards');
  const [aboutDescription, setAboutDescription] = useState(websiteSettings.aboutDescription || 'Founded on the principles of reliability, professionalism, and community service, our company has grown into a leading premium property service provider.');
  const [aboutImage, setAboutImage] = useState(websiteSettings.aboutImage || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop');
  const [aboutMission, setAboutMission] = useState(builderData.aboutMission || 'To offer immaculate service with extreme reliability.');
  const [aboutVision, setAboutVision] = useState(builderData.aboutVision || 'To be the standard of excellence in property maintenance.');
  const [aboutExperience, setAboutExperience] = useState(builderData.aboutExperience || '15+ Years of Certified Field Experience');

  // 6. Services Catalog Settings
  const [servicesLayout, setServicesLayout] = useState<'grid' | 'carousel'>(builderData.servicesLayout || 'grid');
  const [servicesShowPrice, setServicesShowPrice] = useState<boolean>(builderData.servicesShowPrice !== false);
  const [servicesButtonText, setServicesButtonText] = useState(builderData.servicesButtonText || 'Book Now');

  // 7. Why Choose Us (Features)
  const [featuresList, setFeaturesList] = useState<Array<{ icon: string, title: string, desc: string, enabled?: boolean }>>(
    builderData.features || [
      { icon: 'Clock', title: 'On-Time Arrival', desc: 'No sitting around in broad 4-hour slots. We value your schedule.' },
      { icon: 'ShieldCheck', title: 'Licensed & Insured', desc: '100% comprehensive general liability coverage protects you.' },
      { icon: 'Sparkles', title: 'Eco-Friendly Commit', desc: 'Responsible sorting. We repurpose, donate, or recycle up to 70%.' },
      { icon: 'ThumbsUp', title: 'Upfront Estimates', desc: 'Total price agreement beforehand. Zero hidden surcharges, guaranteed.' },
    ]
  );

  // 8. Gallery (Dynamic representation)
  // Gallery images are read-only representation from CRM db, but can upload/link
  
  // 9. Reviews (Testimonial modes)
  const [testimonialMode, setTestimonialMode] = useState<'manual' | 'crm' | 'autosync'>(builderData.testimonialMode || 'autosync');

  // 10. FAQ
  const [faqList, setFaqList] = useState<Array<{ q: string, a: string }>>(
    builderData.faqList || [
      { q: 'How are estimates calculated?', a: 'Estimates are based on the volume, complexity, or hours required for your specific property service. We offer upfront pricing with zero surprises.' },
      { q: 'Are you fully insured against damages?', a: 'Yes! We carry comprehensive general liability coverage and complete property protection insurance so your space is 100% safe.' },
    ]
  );

  // 11. Contact Coordinates
  const [contactPhone, setContactPhone] = useState(websiteSettings.contactPhone || '(555) 123-4567');
  const [contactEmail, setContactEmail] = useState(websiteSettings.contactEmail || 'contact@serviceflow.example.com');
  const [contactAddress, setContactAddress] = useState(websiteSettings.contactAddress || '123 Main St, Springfield, IL 62701');
  const [googleMap, setGoogleMap] = useState(websiteSettings.googleMap || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d193595.1583091352!2d-74.11976373059815!3d40.69766374859258!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2s!4v1652711654321!5m2!1sen!2s');

  // 12. Footer
  const [footerCopyright, setFooterCopyright] = useState(websiteSettings.footerCopyright || '© 2026 ServiceFlow Demo Inc. All rights reserved.');
  const [footerColumns, setFooterColumns] = useState<Array<{ title: string, items: Array<{ label: string, link: string }> }>>(
    builderData.footerColumns || [
      { title: 'Services', items: [{ label: 'View Catalog', link: '/services' }] },
      { title: 'Company', items: [{ label: 'About Us', link: '/about' }, { label: 'Contact', link: '/contact' }] },
      { title: 'Legal', items: [{ label: 'Privacy Policy', link: '#' }, { label: 'Terms of Service', link: '#' }] }
    ]
  );

  // 13. SEO & Analytics
  const [seoMetaTitle, setSeoMetaTitle] = useState(websiteSettings.seoMetaTitle || 'Premium Property Services | ServiceFlow');
  const [seoMetaDescription, setSeoMetaDescription] = useState(websiteSettings.seoMetaDescription || 'Professional residential and commercial services. Safe, insured, and environment-friendly.');
  const [seoKeywords, setSeoKeywords] = useState(builderData.seoKeywords || 'pressure washing, junk removal, cleaning, painting');
  const [seoAnalytics, setSeoAnalytics] = useState(builderData.seoAnalytics || '');

  // 14. Forms Settings
  const [formTitle, setFormTitle] = useState(builderData.formTitle || 'Request a Free Quote');
  const [formSuccessMessage, setFormSuccessMessage] = useState(builderData.formSuccessMessage || 'Thank you for your request! We will get back to you shortly.');
  const [formEnablePhone, setFormEnablePhone] = useState<boolean>(builderData.formEnablePhone !== false);
  const [formEnableMessage, setFormEnableMessage] = useState<boolean>(builderData.formEnableMessage !== false);
  const [formSubmitButtonText, setFormSubmitButtonText] = useState(builderData.formSubmitButtonText || 'Submit Quote Request');

  // 15. Social Links
  const [socialLinks, setSocialLinks] = useState({
    facebook: (websiteSettings.socialLinks as any)?.facebook || 'https://facebook.com',
    twitter: (websiteSettings.socialLinks as any)?.twitter || 'https://twitter.com',
    instagram: (websiteSettings.socialLinks as any)?.instagram || 'https://instagram.com',
    linkedin: (websiteSettings.socialLinks as any)?.linkedin || '',
    youtube: (websiteSettings.socialLinks as any)?.youtube || '',
  });

  // 16. Business Hours
  const [businessHoursWeekdays, setBusinessHoursWeekdays] = useState(
    builderData.businessHours?.weekdays || '8:00 AM - 6:00 PM'
  );
  const [businessHoursWeekends, setBusinessHoursWeekends] = useState(
    builderData.businessHours?.weekends || '9:00 AM - 4:00 PM'
  );

  // 17. Service Areas
  const [serviceAreas, setServiceAreas] = useState<string[]>(
    builderData.serviceAreas || ['San Francisco', 'Oakland', 'San Jose']
  );
  const [newArea, setNewArea] = useState('');

  // 18. Colors
  const [primaryColor, setPrimaryColor] = useState(websiteSettings.primaryColor || '#2563EB');
  const [secondaryColor, setSecondaryColor] = useState(websiteSettings.secondaryColor || '#1D4ED8');
  const [accentColor, setAccentColor] = useState(builderData.accentColor || '#10B981');
  const [backgroundColor, setBackgroundColor] = useState(builderData.backgroundColor || '#FFFFFF');

  // 19. Typography
  const [fontFamily, setFontFamily] = useState(builderData.fontFamily || 'sans');

  // 20. Buttons & Rounding
  const [buttonStyle, setButtonStyle] = useState(builderData.buttonStyle || 'rounded-xl');
  const [borderRadius, setBorderRadius] = useState(builderData.borderRadius || '18px');

  // 21. Animations
  const [animationsEnabled, setAnimationsEnabled] = useState<boolean>(builderData.animationsEnabled !== false);
  const [animationType, setAnimationType] = useState(builderData.animationType || 'fade');

  // Section specific styles
  const [sectionStyles, setSectionStyles] = useState<Record<string, any>>(builderData.sectionStyles || {});

  // Advanced code insertions preserved
  const [customHeaderCode, setCustomHeaderCode] = useState(builderData.customHeaderCode || '');
  const [customBodyCode, setCustomBodyCode] = useState(builderData.customBodyCode || '');
  const [customFooterCode, setCustomFooterCode] = useState(builderData.customFooterCode || '');

  // Process Steps
  const [processSteps, setProcessSteps] = useState<Array<{ step: number, title: string, desc: string }>>(
    builderData.processSteps || [
      { step: 1, title: 'Book Online', desc: 'Choose a date, time, and service tier in under 60 seconds.' },
      { step: 2, title: 'Expert Match', desc: 'We deploy certified specialists matching your exact needs.' },
      { step: 3, title: 'Elite Execution', desc: 'Our team performs the task with eco-friendly standard procedures.' },
      { step: 4, title: 'Complete Approval', desc: 'Inspect our work. You only pay after you are 100% satisfied.' },
    ]
  );

  // ----------------------------------------------------
  // BUILDER ENGINE STATE
  // ----------------------------------------------------
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [activeTab, setActiveTab] = useState<string>(() => localStorage.getItem('website_builder_active_tab') || 'general');
  const [expandedHeaderSection, setExpandedHeaderSection] = useState<string>('layout');
  const [expandedSection, setExpandedSection] = useState<string | null>(() => localStorage.getItem('website_builder_expanded_section'));
  const [activeStyleSubTab, setActiveStyleSubTab] = useState<'bg' | 'layout' | 'text' | 'visibility' | 'animation'>(() => {
    return (localStorage.getItem('website_builder_active_style_sub_tab') as any) || 'bg';
  });

  const handleSetActiveTab = (tabId: string) => {
    setActiveTab(tabId);
    localStorage.setItem('website_builder_active_tab', tabId);
  };

  const handleToggleSection = (sectionId: string) => {
    setExpandedSection((prev) => {
      const next = prev === sectionId ? null : sectionId;
      if (next) {
        localStorage.setItem('website_builder_expanded_section', next);
      } else {
        localStorage.removeItem('website_builder_expanded_section');
      }
      return next;
    });
  };

  const handleSetActiveStyleSubTab = (tab: 'bg' | 'layout' | 'text' | 'visibility' | 'animation') => {
    setActiveStyleSubTab(tab);
    localStorage.setItem('website_builder_active_style_sub_tab', tab);
  };

  const handleUpdateSectionStyle = (sectionId: string, key: keyof SectionStyle, value: any) => {
    const style: SectionStyle = {
      ...defaultSectionStyle(sectionId),
      ...(sectionStyles[sectionId] || {})
    };
    const updatedSection = { ...style, [key]: value };
    const updatedStyles = {
      ...sectionStyles,
      [sectionId]: updatedSection
    };
    setSectionStyles(updatedStyles);
    pushToHistory({ ...currentSnapshot, sectionStyles: updatedStyles });
  };

  const [tabSearchQuery, setTabSearchQuery] = useState<string>('');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [selectedPreviewPage, setSelectedPreviewPage] = useState('Home');
  const [previewRefreshKey, setPreviewRefreshKey] = useState(0);

  // Undo/Redo stacks
  const [history, setHistory] = useState<any[]>([]);
  const [historyPointer, setHistoryPointer] = useState(-1);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Snapshot config
  const currentSnapshot = useMemo(() => ({
    companyName, companySlogan, companyLogo, seoFavicon, primaryColor, secondaryColor, accentColor,
    backgroundColor, fontFamily, buttonStyle, borderRadius, menuItems, stickyHeader, transparentHeader,
    navCtaText, navCtaLink, heroTitle, heroSubtitle, heroImage, heroVideoUrl, heroOverlay, heroStats,
    heroRating, heroPhone, heroBadge, servicesLayout, servicesShowPrice, servicesButtonText, aboutTitle, aboutDescription,
    aboutImage, aboutMission, aboutVision, aboutExperience, featuresList, processSteps, testimonialMode,
    serviceAreas, faqList, contactPhone, contactEmail, contactAddress, googleMap, footerCopyright,
    socialLinks, footerColumns, seoMetaTitle, seoMetaDescription, seoKeywords, seoAnalytics,
    customHeaderCode, customBodyCode, customFooterCode, globalSpacing, containerWidth, cardStyle,
    formTitle, formSuccessMessage, formEnablePhone, formEnableMessage, formSubmitButtonText,
    businessHoursWeekdays, businessHoursWeekends, animationsEnabled, animationType, sectionStyles,
    
    // Header Advanced settings
    headerLayout, headerKeepTransparentAtTop, headerScrollBgColor, headerScrollBlur, headerScrollShadow, 
    headerScrollHeight, headerScrollLogoSize, headerScrollMenuColor, headerScrollButtonColor, headerScrollAnim, 
    headerScrollAnimDuration, headerBgColor, headerTextColor, headerMenuHoverColor, headerMenuActiveColor, 
    headerPhoneIconColor, headerCtaBgColor, headerCtaTextColor, headerCtaHoverColor, headerAdminBtnColor, 
    headerHamburgerColor, showTopBar, topBarPhone, topBarEmail, topBarHours, topBarSocials, 
    companyLogoWhite, companyLogoDark, headerAutoSwitchLogo, logoWidth, logoHeight, headerMenuFont, 
    headerMenuFontSize, headerMenuLetterSpacing, headerMenuWeight, headerMenuAlignment, headerMenuItemGap, 
    headerMenuHoverEffect, headerWidthMode, headerContainerWidth, headerPadding, headerBtnPrimaryText, 
    headerBtnPrimaryBg, headerBtnPrimaryTextColor, headerBtnPrimaryRadius, headerBtnPrimaryPadding, 
    headerBtnPrimaryShadow, headerBtnPrimaryHoverAnim, headerBtnSecondaryText, headerBtnSecondaryBg, 
    headerBtnSecondaryTextColor, headerBtnSecondaryRadius, headerBtnSecondaryPadding, headerBtnSecondaryShadow, 
    headerBtnSecondaryHoverAnim, mobileLogoSize, mobileHamburgerColor, mobileDrawerBg, mobileDrawerTextColor, 
    mobileDrawerAnim
  }), [
    companyName, companySlogan, companyLogo, seoFavicon, primaryColor, secondaryColor, accentColor,
    backgroundColor, fontFamily, buttonStyle, borderRadius, menuItems, stickyHeader, transparentHeader,
    navCtaText, navCtaLink, heroTitle, heroSubtitle, heroImage, heroVideoUrl, heroOverlay, heroStats,
    heroRating, heroPhone, heroBadge, servicesLayout, servicesShowPrice, servicesButtonText, aboutTitle, aboutDescription,
    aboutImage, aboutMission, aboutVision, aboutExperience, featuresList, processSteps, testimonialMode,
    serviceAreas, faqList, contactPhone, contactEmail, contactAddress, googleMap, footerCopyright,
    socialLinks, footerColumns, seoMetaTitle, seoMetaDescription, seoKeywords, seoAnalytics,
    customHeaderCode, customBodyCode, customFooterCode, globalSpacing, containerWidth, cardStyle,
    formTitle, formSuccessMessage, formEnablePhone, formEnableMessage, formSubmitButtonText,
    businessHoursWeekdays, businessHoursWeekends, animationsEnabled, animationType, sectionStyles,
    
    // Header Advanced dependencies
    headerLayout, headerKeepTransparentAtTop, headerScrollBgColor, headerScrollBlur, headerScrollShadow, 
    headerScrollHeight, headerScrollLogoSize, headerScrollMenuColor, headerScrollButtonColor, headerScrollAnim, 
    headerScrollAnimDuration, headerBgColor, headerTextColor, headerMenuHoverColor, headerMenuActiveColor, 
    headerPhoneIconColor, headerCtaBgColor, headerCtaTextColor, headerCtaHoverColor, headerAdminBtnColor, 
    headerHamburgerColor, showTopBar, topBarPhone, topBarEmail, topBarHours, topBarSocials, 
    companyLogoWhite, companyLogoDark, headerAutoSwitchLogo, logoWidth, logoHeight, headerMenuFont, 
    headerMenuFontSize, headerMenuLetterSpacing, headerMenuWeight, headerMenuAlignment, headerMenuItemGap, 
    headerMenuHoverEffect, headerWidthMode, headerContainerWidth, headerPadding, headerBtnPrimaryText, 
    headerBtnPrimaryBg, headerBtnPrimaryTextColor, headerBtnPrimaryRadius, headerBtnPrimaryPadding, 
    headerBtnPrimaryShadow, headerBtnPrimaryHoverAnim, headerBtnSecondaryText, headerBtnSecondaryBg, 
    headerBtnSecondaryTextColor, headerBtnSecondaryRadius, headerBtnSecondaryPadding, headerBtnSecondaryShadow, 
    headerBtnSecondaryHoverAnim, mobileLogoSize, mobileHamburgerColor, mobileDrawerBg, mobileDrawerTextColor, 
    mobileDrawerAnim
  ]);

  // Local states for Gallery and Testimonials
  const [localTestimonials, setLocalTestimonials] = useState<any[]>([]);
  const [localGalleryImages, setLocalGalleryImages] = useState<any[]>([]);

  // Load initial gallery and testimonials
  useEffect(() => {
    if (data.testimonials && localTestimonials.length === 0) {
      setLocalTestimonials(builderData.testimonials || builderData.manualTestimonials || data.testimonials || []);
    }
  }, [data.testimonials, builderData.testimonials, builderData.manualTestimonials]);

  useEffect(() => {
    if (data.galleryImages && localGalleryImages.length === 0) {
      setLocalGalleryImages(builderData.galleryImages || data.galleryImages || []);
    }
  }, [data.galleryImages, builderData.galleryImages]);

  const previewSettings = useMemo(() => ({
    ...currentSnapshot,
    features: featuresList,
    services: publicServices,
    galleryImages: localGalleryImages,
    testimonials: localTestimonials,
    businessHours: {
      weekdays: businessHoursWeekdays,
      weekends: businessHoursWeekends
    }
  }), [currentSnapshot, featuresList, publicServices, localGalleryImages, localTestimonials, businessHoursWeekdays, businessHoursWeekends]);

  // Handle unsaved changes tracking
  useEffect(() => {
    const originalSnapshotStr = JSON.stringify({
      companyName: websiteSettings.companyName || 'ServiceFlow Inc.',
      companySlogan: websiteSettings.companySlogan || 'Premium Local Property Solutions',
      companyLogo: websiteSettings.companyLogo || '',
      heroTitle: websiteSettings.heroTitle || 'We Take Care of the Job. You Enjoy the Space.',
      heroSubtitle: websiteSettings.heroSubtitle || 'Premium, white-glove property services for residential and commercial spaces.',
      heroImage: websiteSettings.heroImage || 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?q=80&w=1200&auto=format&fit=crop',
      aboutDescription: websiteSettings.aboutDescription || 'Founded on the principles of reliability, professionalism, and community service, our company has grown into a leading premium property service provider.',
      aboutImage: websiteSettings.aboutImage || 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop',
      contactPhone: websiteSettings.contactPhone || '(555) 123-4567',
      contactEmail: websiteSettings.contactEmail || 'contact@serviceflow.example.com',
      contactAddress: websiteSettings.contactAddress || '123 Main St, Springfield, IL 62701',
      googleMap: websiteSettings.googleMap || 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d193595.1583091352!2d-74.11976373059815!3d40.69766374859258!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2s!4v1652711654321!5m2!1sen!2s',
      footerCopyright: websiteSettings.footerCopyright || '© 2026 ServiceFlow Demo Inc. All rights reserved.',
      seoMetaTitle: websiteSettings.seoMetaTitle || 'Premium Property Services | ServiceFlow',
      seoMetaDescription: websiteSettings.seoMetaDescription || 'Professional residential and commercial services. Safe, insured, and environment-friendly.'
    });

    const currentCheckStr = JSON.stringify({
      companyName, companySlogan, companyLogo, heroTitle, heroSubtitle, heroImage,
      aboutDescription, aboutImage, contactPhone, contactEmail, contactAddress, googleMap,
      footerCopyright, seoMetaTitle, seoMetaDescription
    });

    setHasUnsavedChanges(originalSnapshotStr !== currentCheckStr);
  }, [currentSnapshot, websiteSettings]);

  const pushToHistory = (snapshot: any) => {
    const nextHistory = history.slice(0, historyPointer + 1);
    nextHistory.push(JSON.parse(JSON.stringify(snapshot)));
    setHistory(nextHistory);
    setHistoryPointer(nextHistory.length - 1);
  };

  const undo = () => {
    if (historyPointer > 0) {
      const prevPointer = historyPointer - 1;
      setHistoryPointer(prevPointer);
      applySnapshot(history[prevPointer]);
      toast.success('Undone');
    } else {
      toast.error('Nothing to undo');
    }
  };

  const redo = () => {
    if (historyPointer < history.length - 1) {
      const nextPointer = historyPointer + 1;
      setHistoryPointer(nextPointer);
      applySnapshot(history[nextPointer]);
      toast.success('Redone');
    } else {
      toast.error('Nothing to redo');
    }
  };

  const applySnapshot = (snap: any) => {
    if (!snap) return;
    setCompanyName(snap.companyName);
    setCompanySlogan(snap.companySlogan);
    setCompanyLogo(snap.companyLogo || '');
    setSeoFavicon(snap.seoFavicon || '');
    setPrimaryColor(snap.primaryColor);
    setSecondaryColor(snap.secondaryColor);
    setAccentColor(snap.accentColor);
    setBackgroundColor(snap.backgroundColor);
    setFontFamily(snap.fontFamily);
    setButtonStyle(snap.buttonStyle);
    setBorderRadius(snap.borderRadius);
    setMenuItems(snap.menuItems);
    setStickyHeader(snap.stickyHeader);
    setTransparentHeader(snap.transparentHeader);
    setNavCtaText(snap.navCtaText);
    setNavCtaLink(snap.navCtaLink);
    setHeroTitle(snap.heroTitle);
    setHeroSubtitle(snap.heroSubtitle);
    setHeroImage(snap.heroImage);
    setHeroVideoUrl(snap.heroVideoUrl || '');
    setHeroOverlay(snap.heroOverlay);
    setHeroBadge(snap.heroBadge || 'Eco-Friendly Disposal Experts');
    setHeroStats(snap.heroStats);
    setHeroRating(snap.heroRating);
    setHeroPhone(snap.heroPhone);
    setServicesLayout(snap.servicesLayout);
    setServicesShowPrice(snap.servicesShowPrice);
    setServicesButtonText(snap.servicesButtonText);
    setAboutTitle(snap.aboutTitle);
    setAboutDescription(snap.aboutDescription);
    setAboutImage(snap.aboutImage);
    setAboutMission(snap.aboutMission);
    setAboutVision(snap.aboutVision);
    setAboutExperience(snap.aboutExperience);
    setFeaturesList(snap.featuresList);
    setProcessSteps(snap.processSteps);
    setTestimonialMode(snap.testimonialMode);
    setServiceAreas(snap.serviceAreas);
    setFaqList(snap.faqList);
    setContactPhone(snap.contactPhone);
    setContactEmail(snap.contactEmail);
    setContactAddress(snap.contactAddress);
    setGoogleMap(snap.googleMap);
    setFooterCopyright(snap.footerCopyright);
    setSocialLinks(snap.socialLinks);
    setFooterColumns(snap.footerColumns);
    setSeoMetaTitle(snap.seoMetaTitle);
    setSeoMetaDescription(snap.seoMetaDescription);
    setSeoKeywords(snap.seoKeywords);
    setSeoAnalytics(snap.seoAnalytics);
    setCustomHeaderCode(snap.customHeaderCode);
    setCustomBodyCode(snap.customBodyCode);
    setCustomFooterCode(snap.customFooterCode);
    setGlobalSpacing(snap.globalSpacing);
    setContainerWidth(snap.containerWidth);
    setCardStyle(snap.cardStyle);
    setFormTitle(snap.formTitle || 'Request a Free Quote');
    setFormSuccessMessage(snap.formSuccessMessage || '');
    setFormEnablePhone(snap.formEnablePhone !== false);
    setFormEnableMessage(snap.formEnableMessage !== false);
    setFormSubmitButtonText(snap.formSubmitButtonText || 'Submit Quote Request');
    setBusinessHoursWeekdays(snap.businessHoursWeekdays || '8:00 AM - 6:00 PM');
    setBusinessHoursWeekends(snap.businessHoursWeekends || '9:00 AM - 4:00 PM');
    setAnimationsEnabled(snap.animationsEnabled !== false);
    setAnimationType(snap.animationType || 'fade');

    // Advanced Header Settings
    setHeaderLayout(snap.headerLayout || 'sticky');
    setHeaderKeepTransparentAtTop(snap.headerKeepTransparentAtTop !== false);
    setHeaderScrollBgColor(snap.headerScrollBgColor || '#FFFFFF');
    setHeaderScrollBlur(snap.headerScrollBlur !== undefined ? snap.headerScrollBlur : 8);
    setHeaderScrollShadow(snap.headerScrollShadow || 'shadow-md');
    setHeaderScrollHeight(snap.headerScrollHeight !== undefined ? snap.headerScrollHeight : 70);
    setHeaderScrollLogoSize(snap.headerScrollLogoSize !== undefined ? snap.headerScrollLogoSize : 32);
    setHeaderScrollMenuColor(snap.headerScrollMenuColor || '#1F2937');
    setHeaderScrollButtonColor(snap.headerScrollButtonColor || '#2563EB');
    setHeaderScrollAnim(snap.headerScrollAnim || 'fade');
    setHeaderScrollAnimDuration(snap.headerScrollAnimDuration !== undefined ? snap.headerScrollAnimDuration : 0.3);

    setHeaderBgColor(snap.headerBgColor || '#FFFFFF');
    setHeaderTextColor(snap.headerTextColor || '#1F2937');
    setHeaderMenuHoverColor(snap.headerMenuHoverColor || '#2563EB');
    setHeaderMenuActiveColor(snap.headerMenuActiveColor || '#2563EB');
    setHeaderPhoneIconColor(snap.headerPhoneIconColor || '#2563EB');
    setHeaderCtaBgColor(snap.headerCtaBgColor || '#2563EB');
    setHeaderCtaTextColor(snap.headerCtaTextColor || '#FFFFFF');
    setHeaderCtaHoverColor(snap.headerCtaHoverColor || '#1D4ED8');
    setHeaderAdminBtnColor(snap.headerAdminBtnColor || '#4B5563');
    setHeaderHamburgerColor(snap.headerHamburgerColor || '#1F2937');

    setShowTopBar(snap.showTopBar === true);
    setTopBarPhone(snap.topBarPhone || '');
    setTopBarEmail(snap.topBarEmail || '');
    setTopBarHours(snap.topBarHours || '');
    setTopBarSocials(snap.topBarSocials || ['facebook', 'instagram', 'twitter']);

    setCompanyLogoWhite(snap.companyLogoWhite || '');
    setCompanyLogoDark(snap.companyLogoDark || '');
    setHeaderAutoSwitchLogo(snap.headerAutoSwitchLogo !== false);
    setLogoWidth(snap.logoWidth !== undefined ? snap.logoWidth : 140);
    setLogoHeight(snap.logoHeight !== undefined ? snap.logoHeight : 40);

    setHeaderMenuFont(snap.headerMenuFont || 'sans');
    setHeaderMenuFontSize(snap.headerMenuFontSize !== undefined ? snap.headerMenuFontSize : 14);
    setHeaderMenuLetterSpacing(snap.headerMenuLetterSpacing || 'normal');
    setHeaderMenuWeight(snap.headerMenuWeight || 'font-semibold');
    setHeaderMenuAlignment(snap.headerMenuAlignment || 'center');
    setHeaderMenuItemGap(snap.headerMenuItemGap !== undefined ? snap.headerMenuItemGap : 24);
    setHeaderMenuHoverEffect(snap.headerMenuHoverEffect || 'none');

    setHeaderWidthMode(snap.headerWidthMode || 'boxed');
    setHeaderContainerWidth(snap.headerContainerWidth !== undefined ? snap.headerContainerWidth : 1280);
    setHeaderPadding(snap.headerPadding !== undefined ? snap.headerPadding : 16);

    setHeaderBtnPrimaryText(snap.headerBtnPrimaryText || '');
    setHeaderBtnPrimaryBg(snap.headerBtnPrimaryBg || '');
    setHeaderBtnPrimaryTextColor(snap.headerBtnPrimaryTextColor || '');
    setHeaderBtnPrimaryRadius(snap.headerBtnPrimaryRadius || '');
    setHeaderBtnPrimaryPadding(snap.headerBtnPrimaryPadding || '');
    setHeaderBtnPrimaryShadow(snap.headerBtnPrimaryShadow || '');
    setHeaderBtnPrimaryHoverAnim(snap.headerBtnPrimaryHoverAnim || 'grow');

    setHeaderBtnSecondaryText(snap.headerBtnSecondaryText || 'Admin');
    setHeaderBtnSecondaryBg(snap.headerBtnSecondaryBg || '');
    setHeaderBtnSecondaryTextColor(snap.headerBtnSecondaryTextColor || '');
    setHeaderBtnSecondaryRadius(snap.headerBtnSecondaryRadius || '');
    setHeaderBtnSecondaryPadding(snap.headerBtnSecondaryPadding || '');
    setHeaderBtnSecondaryShadow(snap.headerBtnSecondaryShadow || '');
    setHeaderBtnSecondaryHoverAnim(snap.headerBtnSecondaryHoverAnim || 'none');

    setMobileLogoSize(snap.mobileLogoSize !== undefined ? snap.mobileLogoSize : 36);
    setMobileHamburgerColor(snap.mobileHamburgerColor || '#1F2937');
    setMobileDrawerBg(snap.mobileDrawerBg || '#FFFFFF');
    setMobileDrawerTextColor(snap.mobileDrawerTextColor || '#1F2937');
    setMobileDrawerAnim(snap.mobileDrawerAnim || 'slide-left');
    setSectionStyles(snap.sectionStyles || {});
  };

  useEffect(() => {
    if (history.length === 0) {
      setHistory([JSON.parse(JSON.stringify(currentSnapshot))]);
      setHistoryPointer(0);
    }
  }, []);

  const handleSaveDraft = () => {
    setIsSaving(true);
    setTimeout(() => {
      localStorage.setItem('serviceflow_builder_draft', JSON.stringify(currentSnapshot));
      toast.success('Saved draft successfully to Local Storage');
      setIsSaving(false);
    }, 800);
  };

  const handlePublish = async () => {
    setIsPublishing(true);
    try {
      const updatedSettings = {
        ...websiteSettings,
        companyName,
        companySlogan,
        companyLogo,
        primaryColor,
        secondaryColor,
        heroTitle,
        heroSubtitle,
        heroImage,
        ctaButton: navCtaText,
        aboutDescription,
        aboutImage,
        contactPhone,
        contactEmail,
        contactAddress,
        googleMap,
        footerCopyright,
        seoMetaTitle,
        seoMetaDescription,
        seoFavicon,
        socialLinks: {
          ...websiteSettings.socialLinks,
          facebook: socialLinks.facebook,
          twitter: socialLinks.twitter,
          instagram: socialLinks.instagram,
          linkedin: socialLinks.linkedin,
          youtube: socialLinks.youtube,
          builderData: {
            accentColor,
            backgroundColor,
            fontFamily,
            buttonStyle,
            borderRadius,
            menuItems,
            stickyHeader,
            transparentHeader,
            navCtaText,
            navCtaLink,
            heroVideoUrl,
            heroOverlay,
            heroBadge,
            heroStats,
            heroRating,
            heroPhone,
            servicesLayout,
            servicesShowPrice,
            servicesButtonText,
            aboutTitle,
            aboutMission,
            aboutVision,
            aboutExperience,
            features: featuresList,
            processSteps,
            testimonialMode,
            galleryImages: localGalleryImages,
            testimonials: localTestimonials,
            serviceAreas,
            faqList,
            footerColumns,
            seoKeywords,
            seoAnalytics,
            sectionStyles,
            customHeaderCode,
            customBodyCode,
            customFooterCode,
            globalSpacing,
            containerWidth,
            cardStyle,
            formTitle,
            formSuccessMessage,
            formEnablePhone,
            formEnableMessage,
            formSubmitButtonText,
            businessHours: {
              weekdays: businessHoursWeekdays,
              weekends: businessHoursWeekends
            },
            animationsEnabled,
            animationType,
            
            // Header settings
            headerLayout,
            headerKeepTransparentAtTop,
            headerScrollBgColor,
            headerScrollBlur,
            headerScrollShadow,
            headerScrollHeight,
            headerScrollLogoSize,
            headerScrollMenuColor,
            headerScrollButtonColor,
            headerScrollAnim,
            headerScrollAnimDuration,
            headerBgColor,
            headerTextColor,
            headerMenuHoverColor,
            headerMenuActiveColor,
            headerPhoneIconColor,
            headerCtaBgColor,
            headerCtaTextColor,
            headerCtaHoverColor,
            headerAdminBtnColor,
            headerHamburgerColor,
            showTopBar,
            topBarPhone,
            topBarEmail,
            topBarHours,
            topBarSocials,
            companyLogoWhite,
            companyLogoDark,
            headerAutoSwitchLogo,
            logoWidth,
            logoHeight,
            headerMenuFont,
            headerMenuFontSize,
            headerMenuLetterSpacing,
            headerMenuWeight,
            headerMenuAlignment,
            headerMenuItemGap,
            headerMenuHoverEffect,
            headerWidthMode,
            headerContainerWidth,
            headerPadding,
            headerBtnPrimaryText,
            headerBtnPrimaryBg,
            headerBtnPrimaryTextColor,
            headerBtnPrimaryRadius,
            headerBtnPrimaryPadding,
            headerBtnPrimaryShadow,
            headerBtnPrimaryHoverAnim,
            headerBtnSecondaryText,
            headerBtnSecondaryBg,
            headerBtnSecondaryTextColor,
            headerBtnSecondaryRadius,
            headerBtnSecondaryPadding,
            headerBtnSecondaryShadow,
            headerBtnSecondaryHoverAnim,
            mobileLogoSize,
            mobileHamburgerColor,
            mobileDrawerBg,
            mobileDrawerTextColor,
            mobileDrawerAnim
          }
        }
      };

      await updateData({
        websiteSettings: updatedSettings
      });

      setHasUnsavedChanges(false);
      toast.success('Website Builder changes published live!');
    } catch (e: any) {
      toast.error('Failed to publish settings: ' + (e.message || ''));
    } finally {
      setIsPublishing(false);
    }
  };

  const handleAddFeature = () => {
    const updated = [...featuresList, { icon: 'Award', title: 'New Premium Feature', desc: 'Detail about this premium business advantage.' }];
    setFeaturesList(updated);
    pushToHistory({ ...currentSnapshot, featuresList: updated });
  };

  const handleRemoveFeature = (index: number) => {
    const updated = featuresList.filter((_, i) => i !== index);
    setFeaturesList(updated);
    pushToHistory({ ...currentSnapshot, featuresList: updated });
  };

  const handleUpdateFeature = (index: number, key: string, value: any) => {
    const updated = featuresList.map((f, i) => i === index ? { ...f, [key]: value } : f);
    setFeaturesList(updated);
    pushToHistory({ ...currentSnapshot, featuresList: updated });
  };

  const handleMoveFeature = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === featuresList.length - 1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...featuresList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setFeaturesList(updated);
    pushToHistory({ ...currentSnapshot, featuresList: updated });
  };

  // Gallery Handlers
  const handleAddGalleryImage = (url: string, title?: string, category?: string, description?: string) => {
    if (localGalleryImages.length >= 20) {
      toast.error('Maximum limit of 20 gallery images reached.');
      return;
    }
    const newImg = {
      id: 'g-' + Date.now() + Math.random().toString(36).substr(2, 5),
      imageUrl: url,
      title: title || 'New Project Portfolio',
      category: category || 'General',
      description: description || '',
      featured: true,
      displayOrder: localGalleryImages.length
    };
    const updated = [...localGalleryImages, newImg];
    setLocalGalleryImages(updated);
    pushToHistory({ ...currentSnapshot, galleryImages: updated });
  };

  const handleUpdateGalleryItem = (id: string, key: string, value: any) => {
    const updated = localGalleryImages.map(img => img.id === id ? { ...img, [key]: value } : img);
    setLocalGalleryImages(updated);
    pushToHistory({ ...currentSnapshot, galleryImages: updated });
  };

  const handleRemoveGalleryItem = (id: string) => {
    const updated = localGalleryImages.filter(img => img.id !== id);
    setLocalGalleryImages(updated);
    pushToHistory({ ...currentSnapshot, galleryImages: updated });
  };

  const handleMoveGalleryItem = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === localGalleryImages.length - 1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...localGalleryImages];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setLocalGalleryImages(updated);
    pushToHistory({ ...currentSnapshot, galleryImages: updated });
  };

  // Testimonial Handlers
  const handleAddTestimonial = () => {
    const newTestimonial = {
      id: 't-' + Date.now() + Math.random().toString(36).substr(2, 5),
      name: 'Happy Customer',
      role: 'Homeowner',
      text: 'Exceptional service! They were professional, prompt, and exceeded all expectations.',
      rating: 5,
      imageUrl: '',
      verified: true,
      featured: true,
      displayOrder: localTestimonials.length
    };
    const updated = [...localTestimonials, newTestimonial];
    setLocalTestimonials(updated);
    pushToHistory({ ...currentSnapshot, testimonials: updated });
  };

  const handleUpdateTestimonial = (id: string, key: string, value: any) => {
    const updated = localTestimonials.map(t => t.id === id ? { ...t, [key]: value } : t);
    setLocalTestimonials(updated);
    pushToHistory({ ...currentSnapshot, testimonials: updated });
  };

  const handleRemoveTestimonial = (id: string) => {
    const updated = localTestimonials.filter(t => t.id !== id);
    setLocalTestimonials(updated);
    pushToHistory({ ...currentSnapshot, testimonials: updated });
  };

  const handleMoveTestimonial = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === localTestimonials.length - 1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...localTestimonials];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setLocalTestimonials(updated);
    pushToHistory({ ...currentSnapshot, testimonials: updated });
  };

  const handleAddFaq = () => {
    const updated = [...faqList, { q: 'Do you offer customized packages?', a: 'Yes! Contact our team to configure a package matching your exact commercial or residential layout.' }];
    setFaqList(updated);
    pushToHistory({ ...currentSnapshot, faqList: updated });
  };

  const handleRemoveFaq = (index: number) => {
    const updated = faqList.filter((_, i) => i !== index);
    setFaqList(updated);
    pushToHistory({ ...currentSnapshot, faqList: updated });
  };

  const handleMoveFaq = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === faqList.length - 1) return;
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    const updated = [...faqList];
    const temp = updated[index];
    updated[index] = updated[targetIndex];
    updated[targetIndex] = temp;
    setFaqList(updated);
    pushToHistory({ ...currentSnapshot, faqList: updated });
  };

  const handleUpdateFaq = (index: number, key: 'q' | 'a', value: string) => {
    const updated = faqList.map((faq, i) => i === index ? { ...faq, [key]: value } : faq);
    setFaqList(updated);
    pushToHistory({ ...currentSnapshot, faqList: updated });
  };

  const handleAddArea = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newArea.trim()) return;
    const updated = [...serviceAreas, newArea.trim()];
    setServiceAreas(updated);
    setNewArea('');
    pushToHistory({ ...currentSnapshot, serviceAreas: updated });
  };

  const handleRemoveArea = (index: number) => {
    const updated = serviceAreas.filter((_, i) => i !== index);
    setServiceAreas(updated);
    pushToHistory({ ...currentSnapshot, serviceAreas: updated });
  };

  const handleAddMenuItem = () => {
    const updated = [...menuItems, { label: 'New Page', link: '#new' }];
    setMenuItems(updated);
    pushToHistory({ ...currentSnapshot, menuItems: updated });
  };

  const handleRemoveMenuItem = (index: number) => {
    const updated = menuItems.filter((_, i) => i !== index);
    setMenuItems(updated);
    pushToHistory({ ...currentSnapshot, menuItems: updated });
  };

  // ---------------------------------------------------------------------------
  // SECTION SPECIFIC STYLING CONTROLS SUB-COMPONENT
  // ---------------------------------------------------------------------------
  const StaleStyleControl = ({ sectionId }: { sectionId: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [activeSubTab, setActiveSubTab] = useState<'bg' | 'layout' | 'text' | 'visibility' | 'animation'>('bg');
    
    const style: SectionStyle = {
      ...defaultSectionStyle(sectionId),
      ...(sectionStyles[sectionId] || {})
    };

    const updateStyle = (key: keyof SectionStyle, value: any) => {
      const updatedSection = { ...style, [key]: value };
      const updatedStyles = {
        ...sectionStyles,
        [sectionId]: updatedSection
      };
      setSectionStyles(updatedStyles);
      pushToHistory({ ...currentSnapshot, sectionStyles: updatedStyles });
    };

    const gradientPresets = [
      { name: 'None', value: '' },
      { name: 'Cool Slate', value: 'linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)' },
      { name: 'Warm Sunset', value: 'linear-gradient(135deg, #ffedd5 0%, #fed7aa 100%)' },
      { name: 'Dark Ocean', value: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' },
      { name: 'Tech Blue', value: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)' }
    ];

    return (
      <div className="border border-neutral-200 rounded-2xl bg-white shadow-xs overflow-hidden my-4 text-left">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="w-full flex items-center justify-between p-4 bg-neutral-50/50 hover:bg-neutral-50 transition-colors"
        >
          <div className="flex items-center space-x-2.5">
            <Palette className="w-4 h-4 text-blue-600 animate-pulse" />
            <span className="text-xs font-extrabold text-neutral-800 uppercase tracking-wide">
              🎨 Section Style Controls ({sectionId})
            </span>
          </div>
          {isOpen ? <ChevronDown className="w-4 h-4 text-neutral-500" /> : <ChevronRight className="w-4 h-4 text-neutral-500" />}
        </button>

        {isOpen && (
          <div className="p-4 border-t border-neutral-100 bg-white space-y-4">
            {/* SUBTABS */}
            <div className="flex border-b border-neutral-100 pb-2 overflow-x-auto gap-1">
              {(['bg', 'layout', 'text', 'visibility', 'animation'] as const).map((sub) => (
                <button
                  key={sub}
                  type="button"
                  onClick={() => setActiveSubTab(sub)}
                  className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg whitespace-nowrap transition-all ${
                    activeSubTab === sub
                      ? 'bg-blue-600 text-white shadow-xs shadow-blue-500/20'
                      : 'text-neutral-500 hover:bg-neutral-50'
                  }`}
                >
                  {sub === 'bg' ? 'Background' : sub === 'layout' ? 'Layout' : sub === 'text' ? 'Text' : sub === 'visibility' ? 'Visibility' : 'Animation'}
                </button>
              ))}
            </div>

            {/* TAB CONTENT: BACKGROUND */}
            {activeSubTab === 'bg' && (
              <div className="space-y-4 text-xs">
                {/* Background Color */}
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Background Color</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={style.backgroundColor || '#ffffff'}
                      onChange={(e) => updateStyle('backgroundColor', e.target.value)}
                      className="w-8 h-8 rounded-lg border border-neutral-200 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={style.backgroundColor || ''}
                      onChange={(e) => updateStyle('backgroundColor', e.target.value)}
                      placeholder="#ffffff"
                      className="flex-1 px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                {/* Background Gradient */}
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Background Gradient</label>
                  <input
                    type="text"
                    value={style.backgroundGradient || ''}
                    onChange={(e) => updateStyle('backgroundGradient', e.target.value)}
                    placeholder="linear-gradient(135deg, #f1f5f9 0%, #cbd5e1 100%)"
                    className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500 mb-2"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {gradientPresets.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() => updateStyle('backgroundGradient', preset.value)}
                        className={`px-2 py-1 text-[9px] font-bold rounded-lg border transition-all ${
                          style.backgroundGradient === preset.value
                            ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-3xs'
                            : 'border-neutral-200 text-neutral-600 hover:bg-neutral-50'
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Background Image */}
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Background Image URL</label>
                  <div className="space-y-2">
                    <input
                      type="text"
                      value={style.backgroundImage || ''}
                      onChange={(e) => updateStyle('backgroundImage', e.target.value)}
                      placeholder="https://images.unsplash.com/photo-..."
                      className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                    <ImageUploader
                      imageUrl={style.backgroundImage || ''}
                      onUploadSuccess={(url) => updateStyle('backgroundImage', url)}
                      onDelete={() => updateStyle('backgroundImage', '')}
                      folder="gallery"
                      label="Upload Background Image"
                    />
                  </div>
                </div>

                {/* Background Video */}
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Background Video URL (mp4)</label>
                  <input
                    type="text"
                    value={style.backgroundVideo || ''}
                    onChange={(e) => updateStyle('backgroundVideo', e.target.value)}
                    placeholder="https://assets.mixkit.co/videos/preview/..."
                    className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>

                {/* Overlay & Opacity */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Overlay Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={style.backgroundOverlayColor || '#000000'}
                        onChange={(e) => updateStyle('backgroundOverlayColor', e.target.value)}
                        className="w-7 h-7 rounded-lg border border-neutral-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={style.backgroundOverlayColor || ''}
                        onChange={(e) => updateStyle('backgroundOverlayColor', e.target.value)}
                        placeholder="#000000"
                        className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Overlay Opacity ({style.overlayOpacity}%)</label>
                    <input
                      type="range"
                      min="0"
                      max="100"
                      value={style.overlayOpacity || 0}
                      onChange={(e) => updateStyle('overlayOpacity', Number(e.target.value))}
                      className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer mt-3"
                    />
                  </div>
                </div>

                {/* Position, Size, Repeat, Fixed */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Bg Position</label>
                    <select
                      value={style.backgroundPosition || 'center'}
                      onChange={(e) => updateStyle('backgroundPosition', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="center">Center</option>
                      <option value="top">Top</option>
                      <option value="bottom">Bottom</option>
                      <option value="left">Left</option>
                      <option value="right">Right</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Bg Size</label>
                    <select
                      value={style.backgroundSize || 'cover'}
                      onChange={(e) => updateStyle('backgroundSize', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="cover">Cover</option>
                      <option value="contain">Contain</option>
                      <option value="auto">Auto</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Bg Repeat</label>
                    <select
                      value={style.backgroundRepeat || 'no-repeat'}
                      onChange={(e) => updateStyle('backgroundRepeat', e.target.value)}
                      className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    >
                      <option value="no-repeat">No Repeat</option>
                      <option value="repeat">Repeat</option>
                      <option value="repeat-x">Repeat X</option>
                      <option value="repeat-y">Repeat Y</option>
                    </select>
                  </div>
                  <div className="flex items-center space-x-2 mt-4">
                    <input
                      type="checkbox"
                      id={`${sectionId}-fixed-bg`}
                      checked={!!style.fixedBackground}
                      onChange={(e) => updateStyle('fixedBackground', e.target.checked)}
                      className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500"
                    />
                    <label htmlFor={`${sectionId}-fixed-bg`} className="font-bold text-neutral-700 text-[10px] uppercase tracking-wider select-none cursor-pointer">
                      Fixed (Parallax)
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: LAYOUT */}
            {activeSubTab === 'layout' && (
              <div className="space-y-4 text-xs">
                {/* Full Width / Width */}
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-3">
                  <div className="flex flex-col">
                    <span className="font-bold text-neutral-700 uppercase tracking-wide text-[10px]">Full Width Layout</span>
                    <span className="text-[10px] text-neutral-400">Stretch content to edge</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={!!style.fullWidth}
                    onChange={(e) => updateStyle('fullWidth', e.target.checked)}
                    className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4 w-4"
                  />
                </div>

                {!style.fullWidth && (
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Container Max Width ({style.containerWidth}px)</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="600"
                        max="1920"
                        step="20"
                        value={style.containerWidth || 1280}
                        onChange={(e) => updateStyle('containerWidth', Number(e.target.value))}
                        className="flex-1 h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                      />
                      <div className="flex gap-1">
                        <button
                          type="button"
                          onClick={() => updateStyle('containerWidth', 1000)}
                          className="px-1.5 py-0.5 border text-[9px] font-bold rounded hover:bg-neutral-50 text-neutral-600"
                        >
                          1000
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStyle('containerWidth', 1280)}
                          className="px-1.5 py-0.5 border text-[9px] font-bold rounded hover:bg-neutral-50 text-neutral-600"
                        >
                          1280
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStyle('containerWidth', 1536)}
                          className="px-1.5 py-0.5 border text-[9px] font-bold rounded hover:bg-neutral-50 text-neutral-600"
                        >
                          1536
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Paddings */}
                <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150 space-y-3.5">
                  <span className="font-extrabold text-neutral-700 uppercase tracking-wide text-[9px] block text-center border-b border-neutral-100 pb-1.5">PADDING</span>
                  
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Top ({style.paddingTop}px)</label>
                      <input
                        type="range"
                        min="0"
                        max="200"
                        step="4"
                        value={style.paddingTop || 0}
                        onChange={(e) => updateStyle('paddingTop', Number(e.target.value))}
                        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Bottom ({style.paddingBottom}px)</label>
                      <input
                        type="range"
                        min="0"
                        max="200"
                        step="4"
                        value={style.paddingBottom || 0}
                        onChange={(e) => updateStyle('paddingBottom', Number(e.target.value))}
                        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3.5 border-t border-neutral-100 pt-3">
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Left ({style.paddingLeft}px)</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="2"
                        value={style.paddingLeft || 0}
                        onChange={(e) => updateStyle('paddingLeft', Number(e.target.value))}
                        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Right ({style.paddingRight}px)</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="2"
                        value={style.paddingRight || 0}
                        onChange={(e) => updateStyle('paddingRight', Number(e.target.value))}
                        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Margins */}
                <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150 space-y-3.5">
                  <span className="font-extrabold text-neutral-700 uppercase tracking-wide text-[9px] block text-center border-b border-neutral-100 pb-1.5">MARGINS</span>
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Margin Top ({style.sectionMarginTop}px)</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={style.sectionMarginTop || 0}
                        onChange={(e) => updateStyle('sectionMarginTop', Number(e.target.value))}
                        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Margin Bottom ({style.sectionMarginBottom}px)</label>
                      <input
                        type="range"
                        min="0"
                        max="100"
                        step="5"
                        value={style.sectionMarginBottom || 0}
                        onChange={(e) => updateStyle('sectionMarginBottom', Number(e.target.value))}
                        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                  </div>
                </div>

                {/* Border and Shadow */}
                <div className="bg-neutral-50/50 p-3 rounded-2xl border border-neutral-150 space-y-3.5">
                  <span className="font-extrabold text-neutral-700 uppercase tracking-wide text-[9px] block text-center border-b border-neutral-100 pb-1.5">BORDER & SHADOW</span>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Radius ({style.borderRadius}px)</label>
                      <input
                        type="range"
                        min="0"
                        max="40"
                        value={style.borderRadius || 0}
                        onChange={(e) => updateStyle('borderRadius', Number(e.target.value))}
                        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer mt-2"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Shadow</label>
                      <select
                        value={style.shadow || 'none'}
                        onChange={(e) => updateStyle('shadow', e.target.value)}
                        className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                      >
                        <option value="none">None</option>
                        <option value="sm">Small (sm)</option>
                        <option value="md">Medium (md)</option>
                        <option value="lg">Large (lg)</option>
                        <option value="xl">Extra Large (xl)</option>
                        <option value="2xl">Double XL (2xl)</option>
                        <option value="inner">Inner shadow</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 border-t border-neutral-100 pt-3">
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Border Width ({style.borderWidth}px)</label>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={style.borderWidth || 0}
                        onChange={(e) => updateStyle('borderWidth', Number(e.target.value))}
                        className="w-full h-1 bg-neutral-200 rounded-lg appearance-none cursor-pointer mt-2"
                      />
                    </div>
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Border Style</label>
                      <select
                        value={style.borderStyle || 'none'}
                        onChange={(e) => updateStyle('borderStyle', e.target.value)}
                        className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                      >
                        <option value="none">None</option>
                        <option value="solid">Solid</option>
                        <option value="dashed">Dashed</option>
                        <option value="dotted">Dotted</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Border Color</label>
                      <div className="flex gap-1 items-center">
                        <input
                          type="color"
                          value={style.borderColor || '#e2e8f0'}
                          onChange={(e) => updateStyle('borderColor', e.target.value)}
                          className="w-6 h-6 rounded cursor-pointer border"
                        />
                        <input
                          type="text"
                          value={style.borderColor || ''}
                          onChange={(e) => updateStyle('borderColor', e.target.value)}
                          placeholder="#ccc"
                          className="w-full px-1 py-0.5 text-[9px] border rounded bg-white text-neutral-800"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: TEXT */}
            {activeSubTab === 'text' && (
              <div className="space-y-4 text-xs">
                {/* Heading & Description */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Heading Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={style.headingColor || '#0f172a'}
                        onChange={(e) => updateStyle('headingColor', e.target.value)}
                        className="w-7 h-7 rounded-lg border border-neutral-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={style.headingColor || ''}
                        onChange={(e) => updateStyle('headingColor', e.target.value)}
                        placeholder="#0f172a"
                        className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Description Color</label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={style.descriptionColor || '#475569'}
                        onChange={(e) => updateStyle('descriptionColor', e.target.value)}
                        className="w-7 h-7 rounded-lg border border-neutral-200 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={style.descriptionColor || ''}
                        onChange={(e) => updateStyle('descriptionColor', e.target.value)}
                        placeholder="#475569"
                        className="w-full px-2 py-1 text-xs border border-neutral-200 rounded-lg bg-white text-neutral-800"
                      />
                    </div>
                  </div>
                </div>

                {/* Link and Accent overrides */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Link Color</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="color"
                        value={style.linkColor || '#3b82f6'}
                        onChange={(e) => updateStyle('linkColor', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border"
                      />
                      <input
                        type="text"
                        value={style.linkColor || ''}
                        onChange={(e) => updateStyle('linkColor', e.target.value)}
                        placeholder="#3b82f6"
                        className="w-full px-1 py-0.5 text-[9px] border rounded bg-white text-neutral-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Button Color</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="color"
                        value={style.buttonColorOverride || '#2563EB'}
                        onChange={(e) => updateStyle('buttonColorOverride', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border"
                      />
                      <input
                        type="text"
                        value={style.buttonColorOverride || ''}
                        onChange={(e) => updateStyle('buttonColorOverride', e.target.value)}
                        placeholder="Default"
                        className="w-full px-1 py-0.5 text-[9px] border rounded bg-white text-neutral-800"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[9px] mb-1">Accent Override</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="color"
                        value={style.accentColorOverride || '#10B981'}
                        onChange={(e) => updateStyle('accentColorOverride', e.target.value)}
                        className="w-6 h-6 rounded cursor-pointer border"
                      />
                      <input
                        type="text"
                        value={style.accentColorOverride || ''}
                        onChange={(e) => updateStyle('accentColorOverride', e.target.value)}
                        placeholder="Default"
                        className="w-full px-1 py-0.5 text-[9px] border rounded bg-white text-neutral-800"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: VISIBILITY */}
            {activeSubTab === 'visibility' && (
              <div className="space-y-4 text-xs">
                {/* Show/Hide Section */}
                <div className="flex items-center justify-between border-b border-neutral-100 pb-3">
                  <div className="flex flex-col">
                    <span className="font-bold text-neutral-700 uppercase tracking-wide text-[10px]">Show Section on Website</span>
                    <span className="text-[10px] text-neutral-400">Completely enable or disable</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={!!style.showSection}
                    onChange={(e) => updateStyle('showSection', e.target.checked)}
                    className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
                  />
                </div>

                {/* Device specific visibility toggles */}
                <div className="space-y-3 pt-1">
                  <span className="font-extrabold text-neutral-700 uppercase tracking-wide text-[9px] block">Responsive Devices Visibility</span>
                  
                  <div className="flex items-center justify-between p-2 hover:bg-neutral-50 rounded-xl border border-neutral-150">
                    <div className="flex items-center space-x-2">
                      <Monitor className="w-4 h-4 text-neutral-500" />
                      <span className="font-semibold text-neutral-700 text-xs">Desktop Screens</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={!!style.visibleOnDesktop}
                      onChange={(e) => updateStyle('visibleOnDesktop', e.target.checked)}
                      className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4.5 w-4.5 cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between p-2 hover:bg-neutral-50 rounded-xl border border-neutral-150">
                    <div className="flex items-center space-x-2">
                      <Tablet className="w-4 h-4 text-neutral-500" />
                      <span className="font-semibold text-neutral-700 text-xs">Tablet Screens</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={!!style.visibleOnTablet}
                      onChange={(e) => updateStyle('visibleOnTablet', e.target.checked)}
                      className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4.5 w-4.5 cursor-pointer"
                    />
                  </div>

                  <div className="flex items-center justify-between p-2 hover:bg-neutral-50 rounded-xl border border-neutral-150">
                    <div className="flex items-center space-x-2">
                      <Smartphone className="w-4 h-4 text-neutral-500" />
                      <span className="font-semibold text-neutral-700 text-xs">Mobile Screens</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={!!style.visibleOnMobile}
                      onChange={(e) => updateStyle('visibleOnMobile', e.target.checked)}
                      className="rounded border-neutral-300 text-blue-600 focus:ring-blue-500 h-4.5 w-4.5 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* TAB CONTENT: ANIMATION */}
            {activeSubTab === 'animation' && (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-neutral-500 font-bold uppercase tracking-wider text-[10px] mb-1.5">Entrance Animation</label>
                  <select
                    value={style.animationType || 'fade'}
                    onChange={(e) => updateStyle('animationType', e.target.value as any)}
                    className="w-full px-3 py-1.5 text-xs border border-neutral-200 rounded-xl bg-white text-neutral-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  >
                    <option value="none">None (No animation)</option>
                    <option value="fade">Fade In</option>
                    <option value="slide-up">Slide Up</option>
                    <option value="zoom">Zoom In</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  // List of exactly the 21 requested tabs with custom icons
  const allTabs = [
    { id: 'general', label: 'General Settings', icon: Settings, desc: 'Set company names, slogans and layouts' },
    { id: 'branding', label: 'Branding', icon: Sparkles, desc: 'Define site logos, favicons' },
    { id: 'header', label: 'Header', icon: LinkIcon, desc: 'Customize navigation bar options' },
    { id: 'hero', label: 'Hero', icon: Layout, desc: 'Refine primary title, cover & statistics' },
    { id: 'about', label: 'About', icon: Info, desc: 'Corporate details and about story' },
    { id: 'services', label: 'Services', icon: Layers, desc: 'Display options for your catalog' },
    { id: 'why_choose_us', label: 'Why Choose Us', icon: Award, desc: 'Manage your feature grids' },
    { id: 'gallery', label: 'Gallery', icon: ImageIcon, desc: 'View current project portfolio' },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare, desc: 'Configure sync for testimonials' },
    { id: 'faq', label: 'FAQ', icon: QuestionIcon, desc: 'Expandable Q&A accordions' },
    { id: 'contact', label: 'Contact', icon: Phone, desc: 'Physical address & map embed' },
    { id: 'footer', label: 'Footer', icon: FileText, desc: 'Manage legal copyright blocks' },
    { id: 'seo', label: 'SEO', icon: Globe, desc: 'Configure metadata tags & pixels' },
    { id: 'forms', label: 'Forms', icon: Sliders, desc: 'Manage fields and form message defaults' },
    { id: 'socials', label: 'Social Links', icon: LinkIcon, desc: 'Configure facebook, twitter references' },
    { id: 'hours', label: 'Business Hours', icon: Clock, desc: 'Setup operating hours' },
    { id: 'areas', label: 'Service Areas', icon: MapPin, desc: 'Coverage regions' },
    { id: 'colors', label: 'Colors', icon: Palette, desc: 'Site primary & secondary hex values' },
    { id: 'typography', label: 'Typography', icon: Type, desc: 'Choose active text fonts' },
    { id: 'buttons', label: 'Buttons', icon: Sliders, desc: 'Set button shapes and roundness' },
    { id: 'animations', label: 'Animations', icon: ToggleLeft, desc: 'Configure transition types & status' }
  ];

  const filteredTabs = useMemo(() => {
    return allTabs.filter(t => t.label.toLowerCase().includes(tabSearchQuery.toLowerCase()));
  }, [tabSearchQuery]);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-neutral-800 flex flex-col font-sans select-none text-left">
      
      {/* TOP HEADER STATUS TOOLBAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-neutral-200 px-6 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 shadow-2xs">
        <div className="flex items-center space-x-3">
          <Globe className="w-6 h-6 text-blue-600" />
          <div>
            <h1 className="text-xl font-extrabold text-neutral-900 tracking-tight flex items-center gap-2">
              Website Builder
              <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                Premium v2.0
              </span>
            </h1>
            <p className="text-xs text-neutral-500">Search tabs or edit values instantly to keep the public preview synchronized.</p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border bg-white shadow-3xs">
            <span className={`w-2 h-2 rounded-full ${hasUnsavedChanges ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`}></span>
            {hasUnsavedChanges ? (
              <span className="text-amber-700">Unsaved Changes</span>
            ) : (
              <span className="text-emerald-700 font-bold">Published & Live</span>
            )}
          </div>

          <div className="flex items-center border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
            <button 
              onClick={undo}
              disabled={historyPointer <= 0}
              className="p-2 hover:bg-neutral-50 border-r border-neutral-100 disabled:opacity-40 transition-colors"
              title="Undo"
            >
              <Undo2 className="w-4 h-4 text-neutral-600" />
            </button>
            <button 
              onClick={redo}
              disabled={historyPointer >= history.length - 1}
              className="p-2 hover:bg-neutral-50 disabled:opacity-40 transition-colors"
              title="Redo"
            >
              <Redo2 className="w-4 h-4 text-neutral-600" />
            </button>
          </div>

          <button 
            onClick={handleSaveDraft}
            disabled={isSaving}
            className="px-3 py-2 border border-neutral-200 text-neutral-700 hover:bg-neutral-50 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            {isSaving ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            Save Draft
          </button>

          <button 
            onClick={handlePublish}
            disabled={isPublishing}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm shadow-blue-500/20 transition-all active:scale-95 disabled:opacity-50"
          >
            {isPublishing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-4 h-4" />}
            Publish Website
          </button>

          <a 
            href="/" 
            target="_blank" 
            rel="noreferrer"
            className="px-3 py-2 bg-neutral-900 text-white hover:bg-neutral-850 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            Live Site
          </a>
        </div>
      </header>

      {/* THREE PANELS MAIN CONTAINER */}
      <div className="flex-1 flex overflow-hidden h-[calc(100vh-80px)]">
        
        {/* PANEL 1: Searchable tab list of 21 configuration selectors */}
        <div className="w-80 bg-white border-r border-neutral-200 flex flex-col shrink-0">
          <div className="p-4 border-b border-neutral-100 bg-neutral-50/50 space-y-3">
            <h2 className="text-xs font-bold text-neutral-500 flex items-center gap-1.5 uppercase tracking-wider">
              <Sliders className="w-4 h-4 text-neutral-400" />
              Builder Configuration Tabs
            </h2>
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text"
                placeholder="Search 21 settings tabs..."
                value={tabSearchQuery}
                onChange={(e) => setTabSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-neutral-250 bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-xs text-neutral-800"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-2 space-y-1 bg-white">
            {filteredTabs.map((tab) => {
              const TabIcon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleSetActiveTab(tab.id)}
                  className={`w-full text-left p-3 rounded-xl flex items-center justify-between group transition-all duration-200 ${
                    isActive 
                      ? 'bg-blue-50 text-blue-700 font-bold border-l-4 border-blue-600 pl-2' 
                      : 'hover:bg-neutral-50 text-neutral-600'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${isActive ? 'bg-blue-100 text-blue-700' : 'bg-neutral-100 text-neutral-500 group-hover:bg-neutral-200/50'}`}>
                      <TabIcon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-neutral-800 group-hover:text-neutral-900">{tab.label}</div>
                      <p className="text-[10px] text-neutral-400 font-normal line-clamp-1">{tab.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className={`w-3.5 h-3.5 text-neutral-300 group-hover:text-neutral-500 transition-transform ${isActive ? 'translate-x-0.5 text-blue-600' : ''}`} />
                </button>
              );
            })}
            {filteredTabs.length === 0 && (
              <div className="text-center py-8 text-neutral-400 text-xs">No matching tabs found</div>
            )}
          </div>
        </div>

        {/* PANEL 2: Active Tab's complete editable content parameters */}
        <div className="w-96 bg-slate-50 border-r border-neutral-200 overflow-y-auto p-6 shrink-0 space-y-6 text-xs text-left">
          
          <div className="pb-4 border-b border-neutral-200">
            <span className="text-[9px] font-extrabold uppercase tracking-widest text-blue-600">Active Config Component</span>
            <h2 className="text-lg font-extrabold text-neutral-900 mt-0.5">
              {allTabs.find(t => t.id === activeTab)?.label}
            </h2>
          </div>

          {/* Tab 1: General Settings */}
          {activeTab === 'general' && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Company Name</label>
                <input 
                  type="text" 
                  value={companyName} 
                  onChange={(e) => { setCompanyName(e.target.value); pushToHistory({ ...currentSnapshot, companyName: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:outline-none focus:border-blue-500 bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Company Slogan / Tagline</label>
                <input 
                  type="text" 
                  value={companySlogan} 
                  onChange={(e) => { setCompanySlogan(e.target.value); pushToHistory({ ...currentSnapshot, companySlogan: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl focus:outline-none focus:border-blue-500 bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Global Layout Spacing Padding</label>
                <select 
                  value={globalSpacing} 
                  onChange={(e) => { setGlobalSpacing(e.target.value as any); pushToHistory({ ...currentSnapshot, globalSpacing: e.target.value }); }}
                  className="w-full px-2.5 py-2 border border-neutral-200 rounded-xl bg-white focus:outline-none"
                >
                  <option value="small">Comfortable Small Padding</option>
                  <option value="medium">Standard Balanced Spacing</option>
                  <option value="large">Spacious Editorial Padding</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Max Grid Width</label>
                <select 
                  value={containerWidth} 
                  onChange={(e) => { setContainerWidth(e.target.value as any); pushToHistory({ ...currentSnapshot, containerWidth: e.target.value }); }}
                  className="w-full px-2.5 py-2 border border-neutral-200 rounded-xl bg-white focus:outline-none"
                >
                  <option value="narrow">Narrow (1000px)</option>
                  <option value="standard">Standard Default (1280px)</option>
                  <option value="wide">Wide Screen Expand (1500px)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Card Borders Style</label>
                <select 
                  value={cardStyle} 
                  onChange={(e) => { setCardStyle(e.target.value as any); pushToHistory({ ...currentSnapshot, cardStyle: e.target.value }); }}
                  className="w-full px-2.5 py-2 border border-neutral-200 rounded-xl bg-white focus:outline-none"
                >
                  <option value="bordered">Subtle Hairline Borders</option>
                  <option value="shadow">Premium Box Shadow Floaters</option>
                  <option value="flat">Flat Sleek Solid Fill</option>
                </select>
              </div>
            </div>
          )}

          {/* Tab 2: Branding */}
          {activeTab === 'branding' && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Company Logo</label>
                <ImageUploader 
                  imageUrl={companyLogo}
                  onUploadSuccess={(url) => { 
                    setCompanyLogo(url); 
                    pushToHistory({ ...currentSnapshot, companyLogo: url }); 
                  }}
                  onDelete={() => {
                    setCompanyLogo('');
                    pushToHistory({ ...currentSnapshot, companyLogo: '' });
                  }}
                  folder="logos"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">SEO Favicon URL</label>
                <input 
                  type="text" 
                  placeholder="https://... favicon.ico"
                  value={seoFavicon} 
                  onChange={(e) => { setSeoFavicon(e.target.value); pushToHistory({ ...currentSnapshot, seoFavicon: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
            </div>
          )}

          {/* Tab 3: Header */}
          {activeTab === 'header' && (
            <div className="space-y-4">
              <p className="text-xs text-neutral-500 mb-2">
                Configure your website's header layout, brand identity, navigation typography, sticky & scroll transitions, buttons, and mobile drawer with pixel-perfect precision.
              </p>

              {/* SECTION 1: Layout & Style */}
              <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <button
                  type="button"
                  onClick={() => setExpandedHeaderSection(expandedHeaderSection === 'layout' ? '' : 'layout')}
                  className="w-full px-4 py-3 bg-neutral-50 flex items-center justify-between border-b border-neutral-100 hover:bg-neutral-100/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Layout className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-neutral-700 text-sm">1. Header Layout & style</span>
                  </div>
                  {expandedHeaderSection === 'layout' ? (
                    <ChevronDown className="w-4 h-4 text-neutral-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
                {expandedHeaderSection === 'layout' && (
                  <div className="p-4 space-y-4">
                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-2">Layout Option</label>
                      <div className="grid grid-cols-2 gap-2">
                        {[
                          { id: 'transparent', label: 'Transparent', desc: 'Overlays hero' },
                          { id: 'solid', label: 'Solid', desc: 'Standard background' },
                          { id: 'glassmorphism', label: 'Glassmorphism', desc: 'Frosted blur effect' },
                          { id: 'floating', label: 'Floating', desc: 'Detached container' },
                          { id: 'sticky', label: 'Sticky', desc: 'Stays on scroll' }
                        ].map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setHeaderLayout(opt.id as any);
                              pushToHistory({ ...currentSnapshot, headerLayout: opt.id });
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all ${
                              headerLayout === opt.id
                                ? 'border-blue-600 bg-blue-50/50 ring-2 ring-blue-100'
                                : 'border-neutral-200 hover:border-neutral-300'
                            }`}
                          >
                            <span className="block font-bold text-xs text-neutral-800">{opt.label}</span>
                            <span className="block text-[10px] text-neutral-500 leading-normal mt-0.5">{opt.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {headerLayout === 'transparent' && (
                      <div className="bg-amber-50 border border-amber-100 rounded-xl p-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-amber-900 text-xs">Keep Transparent While At Top</span>
                          <input
                            type="checkbox"
                            checked={headerKeepTransparentAtTop}
                            onChange={(e) => {
                              setHeaderKeepTransparentAtTop(e.target.checked);
                              pushToHistory({ ...currentSnapshot, headerKeepTransparentAtTop: e.target.checked });
                            }}
                            className="w-4 h-4 accent-amber-600 rounded cursor-pointer"
                          />
                        </div>
                        <p className="text-[10px] text-amber-800 leading-relaxed">
                          When active, the header background remains fully transparent at the top of the page, and transitions to the Scroll Background Color as the user scrolls.
                        </p>
                      </div>
                    )}

                    <div className="flex items-center justify-between py-2 border-t border-neutral-100">
                      <div className="flex flex-col">
                        <span className="font-bold text-neutral-700 text-xs">Legacy Sticky Mode</span>
                        <span className="text-[10px] text-neutral-500">Enable sticky overlay rendering</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={stickyHeader}
                        onChange={(e) => {
                          setStickyHeader(e.target.checked);
                          pushToHistory({ ...currentSnapshot, stickyHeader: e.target.checked });
                        }}
                        className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 2: Scroll Header Settings */}
              <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <button
                  type="button"
                  onClick={() => setExpandedHeaderSection(expandedHeaderSection === 'scroll' ? '' : 'scroll')}
                  className="w-full px-4 py-3 bg-neutral-50 flex items-center justify-between border-b border-neutral-100 hover:bg-neutral-100/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-neutral-700 text-sm">2. Scroll Settings</span>
                  </div>
                  {expandedHeaderSection === 'scroll' ? (
                    <ChevronDown className="w-4 h-4 text-neutral-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
                {expandedHeaderSection === 'scroll' && (
                  <div className="p-4 space-y-4">
                    <p className="text-[11px] text-neutral-500 italic">
                      Customize how the header behaves, resizes, and transitions once the user begins scrolling.
                    </p>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Scroll Background Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerScrollBgColor}
                          onChange={(e) => {
                            setHeaderScrollBgColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerScrollBgColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerScrollBgColor}
                          onChange={(e) => {
                            setHeaderScrollBgColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerScrollBgColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Scroll Backdrop Blur</label>
                        <span className="text-xs font-bold text-neutral-700">{headerScrollBlur}px</span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="24"
                        value={headerScrollBlur}
                        onChange={(e) => {
                          setHeaderScrollBlur(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, headerScrollBlur: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Scroll Box Shadow</label>
                      <select
                        value={headerScrollShadow}
                        onChange={(e) => {
                          setHeaderScrollShadow(e.target.value);
                          pushToHistory({ ...currentSnapshot, headerScrollShadow: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="none">None (No Shadow)</option>
                        <option value="shadow-sm">Small Shadow (shadow-sm)</option>
                        <option value="shadow-md">Medium Shadow (shadow-md)</option>
                        <option value="shadow-lg">Large Shadow (shadow-lg)</option>
                        <option value="shadow-xl">Extra Large Shadow (shadow-xl)</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Scroll Header Height</label>
                        <span className="text-xs font-bold text-neutral-700">{headerScrollHeight}px</span>
                      </div>
                      <input
                        type="range"
                        min="40"
                        max="120"
                        value={headerScrollHeight}
                        onChange={(e) => {
                          setHeaderScrollHeight(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, headerScrollHeight: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Scroll Logo Height Size</label>
                        <span className="text-xs font-bold text-neutral-700">{headerScrollLogoSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="16"
                        max="80"
                        value={headerScrollLogoSize}
                        onChange={(e) => {
                          setHeaderScrollLogoSize(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, headerScrollLogoSize: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Scroll Menu Text Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerScrollMenuColor}
                          onChange={(e) => {
                            setHeaderScrollMenuColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerScrollMenuColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerScrollMenuColor}
                          onChange={(e) => {
                            setHeaderScrollMenuColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerScrollMenuColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Scroll Button Background Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerScrollButtonColor}
                          onChange={(e) => {
                            setHeaderScrollButtonColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerScrollButtonColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerScrollButtonColor}
                          onChange={(e) => {
                            setHeaderScrollButtonColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerScrollButtonColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Transition Animation</label>
                      <select
                        value={headerScrollAnim}
                        onChange={(e) => {
                          setHeaderScrollAnim(e.target.value as any);
                          pushToHistory({ ...currentSnapshot, headerScrollAnim: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="fade">Fade Transition (Opacity Swap)</option>
                        <option value="slide">Slide Transition (Translate Y)</option>
                        <option value="scale">Scale Transition (Smooth Shrink)</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Transition Duration</label>
                        <span className="text-xs font-bold text-neutral-700">{headerScrollAnimDuration}s</span>
                      </div>
                      <input
                        type="range"
                        min="0.1"
                        max="1.5"
                        step="0.05"
                        value={headerScrollAnimDuration}
                        onChange={(e) => {
                          setHeaderScrollAnimDuration(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, headerScrollAnimDuration: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 3: Palette & Brand Colors */}
              <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <button
                  type="button"
                  onClick={() => setExpandedHeaderSection(expandedHeaderSection === 'palette' ? '' : 'palette')}
                  className="w-full px-4 py-3 bg-neutral-50 flex items-center justify-between border-b border-neutral-100 hover:bg-neutral-100/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Palette className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-neutral-700 text-sm">3. Palette & Colors</span>
                  </div>
                  {expandedHeaderSection === 'palette' ? (
                    <ChevronDown className="w-4 h-4 text-neutral-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
                {expandedHeaderSection === 'palette' && (
                  <div className="p-4 space-y-4">
                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Default Header Background</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerBgColor}
                          onChange={(e) => {
                            setHeaderBgColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerBgColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerBgColor}
                          onChange={(e) => {
                            setHeaderBgColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerBgColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Default Menu Link Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerTextColor}
                          onChange={(e) => {
                            setHeaderTextColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerTextColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerTextColor}
                          onChange={(e) => {
                            setHeaderTextColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerTextColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Menu Link Hover Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerMenuHoverColor}
                          onChange={(e) => {
                            setHeaderMenuHoverColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerMenuHoverColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerMenuHoverColor}
                          onChange={(e) => {
                            setHeaderMenuHoverColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerMenuHoverColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Active Menu Link Indicator</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerMenuActiveColor}
                          onChange={(e) => {
                            setHeaderMenuActiveColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerMenuActiveColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerMenuActiveColor}
                          onChange={(e) => {
                            setHeaderMenuActiveColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerMenuActiveColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Phone Icon color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerPhoneIconColor}
                          onChange={(e) => {
                            setHeaderPhoneIconColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerPhoneIconColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerPhoneIconColor}
                          onChange={(e) => {
                            setHeaderPhoneIconColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerPhoneIconColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Primary CTA Button Background</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerCtaBgColor}
                          onChange={(e) => {
                            setHeaderCtaBgColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerCtaBgColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerCtaBgColor}
                          onChange={(e) => {
                            setHeaderCtaBgColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerCtaBgColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Primary CTA Button Hover</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerCtaHoverColor}
                          onChange={(e) => {
                            setHeaderCtaHoverColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerCtaHoverColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerCtaHoverColor}
                          onChange={(e) => {
                            setHeaderCtaHoverColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerCtaHoverColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Primary CTA Text Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerCtaTextColor}
                          onChange={(e) => {
                            setHeaderCtaTextColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerCtaTextColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerCtaTextColor}
                          onChange={(e) => {
                            setHeaderCtaTextColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerCtaTextColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Mobile Hamburger Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={headerHamburgerColor}
                          onChange={(e) => {
                            setHeaderHamburgerColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerHamburgerColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={headerHamburgerColor}
                          onChange={(e) => {
                            setHeaderHamburgerColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, headerHamburgerColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 4: Logo & Brand Assets */}
              <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <button
                  type="button"
                  onClick={() => setExpandedHeaderSection(expandedHeaderSection === 'logos' ? '' : 'logos')}
                  className="w-full px-4 py-3 bg-neutral-50 flex items-center justify-between border-b border-neutral-100 hover:bg-neutral-100/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Globe className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-neutral-700 text-sm">4. Logo & Brand Assets</span>
                  </div>
                  {expandedHeaderSection === 'logos' ? (
                    <ChevronDown className="w-4 h-4 text-neutral-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
                {expandedHeaderSection === 'logos' && (
                  <div className="p-4 space-y-4">
                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">White/Light Logo URL (For Dark Overlays)</label>
                      <input
                        type="text"
                        placeholder="https://... logo-white.png"
                        value={companyLogoWhite}
                        onChange={(e) => {
                          setCompanyLogoWhite(e.target.value);
                          pushToHistory({ ...currentSnapshot, companyLogoWhite: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Dark Logo URL (For Scroll/Light Headers)</label>
                      <input
                        type="text"
                        placeholder="https://... logo-dark.png"
                        value={companyLogoDark}
                        onChange={(e) => {
                          setCompanyLogoDark(e.target.value);
                          pushToHistory({ ...currentSnapshot, companyLogoDark: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      />
                    </div>

                    <div className="flex items-center justify-between py-2 border-t border-b border-neutral-100">
                      <div className="flex flex-col">
                        <span className="font-bold text-neutral-700 text-xs">Auto Switch Logos</span>
                        <span className="text-[10px] text-neutral-500 leading-normal">Switch logo depending on header brightness background state</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={headerAutoSwitchLogo}
                        onChange={(e) => {
                          setHeaderAutoSwitchLogo(e.target.checked);
                          pushToHistory({ ...currentSnapshot, headerAutoSwitchLogo: e.target.checked });
                        }}
                        className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Logo Render Width (max)</label>
                        <span className="text-xs font-bold text-neutral-700">{logoWidth}px</span>
                      </div>
                      <input
                        type="range"
                        min="60"
                        max="350"
                        value={logoWidth}
                        onChange={(e) => {
                          setLogoWidth(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, logoWidth: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Logo Render Height (max)</label>
                        <span className="text-xs font-bold text-neutral-700">{logoHeight}px</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="120"
                        value={logoHeight}
                        onChange={(e) => {
                          setLogoHeight(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, logoHeight: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 5: Menu Typography & Links */}
              <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <button
                  type="button"
                  onClick={() => setExpandedHeaderSection(expandedHeaderSection === 'menu' ? '' : 'menu')}
                  className="w-full px-4 py-3 bg-neutral-50 flex items-center justify-between border-b border-neutral-100 hover:bg-neutral-100/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Type className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-neutral-700 text-sm">5. Menu Typography & Links</span>
                  </div>
                  {expandedHeaderSection === 'menu' ? (
                    <ChevronDown className="w-4 h-4 text-neutral-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
                {expandedHeaderSection === 'menu' && (
                  <div className="p-4 space-y-4">
                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Menu Font Style</label>
                      <select
                        value={headerMenuFont}
                        onChange={(e) => {
                          setHeaderMenuFont(e.target.value as any);
                          pushToHistory({ ...currentSnapshot, headerMenuFont: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="sans">Inter (Modern Sans-Serif)</option>
                        <option value="serif">Playfair (Elegant Serif)</option>
                        <option value="mono">JetBrains Mono (Technical Mono)</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Menu Font Size</label>
                        <span className="text-xs font-bold text-neutral-700">{headerMenuFontSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="11"
                        max="24"
                        value={headerMenuFontSize}
                        onChange={(e) => {
                          setHeaderMenuFontSize(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, headerMenuFontSize: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Letter Spacing</label>
                      <select
                        value={headerMenuLetterSpacing}
                        onChange={(e) => {
                          setHeaderMenuLetterSpacing(e.target.value as any);
                          pushToHistory({ ...currentSnapshot, headerMenuLetterSpacing: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="tight">Tight</option>
                        <option value="normal">Normal</option>
                        <option value="wide">Wide</option>
                        <option value="wider">Wider</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Font Weight</label>
                      <select
                        value={headerMenuWeight}
                        onChange={(e) => {
                          setHeaderMenuWeight(e.target.value as any);
                          pushToHistory({ ...currentSnapshot, headerMenuWeight: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="font-normal">Normal (400)</option>
                        <option value="font-medium">Medium (500)</option>
                        <option value="font-semibold">Semibold (600)</option>
                        <option value="font-bold">Bold (700)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Hover Effect style</label>
                      <select
                        value={headerMenuHoverEffect}
                        onChange={(e) => {
                          setHeaderMenuHoverEffect(e.target.value as any);
                          pushToHistory({ ...currentSnapshot, headerMenuHoverEffect: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="none">No style (Simple Color Fade)</option>
                        <option value="underline">Underline Slide In</option>
                        <option value="background">Pill Background Fill</option>
                        <option value="line">Top Overline Indicator</option>
                        <option value="scale">Subtle Grow Scale</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Menu Alignment</label>
                      <select
                        value={headerMenuAlignment}
                        onChange={(e) => {
                          setHeaderMenuAlignment(e.target.value as any);
                          pushToHistory({ ...currentSnapshot, headerMenuAlignment: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="left">Left Aligned</option>
                        <option value="center">Centered</option>
                        <option value="right">Right Aligned</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Item Spacing Gap</label>
                        <span className="text-xs font-bold text-neutral-700">{headerMenuItemGap}px</span>
                      </div>
                      <input
                        type="range"
                        min="12"
                        max="60"
                        value={headerMenuItemGap}
                        onChange={(e) => {
                          setHeaderMenuItemGap(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, headerMenuItemGap: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div className="space-y-2 pt-3 border-t border-neutral-100">
                      <label className="block font-bold text-neutral-700 text-xs">Editable Link List</label>
                      {menuItems.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 bg-neutral-50 p-2 rounded-xl border border-neutral-200">
                          <input 
                            type="text" 
                            placeholder="Label" 
                            value={item.label}
                            onChange={(e) => {
                              const next = menuItems.map((m, i) => i === idx ? { ...m, label: e.target.value } : m);
                              setMenuItems(next);
                              pushToHistory({ ...currentSnapshot, menuItems: next });
                            }}
                            className="w-1/2 px-2 py-1 border border-neutral-200 rounded bg-white text-[11px]"
                          />
                          <input 
                            type="text" 
                            placeholder="Link" 
                            value={item.link}
                            onChange={(e) => {
                              const next = menuItems.map((m, i) => i === idx ? { ...m, link: e.target.value } : m);
                              setMenuItems(next);
                              pushToHistory({ ...currentSnapshot, menuItems: next });
                            }}
                            className="w-1/2 px-2 py-1 border border-neutral-200 rounded bg-white text-[11px]"
                          />
                          <button 
                            type="button"
                            onClick={() => {
                              const next = menuItems.filter((_, i) => i !== idx);
                              setMenuItems(next);
                              pushToHistory({ ...currentSnapshot, menuItems: next });
                            }}
                            className="text-neutral-400 hover:text-red-500 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      <button 
                        type="button"
                        onClick={() => {
                          const next = [...menuItems, { label: 'New Link', link: '#' }];
                          setMenuItems(next);
                          pushToHistory({ ...currentSnapshot, menuItems: next });
                        }}
                        className="w-full mt-2 py-1.5 border border-dashed border-neutral-300 text-neutral-600 hover:bg-neutral-100 rounded-xl font-bold flex items-center justify-center gap-1 text-xs"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Menu Link
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 6: Top Bar Options */}
              <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <button
                  type="button"
                  onClick={() => setExpandedHeaderSection(expandedHeaderSection === 'topbar' ? '' : 'topbar')}
                  className="w-full px-4 py-3 bg-neutral-50 flex items-center justify-between border-b border-neutral-100 hover:bg-neutral-100/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-neutral-700 text-sm">6. Top Bar Options</span>
                  </div>
                  {expandedHeaderSection === 'topbar' ? (
                    <ChevronDown className="w-4 h-4 text-neutral-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
                {expandedHeaderSection === 'topbar' && (
                  <div className="p-4 space-y-4">
                    <div className="flex items-center justify-between py-2 border-b border-neutral-100">
                      <div className="flex flex-col">
                        <span className="font-bold text-neutral-700 text-xs">Enable Top Announcement Bar</span>
                        <span className="text-[10px] text-neutral-500">Show a banner with contact details above the main header</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={showTopBar}
                        onChange={(e) => {
                          setShowTopBar(e.target.checked);
                          pushToHistory({ ...currentSnapshot, showTopBar: e.target.checked });
                        }}
                        className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                      />
                    </div>

                    {showTopBar && (
                      <div className="space-y-3 animate-fadeIn">
                        <div>
                          <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Top Bar Phone Number</label>
                          <input
                            type="text"
                            value={topBarPhone}
                            onChange={(e) => {
                              setTopBarPhone(e.target.value);
                              pushToHistory({ ...currentSnapshot, topBarPhone: e.target.value });
                            }}
                            className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                            placeholder="e.g. (555) 123-4567"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Top Bar Email</label>
                          <input
                            type="text"
                            value={topBarEmail}
                            onChange={(e) => {
                              setTopBarEmail(e.target.value);
                              pushToHistory({ ...currentSnapshot, topBarEmail: e.target.value });
                            }}
                            className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                            placeholder="e.g. contact@yourbiz.com"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Top Bar Hours</label>
                          <input
                            type="text"
                            value={topBarHours}
                            onChange={(e) => {
                              setTopBarHours(e.target.value);
                              pushToHistory({ ...currentSnapshot, topBarHours: e.target.value });
                            }}
                            className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                            placeholder="e.g. Mon-Sat: 8 AM - 6 PM"
                          />
                        </div>

                        <div>
                          <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Social Icons Active</label>
                          <div className="flex flex-wrap gap-2 pt-1">
                            {['facebook', 'instagram', 'twitter', 'linkedin', 'youtube'].map((platform) => {
                              const active = topBarSocials.includes(platform);
                              return (
                                <button
                                  key={platform}
                                  type="button"
                                  onClick={() => {
                                    const next = active 
                                      ? topBarSocials.filter(p => p !== platform) 
                                      : [...topBarSocials, platform];
                                    setTopBarSocials(next);
                                    pushToHistory({ ...currentSnapshot, topBarSocials: next });
                                  }}
                                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                                    active 
                                      ? 'bg-blue-600 text-white shadow-2xs' 
                                      : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                                  }`}
                                >
                                  {platform.charAt(0).toUpperCase() + platform.slice(1)}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* SECTION 7: Header Spacing & Box Layout */}
              <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <button
                  type="button"
                  onClick={() => setExpandedHeaderSection(expandedHeaderSection === 'layoutMode' ? '' : 'layoutMode')}
                  className="w-full px-4 py-3 bg-neutral-50 flex items-center justify-between border-b border-neutral-100 hover:bg-neutral-100/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Layout className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-neutral-700 text-sm">7. Header Width & Spacing</span>
                  </div>
                  {expandedHeaderSection === 'layoutMode' ? (
                    <ChevronDown className="w-4 h-4 text-neutral-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
                {expandedHeaderSection === 'layoutMode' && (
                  <div className="p-4 space-y-4">
                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Header Width Mode</label>
                      <select
                        value={headerWidthMode}
                        onChange={(e) => {
                          setHeaderWidthMode(e.target.value as any);
                          pushToHistory({ ...currentSnapshot, headerWidthMode: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="boxed">Boxed (Contained Max-Width)</option>
                        <option value="full">Full Width (Stretches edge-to-edge)</option>
                      </select>
                    </div>

                    {headerWidthMode === 'boxed' && (
                      <div>
                        <div className="flex justify-between mb-1">
                          <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Boxed Max Container Width</label>
                          <span className="text-xs font-bold text-neutral-700">{headerContainerWidth}px</span>
                        </div>
                        <input
                          type="range"
                          min="1000"
                          max="1600"
                          step="40"
                          value={headerContainerWidth}
                          onChange={(e) => {
                            setHeaderContainerWidth(Number(e.target.value));
                            pushToHistory({ ...currentSnapshot, headerContainerWidth: Number(e.target.value) });
                          }}
                          className="w-full accent-blue-600"
                        />
                      </div>
                    )}

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Vertical Header Padding</label>
                        <span className="text-xs font-bold text-neutral-700">{headerPadding}px</span>
                      </div>
                      <input
                        type="range"
                        min="6"
                        max="48"
                        value={headerPadding}
                        onChange={(e) => {
                          setHeaderPadding(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, headerPadding: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 8: Navigation Action Button */}
              <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <button
                  type="button"
                  onClick={() => setExpandedHeaderSection(expandedHeaderSection === 'buttons' ? '' : 'buttons')}
                  className="w-full px-4 py-3 bg-neutral-50 flex items-center justify-between border-b border-neutral-100 hover:bg-neutral-100/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-neutral-700 text-sm">8. Primary CTA Customization</span>
                  </div>
                  {expandedHeaderSection === 'buttons' ? (
                    <ChevronDown className="w-4 h-4 text-neutral-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
                {expandedHeaderSection === 'buttons' && (
                  <div className="p-4 space-y-4">
                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Action Button Label</label>
                      <input
                        type="text"
                        value={navCtaText}
                        onChange={(e) => {
                          setNavCtaText(e.target.value);
                          pushToHistory({ ...currentSnapshot, navCtaText: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Action Button URL Destination</label>
                      <input
                        type="text"
                        value={navCtaLink}
                        onChange={(e) => {
                          setNavCtaLink(e.target.value);
                          pushToHistory({ ...currentSnapshot, navCtaLink: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Button Radius Shape</label>
                      <select
                        value={headerBtnPrimaryRadius}
                        onChange={(e) => {
                          setHeaderBtnPrimaryRadius(e.target.value);
                          pushToHistory({ ...currentSnapshot, headerBtnPrimaryRadius: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="">Default (Global Theme Radius)</option>
                        <option value="rounded-none">Square / Sharp (none)</option>
                        <option value="rounded-md">Subtle Rounded (md)</option>
                        <option value="rounded-xl">Standard Rounded (xl)</option>
                        <option value="rounded-full">Pill Shape (full)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Button Size / Padding</label>
                      <select
                        value={headerBtnPrimaryPadding}
                        onChange={(e) => {
                          setHeaderBtnPrimaryPadding(e.target.value);
                          pushToHistory({ ...currentSnapshot, headerBtnPrimaryPadding: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="">Default (Balanced)</option>
                        <option value="px-3 py-1 text-xs">Compact / Small</option>
                        <option value="px-5 py-2.5 text-sm font-bold">Standard Size</option>
                        <option value="px-7 py-3.5 text-base font-extrabold">Large Display Size</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Button Shadow Elevation</label>
                      <select
                        value={headerBtnPrimaryShadow}
                        onChange={(e) => {
                          setHeaderBtnPrimaryShadow(e.target.value);
                          pushToHistory({ ...currentSnapshot, headerBtnPrimaryShadow: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="">Default Shadow</option>
                        <option value="shadow-none">No Shadow</option>
                        <option value="shadow-sm">Subtle shadow-sm</option>
                        <option value="shadow-md">Elevated shadow-md</option>
                        <option value="shadow-lg">Deep floating shadow-lg</option>
                      </select>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Hover Feedback Animation</label>
                      <select
                        value={headerBtnPrimaryHoverAnim}
                        onChange={(e) => {
                          setHeaderBtnPrimaryHoverAnim(e.target.value as any);
                          pushToHistory({ ...currentSnapshot, headerBtnPrimaryHoverAnim: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="grow">Interactive Grow Scale (+4%)</option>
                        <option value="shrink">Interactive Shrink (-4%)</option>
                        <option value="none">No Animation</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION 9: Mobile Header Visual Controls */}
              <div className="border border-neutral-200 rounded-xl overflow-hidden bg-white shadow-3xs">
                <button
                  type="button"
                  onClick={() => setExpandedHeaderSection(expandedHeaderSection === 'mobile' ? '' : 'mobile')}
                  className="w-full px-4 py-3 bg-neutral-50 flex items-center justify-between border-b border-neutral-100 hover:bg-neutral-100/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-2">
                    <Smartphone className="w-4 h-4 text-blue-600" />
                    <span className="font-bold text-neutral-700 text-sm">9. Mobile Header Controls</span>
                  </div>
                  {expandedHeaderSection === 'mobile' ? (
                    <ChevronDown className="w-4 h-4 text-neutral-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-neutral-400" />
                  )}
                </button>
                {expandedHeaderSection === 'mobile' && (
                  <div className="p-4 space-y-4">
                    <p className="text-[11px] text-neutral-500 italic">
                      Configure how the header adapts and translates on smaller touch-friendly screens.
                    </p>

                    <div>
                      <div className="flex justify-between mb-1">
                        <label className="font-bold text-neutral-500 text-xs uppercase tracking-wide">Mobile Logo Max Height</label>
                        <span className="text-xs font-bold text-neutral-700">{mobileLogoSize}px</span>
                      </div>
                      <input
                        type="range"
                        min="20"
                        max="80"
                        value={mobileLogoSize}
                        onChange={(e) => {
                          setMobileLogoSize(Number(e.target.value));
                          pushToHistory({ ...currentSnapshot, mobileLogoSize: Number(e.target.value) });
                        }}
                        className="w-full accent-blue-600"
                      />
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Mobile Hamburger Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={mobileHamburgerColor}
                          onChange={(e) => {
                            setMobileHamburgerColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, mobileHamburgerColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={mobileHamburgerColor}
                          onChange={(e) => {
                            setMobileHamburgerColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, mobileHamburgerColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Mobile Drawer Background</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={mobileDrawerBg}
                          onChange={(e) => {
                            setMobileDrawerBg(e.target.value);
                            pushToHistory({ ...currentSnapshot, mobileDrawerBg: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={mobileDrawerBg}
                          onChange={(e) => {
                            setMobileDrawerBg(e.target.value);
                            pushToHistory({ ...currentSnapshot, mobileDrawerBg: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1">Mobile Drawer Text Color</label>
                      <div className="flex gap-2">
                        <input
                          type="color"
                          value={mobileDrawerTextColor}
                          onChange={(e) => {
                            setMobileDrawerTextColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, mobileDrawerTextColor: e.target.value });
                          }}
                          className="w-8 h-8 rounded-lg border border-neutral-300 cursor-pointer p-0"
                        />
                        <input
                          type="text"
                          value={mobileDrawerTextColor}
                          onChange={(e) => {
                            setMobileDrawerTextColor(e.target.value);
                            pushToHistory({ ...currentSnapshot, mobileDrawerTextColor: e.target.value });
                          }}
                          className="flex-1 px-3 py-1 border border-neutral-200 rounded-lg text-xs"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-neutral-500 text-xs uppercase tracking-wide mb-1.5">Drawer Slide In Direction</label>
                      <select
                        value={mobileDrawerAnim}
                        onChange={(e) => {
                          setMobileDrawerAnim(e.target.value as any);
                          pushToHistory({ ...currentSnapshot, mobileDrawerAnim: e.target.value });
                        }}
                        className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-3xs"
                      >
                        <option value="slide-left">Slide from Left Side</option>
                        <option value="slide-right">Slide from Right Side</option>
                        <option value="fade">Instant Fade Overlay</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Tab 4: Hero Section */}
          {activeTab === 'hero' && (
            <div className="space-y-4">
              <SectionStyleControl 
                sectionId="Hero" 
                sectionStyles={sectionStyles}
                onUpdateStyle={handleUpdateSectionStyle}
                isOpen={expandedSection === 'Hero'}
                onToggle={() => handleToggleSection('Hero')}
                activeSubTab={activeStyleSubTab}
                setActiveSubTab={handleSetActiveStyleSubTab}
              />
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Headline Title</label>
                <textarea 
                  rows={2} 
                  value={heroTitle} 
                  onChange={(e) => { setHeroTitle(e.target.value); pushToHistory({ ...currentSnapshot, heroTitle: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Subheadline text</label>
                <textarea 
                  rows={3} 
                  value={heroSubtitle} 
                  onChange={(e) => { setHeroSubtitle(e.target.value); pushToHistory({ ...currentSnapshot, heroSubtitle: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Hero Background Image</label>
                <ImageUploader 
                  imageUrl={heroImage}
                  onUploadSuccess={(url) => { 
                    setHeroImage(url); 
                    pushToHistory({ ...currentSnapshot, heroImage: url }); 
                  }}
                  onDelete={() => {
                    setHeroImage('');
                    pushToHistory({ ...currentSnapshot, heroImage: '' });
                  }}
                  folder="hero"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Cinematic Video URL (Optional)</label>
                <input 
                  type="text" 
                  value={heroVideoUrl} 
                  onChange={(e) => { setHeroVideoUrl(e.target.value); pushToHistory({ ...currentSnapshot, heroVideoUrl: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-bold text-neutral-500 uppercase tracking-wide">Overlay Dim Opacity</label>
                  <span className="font-bold text-neutral-700">{heroOverlay}%</span>
                </div>
                <input 
                  type="range" 
                  min="10" 
                  max="90" 
                  value={heroOverlay} 
                  onChange={(e) => { setHeroOverlay(Number(e.target.value)); pushToHistory({ ...currentSnapshot, heroOverlay: Number(e.target.value) }); }}
                  className="w-full h-1.5 bg-neutral-200 rounded-lg cursor-pointer accent-blue-600"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Hero Phone CTA</label>
                <input 
                  type="text" 
                  value={heroPhone} 
                  onChange={(e) => { setHeroPhone(e.target.value); pushToHistory({ ...currentSnapshot, heroPhone: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Hero Badge Text</label>
                <input 
                  type="text" 
                  value={heroBadge} 
                  onChange={(e) => { setHeroBadge(e.target.value); pushToHistory({ ...currentSnapshot, heroBadge: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs text-xs"
                  placeholder="e.g. Eco-Friendly Disposal Experts"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Hero Star Rating</label>
                <input 
                  type="number" 
                  step="0.1"
                  min="1"
                  max="5"
                  value={heroRating} 
                  onChange={(e) => { setHeroRating(Number(e.target.value)); pushToHistory({ ...currentSnapshot, heroRating: Number(e.target.value) }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs text-xs"
                />
              </div>
              <div className="space-y-2 border-t border-neutral-100 pt-3">
                <label className="block font-bold text-neutral-700 uppercase tracking-wide text-xs">Hero Statistics</label>
                {heroStats.map((stat, idx) => (
                  <div key={idx} className="grid grid-cols-2 gap-2 bg-neutral-50 p-2.5 rounded-xl border border-neutral-150">
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase">Value</label>
                      <input 
                        type="text" 
                        value={stat.value} 
                        onChange={(e) => {
                          const updated = heroStats.map((s, i) => i === idx ? { ...s, value: e.target.value } : s);
                          setHeroStats(updated);
                          pushToHistory({ ...currentSnapshot, heroStats: updated });
                        }}
                        className="w-full px-2 py-1 border border-neutral-200 rounded bg-white text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-neutral-400 uppercase">Label</label>
                      <input 
                        type="text" 
                        value={stat.label} 
                        onChange={(e) => {
                          const updated = heroStats.map((s, i) => i === idx ? { ...s, label: e.target.value } : s);
                          setHeroStats(updated);
                          pushToHistory({ ...currentSnapshot, heroStats: updated });
                        }}
                        className="w-full px-2 py-1 border border-neutral-200 rounded bg-white text-xs"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 5: About Story */}
          {activeTab === 'about' && (
            <div className="space-y-4">
              <SectionStyleControl 
                sectionId="About" 
                sectionStyles={sectionStyles}
                onUpdateStyle={handleUpdateSectionStyle}
                isOpen={expandedSection === 'About'}
                onToggle={() => handleToggleSection('About')}
                activeSubTab={activeStyleSubTab}
                setActiveSubTab={handleSetActiveStyleSubTab}
              />
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Section Title</label>
                <input 
                  type="text" 
                  value={aboutTitle} 
                  onChange={(e) => { setAboutTitle(e.target.value); pushToHistory({ ...currentSnapshot, aboutTitle: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Narrative Story Text</label>
                <textarea 
                  rows={4} 
                  value={aboutDescription} 
                  onChange={(e) => { setAboutDescription(e.target.value); pushToHistory({ ...currentSnapshot, aboutDescription: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Featured About Image</label>
                <ImageUploader 
                  imageUrl={aboutImage}
                  onUploadSuccess={(url) => { 
                    setAboutImage(url); 
                    pushToHistory({ ...currentSnapshot, aboutImage: url }); 
                  }}
                  onDelete={() => {
                    setAboutImage('');
                    pushToHistory({ ...currentSnapshot, aboutImage: '' });
                  }}
                  folder="about"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Mission Statement</label>
                <input 
                  type="text" 
                  value={aboutMission} 
                  onChange={(e) => { setAboutMission(e.target.value); pushToHistory({ ...currentSnapshot, aboutMission: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Vision Statement</label>
                <input 
                  type="text" 
                  value={aboutVision} 
                  onChange={(e) => { setAboutVision(e.target.value); pushToHistory({ ...currentSnapshot, aboutVision: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Experience Badge</label>
                <input 
                  type="text" 
                  value={aboutExperience} 
                  onChange={(e) => { setAboutExperience(e.target.value); pushToHistory({ ...currentSnapshot, aboutExperience: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
            </div>
          )}

          {/* Tab 6: Services Layout */}
          {activeTab === 'services' && (
            <div className="space-y-4">
              <SectionStyleControl 
                sectionId="Services" 
                sectionStyles={sectionStyles}
                onUpdateStyle={handleUpdateSectionStyle}
                isOpen={expandedSection === 'Services'}
                onToggle={() => handleToggleSection('Services')}
                activeSubTab={activeStyleSubTab}
                setActiveSubTab={handleSetActiveStyleSubTab}
              />
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Layout Presentation</label>
                <select 
                  value={servicesLayout} 
                  onChange={(e) => { setServicesLayout(e.target.value as any); pushToHistory({ ...currentSnapshot, servicesLayout: e.target.value }); }}
                  className="w-full px-2.5 py-2 border border-neutral-200 rounded-xl bg-white focus:outline-none"
                >
                  <option value="grid">Responsive Grid Cards</option>
                  <option value="carousel">Slick Slider Carousel</option>
                </select>
              </div>
              <div className="flex items-center justify-between py-2 border-y border-neutral-150">
                <span className="font-bold text-neutral-700">Show Service Pricing</span>
                <input 
                  type="checkbox" 
                  id="show-service-pricing-toggle"
                  checked={servicesShowPrice} 
                  onChange={(e) => { setServicesShowPrice(e.target.checked); pushToHistory({ ...currentSnapshot, servicesShowPrice: e.target.checked }); }}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Book Button Text</label>
                <input 
                  type="text" 
                  value={servicesButtonText} 
                  onChange={(e) => { setServicesButtonText(e.target.value); pushToHistory({ ...currentSnapshot, servicesButtonText: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>

            </div>
          )}

          {/* Tab 7: Why Choose Us */}
          {activeTab === 'why_choose_us' && (
            <div className="space-y-4">
              <SectionStyleControl 
                sectionId="WhyChooseUs" 
                sectionStyles={sectionStyles}
                onUpdateStyle={handleUpdateSectionStyle}
                isOpen={expandedSection === 'WhyChooseUs'}
                onToggle={() => handleToggleSection('WhyChooseUs')}
                activeSubTab={activeStyleSubTab}
                setActiveSubTab={handleSetActiveStyleSubTab}
              />
              <label className="block font-bold text-neutral-700">Value Proposal Feature Cards</label>
              {featuresList.map((feat, idx) => (
                <div key={idx} className="bg-white p-3 border border-neutral-200 rounded-xl space-y-2 relative shadow-2xs">
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-neutral-50 px-1.5 py-1 rounded-lg border border-neutral-100">
                    <button 
                      onClick={() => handleMoveFeature(idx, 'up')}
                      disabled={idx === 0}
                      className="text-neutral-400 hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleMoveFeature(idx, 'down')}
                      disabled={idx === featuresList.length - 1}
                      className="text-neutral-400 hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-px h-3 bg-neutral-200 mx-0.5" />
                    <button 
                      onClick={() => handleRemoveFeature(idx)}
                      className="text-neutral-400 hover:text-red-500 cursor-pointer"
                      title="Delete Card"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block font-semibold text-neutral-400 mb-1">Pick Icon</label>
                      <select 
                        value={feat.icon}
                        onChange={(e) => handleUpdateFeature(idx, 'icon', e.target.value)}
                        className="w-full p-1 border border-neutral-200 rounded text-xs bg-slate-50"
                      >
                        {Object.keys(AVAILABLE_ICONS).map(iconName => (
                          <option key={iconName} value={iconName}>{iconName}</option>
                        ))}
                      </select>
                    </div>
                    <div className="flex items-center justify-center pt-2">
                      {React.createElement(AVAILABLE_ICONS[feat.icon] || Info, { className: "w-5 h-5 text-blue-600" })}
                    </div>
                  </div>
                  <div>
                    <label className="block font-semibold text-neutral-450 mb-0.5">Card Title</label>
                    <input 
                      type="text" 
                      value={feat.title}
                      onChange={(e) => handleUpdateFeature(idx, 'title', e.target.value)}
                      className="w-full p-1 border border-neutral-200 rounded text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-neutral-450 mb-0.5">Card Description</label>
                    <textarea 
                      rows={2}
                      value={feat.desc}
                      onChange={(e) => handleUpdateFeature(idx, 'desc', e.target.value)}
                      className="w-full p-1 border border-neutral-200 rounded text-[10px]"
                    />
                  </div>
                  <div className="flex items-center gap-1.5 pt-1 text-left">
                    <input 
                      type="checkbox"
                      id={`feature-enabled-${idx}`}
                      checked={feat.enabled !== false}
                      onChange={(e) => handleUpdateFeature(idx, 'enabled', e.target.checked)}
                      className="accent-blue-600 rounded cursor-pointer w-3.5 h-3.5"
                    />
                    <label htmlFor={`feature-enabled-${idx}`} className="text-[10px] font-semibold text-neutral-600 cursor-pointer">Show Card on Page</label>
                  </div>
                </div>
              ))}
              <button 
                onClick={handleAddFeature}
                className="w-full py-2 border border-dashed border-neutral-300 rounded-xl text-neutral-600 hover:bg-neutral-100 font-bold flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add feature card
              </button>
            </div>
          )}

          {/* Tab 8: Gallery */}
          {activeTab === 'gallery' && (
            <div className="space-y-4">
              <SectionStyleControl 
                sectionId="Gallery" 
                sectionStyles={sectionStyles}
                onUpdateStyle={handleUpdateSectionStyle}
                isOpen={expandedSection === 'Gallery'}
                onToggle={() => handleToggleSection('Gallery')}
                activeSubTab={activeStyleSubTab}
                setActiveSubTab={handleSetActiveStyleSubTab}
              />
              <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 text-neutral-500 text-left">
                <span className="font-bold text-neutral-700 block">Gallery Portfolio Manager ({localGalleryImages.length})</span>
                <p className="text-[10px] leading-relaxed mt-1">
                  Upload project images directly, set their title and display order. Updates appear live on your website instantly.
                </p>
              </div>

              {/* Bulk Uploader */}
              <div className="border-2 border-dashed border-neutral-300 rounded-xl p-4 text-center hover:border-neutral-400 bg-neutral-50/50 hover:bg-neutral-100/50 transition-colors cursor-pointer relative">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={async (e) => {
                    const files = e.target.files;
                    if (!files || files.length === 0) return;
                    const loadingToast = toast.loading(`Uploading ${files.length} images...`);
                    try {
                      for (let i = 0; i < files.length; i++) {
                        const file = files[i];
                        const storedName = `gallery/${Date.now()}_${Math.random().toString(36).substring(7)}.${file.name.split('.').pop()}`;
                        const bucket = 'service-images';
                        
                        let uploadError = null;
                        try {
                          const { error } = await supabase.storage.from(bucket).upload(storedName, file, { cacheControl: '3600', upsert: true });
                          uploadError = error;
                        } catch (err: any) {
                          uploadError = err;
                        }

                        if (uploadError) {
                          // Fallback
                          await supabase.storage.from('documents').upload(storedName, file, { cacheControl: '3600', upsert: true });
                        }
                        const finalBucket = uploadError ? 'documents' : bucket;
                        const { data: urlData } = supabase.storage.from(finalBucket).getPublicUrl(storedName);
                        handleAddGalleryImage(urlData.publicUrl, file.name.replace(/\.[^/.]+$/, ""));
                      }
                      toast.success('All images uploaded successfully!');
                    } catch (err) {
                      toast.error('Some uploads failed.');
                    } finally {
                      toast.dismiss(loadingToast);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                />
                <div className="space-y-1">
                  <Plus className="w-6 h-6 mx-auto text-neutral-400" />
                  <p className="text-xs font-semibold text-neutral-700">Bulk Upload Portfolio Images</p>
                  <p className="text-[10px] text-neutral-400 font-medium">Drag & Drop multiple images or click to browse</p>
                </div>
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {localGalleryImages.map((g: any, idx: number) => (
                  <div key={g.id || idx} className="bg-white p-3 border border-neutral-200 rounded-xl flex gap-3 relative shadow-2xs">
                    <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-neutral-50 px-1.5 py-1 rounded-lg border border-neutral-100">
                      <button 
                        onClick={() => handleMoveGalleryItem(idx, 'up')}
                        disabled={idx === 0}
                        className="text-neutral-400 hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button 
                        onClick={() => handleMoveGalleryItem(idx, 'down')}
                        disabled={idx === localGalleryImages.length - 1}
                        className="text-neutral-400 hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <div className="w-px h-3 bg-neutral-200 mx-0.5" />
                      <button 
                        onClick={() => handleRemoveGalleryItem(g.id)}
                        className="text-neutral-400 hover:text-red-500 cursor-pointer"
                        title="Delete Image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="w-20 h-20 rounded-lg overflow-hidden border border-neutral-200 bg-neutral-50 flex-shrink-0">
                      <img src={g.imageUrl} alt="" className="w-full h-full object-cover" />
                    </div>

                    <div className="flex-1 space-y-2 pr-16 text-left">
                      <div>
                        <label className="block text-[10px] font-bold text-neutral-400 uppercase">Image Title</label>
                        <input 
                          type="text"
                          value={g.title || ''}
                          onChange={(e) => handleUpdateGalleryItem(g.id, 'title', e.target.value)}
                          className="w-full p-1 border border-neutral-200 rounded text-xs mt-0.5 font-medium"
                          placeholder="Project Title"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-neutral-400 uppercase">Category</label>
                          <input 
                            type="text"
                            value={g.category || ''}
                            onChange={(e) => handleUpdateGalleryItem(g.id, 'category', e.target.value)}
                            className="w-full p-1 border border-neutral-200 rounded text-[10px] mt-0.5"
                            placeholder="e.g. Plumbing"
                          />
                        </div>
                        <div className="flex items-center pt-3 gap-1.5">
                          <input 
                            type="checkbox"
                            id={`feat-${g.id}`}
                            checked={g.featured !== false}
                            onChange={(e) => handleUpdateGalleryItem(g.id, 'featured', e.target.checked)}
                            className="accent-blue-600 rounded cursor-pointer w-3.5 h-3.5"
                          />
                          <label htmlFor={`feat-${g.id}`} className="text-[10px] font-semibold text-neutral-600 cursor-pointer">Featured</label>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 9: Reviews */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <SectionStyleControl 
                sectionId="Reviews" 
                sectionStyles={sectionStyles}
                onUpdateStyle={handleUpdateSectionStyle}
                isOpen={expandedSection === 'Reviews'}
                onToggle={() => handleToggleSection('Reviews')}
                activeSubTab={activeStyleSubTab}
                setActiveSubTab={handleSetActiveStyleSubTab}
              />
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Testimonial Mode</label>
                <select 
                  value={testimonialMode} 
                  onChange={(e) => { setTestimonialMode(e.target.value as any); pushToHistory({ ...currentSnapshot, testimonialMode: e.target.value }); }}
                  className="w-full px-2.5 py-2 border border-neutral-200 rounded-xl bg-white focus:outline-none"
                >
                  <option value="autosync">Auto-Sync CRM Active Reviews</option>
                  <option value="manual">Manual Configuration</option>
                </select>
              </div>

              {testimonialMode === 'autosync' ? (
                <div className="p-3 bg-blue-50 text-blue-800 rounded-xl border border-blue-150 text-left">
                  <h4 className="font-bold flex items-center gap-1"><CheckCircle className="w-3.5 h-3.5" /> Auto-Sync Active</h4>
                  <p className="text-[10px] mt-1 leading-normal">
                    Reviews left by CRM clients will automatically sync to your public page based on their rating and status.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-neutral-700 text-sm">Customer Reviews ({localTestimonials.length})</span>
                    <button
                      onClick={handleAddTestimonial}
                      className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-200 rounded-lg text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Review
                    </button>
                  </div>

                  <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                    {localTestimonials.map((t: any, idx: number) => (
                      <div key={t.id || idx} className="bg-white p-3 border border-neutral-200 rounded-xl space-y-3 relative shadow-2xs text-left">
                        <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-neutral-50 px-1.5 py-1 rounded-lg border border-neutral-100">
                          <button 
                            onClick={() => handleMoveTestimonial(idx, 'up')}
                            disabled={idx === 0}
                            className="text-neutral-400 hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                            title="Move Up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button 
                            onClick={() => handleMoveTestimonial(idx, 'down')}
                            disabled={idx === localTestimonials.length - 1}
                            className="text-neutral-400 hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                            title="Move Down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <div className="w-px h-3 bg-neutral-200 mx-0.5" />
                          <button 
                            onClick={() => handleRemoveTestimonial(t.id)}
                            className="text-neutral-400 hover:text-red-500 cursor-pointer"
                            title="Delete Review"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="flex-1 min-w-0">
                            <label className="block text-[9px] font-bold text-neutral-400 uppercase mb-1">Profile Image</label>
                            <ImageUploader 
                              imageUrl={t.imageUrl}
                              onUploadSuccess={(url) => handleUpdateTestimonial(t.id, 'imageUrl', url)}
                              onDelete={() => handleUpdateTestimonial(t.id, 'imageUrl', '')}
                              folder="reviews"
                              label="Upload Photo"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold text-neutral-400 uppercase">Customer Name</label>
                            <input 
                              type="text"
                              value={t.name || ''}
                              onChange={(e) => handleUpdateTestimonial(t.id, 'name', e.target.value)}
                              className="w-full p-1 border border-neutral-200 rounded text-xs mt-0.5 font-medium"
                              placeholder="e.g. John Doe"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-neutral-400 uppercase">Role / Title</label>
                            <input 
                              type="text"
                              value={t.role || ''}
                              onChange={(e) => handleUpdateTestimonial(t.id, 'role', e.target.value)}
                              className="w-full p-1 border border-neutral-200 rounded text-xs mt-0.5"
                              placeholder="e.g. Homeowner"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-bold text-neutral-400 uppercase">Business Name</label>
                            <input 
                              type="text"
                              value={t.businessName || ''}
                              onChange={(e) => handleUpdateTestimonial(t.id, 'businessName', e.target.value)}
                              className="w-full p-1 border border-neutral-200 rounded text-xs mt-0.5"
                              placeholder="e.g. Springfield Plumbing"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-neutral-400 uppercase">Review Text</label>
                          <textarea 
                            rows={3}
                            value={t.text || ''}
                            onChange={(e) => handleUpdateTestimonial(t.id, 'text', e.target.value)}
                            className="w-full p-1.5 border border-neutral-200 rounded text-xs mt-0.5 leading-normal"
                            placeholder="Write the customer's review text here..."
                          />
                        </div>

                        <div className="grid grid-cols-4 gap-2 items-center">
                          <div className="col-span-2">
                            <label className="block text-[10px] font-bold text-neutral-400 uppercase">Rating (Stars)</label>
                            <select
                              value={t.rating || 5}
                              onChange={(e) => handleUpdateTestimonial(t.id, 'rating', parseInt(e.target.value))}
                              className="w-full p-1 border border-neutral-200 rounded text-xs mt-0.5 bg-slate-50"
                            >
                              <option value={5}>5 Stars</option>
                              <option value={4}>4 Stars</option>
                              <option value={3}>3 Stars</option>
                              <option value={2}>2 Stars</option>
                              <option value={1}>1 Star</option>
                            </select>
                          </div>
                          <div className="flex items-center pt-3 gap-1 cursor-pointer">
                            <input 
                              type="checkbox"
                              id={`verify-${t.id}`}
                              checked={t.verified !== false}
                              onChange={(e) => handleUpdateTestimonial(t.id, 'verified', e.target.checked)}
                              className="accent-blue-600 rounded cursor-pointer w-3.5 h-3.5"
                            />
                            <label htmlFor={`verify-${t.id}`} className="text-[10px] font-semibold text-neutral-600 cursor-pointer">Verified</label>
                          </div>
                          <div className="flex items-center pt-3 gap-1 cursor-pointer">
                            <input 
                              type="checkbox"
                              id={`enabled-${t.id}`}
                              checked={t.enabled !== false}
                              onChange={(e) => handleUpdateTestimonial(t.id, 'enabled', e.target.checked)}
                              className="accent-blue-600 rounded cursor-pointer w-3.5 h-3.5"
                            />
                            <label htmlFor={`enabled-${t.id}`} className="text-[10px] font-semibold text-neutral-600 cursor-pointer">Show on Page</label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Tab 10: FAQ */}
          {activeTab === 'faq' && (
            <div className="space-y-4">
              <SectionStyleControl 
                sectionId="FAQ" 
                sectionStyles={sectionStyles}
                onUpdateStyle={handleUpdateSectionStyle}
                isOpen={expandedSection === 'FAQ'}
                onToggle={() => handleToggleSection('FAQ')}
                activeSubTab={activeStyleSubTab}
                setActiveSubTab={handleSetActiveStyleSubTab}
              />
              <label className="block font-bold text-neutral-700">FAQ Accordions</label>
              {faqList.map((faq, idx) => (
                <div key={idx} className="bg-white p-3 border border-neutral-200 rounded-xl space-y-2 relative shadow-2xs">
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-neutral-50 px-1.5 py-1 rounded-lg border border-neutral-100">
                    <button 
                      onClick={() => handleMoveFaq(idx, 'up')}
                      disabled={idx === 0}
                      className="text-neutral-400 hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button 
                      onClick={() => handleMoveFaq(idx, 'down')}
                      disabled={idx === faqList.length - 1}
                      className="text-neutral-400 hover:text-blue-500 disabled:opacity-20 cursor-pointer"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <div className="w-px h-3 bg-neutral-200 mx-0.5" />
                    <button 
                      onClick={() => handleRemoveFaq(idx)}
                      className="text-neutral-400 hover:text-red-500 cursor-pointer"
                      title="Delete FAQ"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <div>
                    <label className="block font-semibold text-neutral-450 mb-0.5">Question</label>
                    <input 
                      type="text" 
                      value={faq.q}
                      onChange={(e) => handleUpdateFaq(idx, 'q', e.target.value)}
                      className="w-full p-1 border border-neutral-200 rounded text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-neutral-450 mb-0.5">Answer</label>
                    <textarea 
                      rows={2}
                      value={faq.a}
                      onChange={(e) => handleUpdateFaq(idx, 'a', e.target.value)}
                      className="w-full p-1 border border-neutral-200 rounded text-[10px]"
                    />
                  </div>
                </div>
              ))}
              <button 
                onClick={handleAddFaq}
                className="w-full py-2 border border-dashed border-neutral-300 rounded-xl text-neutral-600 hover:bg-neutral-100 font-bold flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </button>
            </div>
          )}

          {/* Tab 11: Contact */}
          {activeTab === 'contact' && (
            <div className="space-y-4">
              <SectionStyleControl 
                sectionId="Contact" 
                sectionStyles={sectionStyles}
                onUpdateStyle={handleUpdateSectionStyle}
                isOpen={expandedSection === 'Contact'}
                onToggle={() => handleToggleSection('Contact')}
                activeSubTab={activeStyleSubTab}
                setActiveSubTab={handleSetActiveStyleSubTab}
              />
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Business Phone</label>
                <input 
                  type="text" 
                  value={contactPhone} 
                  onChange={(e) => { setContactPhone(e.target.value); pushToHistory({ ...currentSnapshot, contactPhone: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Contact Email</label>
                <input 
                  type="email" 
                  value={contactEmail} 
                  onChange={(e) => { setContactEmail(e.target.value); pushToHistory({ ...currentSnapshot, contactEmail: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">HQ Address</label>
                <input 
                  type="text" 
                  value={contactAddress} 
                  onChange={(e) => { setContactAddress(e.target.value); pushToHistory({ ...currentSnapshot, contactAddress: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Google Map iframe URL</label>
                <textarea 
                  rows={2} 
                  value={googleMap} 
                  onChange={(e) => { setGoogleMap(e.target.value); pushToHistory({ ...currentSnapshot, googleMap: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-[10px] shadow-2xs"
                />
              </div>
            </div>
          )}

          {/* Tab 12: Footer */}
          {activeTab === 'footer' && (
            <div className="space-y-4">
              <SectionStyleControl 
                sectionId="Footer" 
                sectionStyles={sectionStyles}
                onUpdateStyle={handleUpdateSectionStyle}
                isOpen={expandedSection === 'Footer'}
                onToggle={() => handleToggleSection('Footer')}
                activeSubTab={activeStyleSubTab}
                setActiveSubTab={handleSetActiveStyleSubTab}
              />
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Copyright Text</label>
                <input 
                  type="text" 
                  value={footerCopyright} 
                  onChange={(e) => { setFooterCopyright(e.target.value); pushToHistory({ ...currentSnapshot, footerCopyright: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
            </div>
          )}

          {/* Tab 13: SEO */}
          {activeTab === 'seo' && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">SEO Title Tag</label>
                <input 
                  type="text" 
                  value={seoMetaTitle} 
                  onChange={(e) => { setSeoMetaTitle(e.target.value); pushToHistory({ ...currentSnapshot, seoMetaTitle: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs font-semibold shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Meta Description</label>
                <textarea 
                  rows={3} 
                  value={seoMetaDescription} 
                  onChange={(e) => { setSeoMetaDescription(e.target.value); pushToHistory({ ...currentSnapshot, seoMetaDescription: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">SEO Keywords</label>
                <input 
                  type="text" 
                  value={seoKeywords} 
                  onChange={(e) => { setSeoKeywords(e.target.value); pushToHistory({ ...currentSnapshot, seoKeywords: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Analytics Pixel Tracking Code ID</label>
                <input 
                  type="text" 
                  placeholder="G-XXXXXXX"
                  value={seoAnalytics} 
                  onChange={(e) => { setSeoAnalytics(e.target.value); pushToHistory({ ...currentSnapshot, seoAnalytics: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white text-xs font-mono shadow-2xs"
                />
              </div>
            </div>
          )}

          {/* Tab 14: Forms */}
          {activeTab === 'forms' && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Form Title</label>
                <input 
                  type="text" 
                  value={formTitle} 
                  onChange={(e) => { setFormTitle(e.target.value); pushToHistory({ ...currentSnapshot, formTitle: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Form Success Toast message</label>
                <input 
                  type="text" 
                  value={formSuccessMessage} 
                  onChange={(e) => { setFormSuccessMessage(e.target.value); pushToHistory({ ...currentSnapshot, formSuccessMessage: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div className="flex items-center justify-between py-2 border-b border-neutral-150">
                <span className="font-bold text-neutral-700">Collect Phone Numbers</span>
                <input 
                  type="checkbox" 
                  checked={formEnablePhone} 
                  onChange={(e) => { setFormEnablePhone(e.target.checked); pushToHistory({ ...currentSnapshot, formEnablePhone: e.target.checked }); }}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>
              <div className="flex items-center justify-between py-2 border-b border-neutral-150">
                <span className="font-bold text-neutral-700">Collect Custom Message</span>
                <input 
                  type="checkbox" 
                  checked={formEnableMessage} 
                  onChange={(e) => { setFormEnableMessage(e.target.checked); pushToHistory({ ...currentSnapshot, formEnableMessage: e.target.checked }); }}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Submit CTA Label</label>
                <input 
                  type="text" 
                  value={formSubmitButtonText} 
                  onChange={(e) => { setFormSubmitButtonText(e.target.value); pushToHistory({ ...currentSnapshot, formSubmitButtonText: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
            </div>
          )}

          {/* Tab 15: Social Links */}
          {activeTab === 'socials' && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Facebook</label>
                <input 
                  type="text" 
                  value={socialLinks.facebook} 
                  onChange={(e) => setSocialLinks({ ...socialLinks, facebook: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Twitter / X</label>
                <input 
                  type="text" 
                  value={socialLinks.twitter} 
                  onChange={(e) => setSocialLinks({ ...socialLinks, twitter: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Instagram</label>
                <input 
                  type="text" 
                  value={socialLinks.instagram} 
                  onChange={(e) => setSocialLinks({ ...socialLinks, instagram: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">LinkedIn</label>
                <input 
                  type="text" 
                  value={socialLinks.linkedin} 
                  onChange={(e) => setSocialLinks({ ...socialLinks, linkedin: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">YouTube</label>
                <input 
                  type="text" 
                  value={socialLinks.youtube} 
                  onChange={(e) => setSocialLinks({ ...socialLinks, youtube: e.target.value })}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
            </div>
          )}

          {/* Tab 16: Business Hours */}
          {activeTab === 'hours' && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Weekdays (Mon-Fri)</label>
                <input 
                  type="text" 
                  value={businessHoursWeekdays} 
                  onChange={(e) => { setBusinessHoursWeekdays(e.target.value); pushToHistory({ ...currentSnapshot, businessHoursWeekdays: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Weekends (Sat-Sun)</label>
                <input 
                  type="text" 
                  value={businessHoursWeekends} 
                  onChange={(e) => { setBusinessHoursWeekends(e.target.value); pushToHistory({ ...currentSnapshot, businessHoursWeekends: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                />
              </div>
            </div>
          )}

          {/* Tab 17: Service Areas */}
          {activeTab === 'areas' && (
            <div className="space-y-4">
              <form onSubmit={handleAddArea} className="flex gap-2">
                <input 
                  type="text" 
                  placeholder="City / State or ZIP"
                  value={newArea}
                  onChange={(e) => setNewArea(e.target.value)}
                  className="flex-1 px-3 py-1.5 border border-neutral-200 rounded-xl bg-white text-xs shadow-2xs"
                />
                <button 
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-bold px-3 py-1.5 rounded-xl text-xs"
                >
                  Add
                </button>
              </form>
              <div className="flex flex-wrap gap-1.5 py-2">
                {serviceAreas.map((area, idx) => (
                  <span key={idx} className="inline-flex items-center gap-1 bg-white border border-neutral-200 rounded-lg px-2.5 py-1 text-xs font-semibold text-neutral-700 shadow-3xs">
                    {area}
                    <button 
                      type="button" 
                      onClick={() => handleRemoveArea(idx)}
                      className="text-neutral-400 hover:text-red-500"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Tab 18: Colors */}
          {activeTab === 'colors' && (
            <div className="space-y-4">
              <div className="p-3 bg-white border border-neutral-200 rounded-xl space-y-3">
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1">Primary Color</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={primaryColor} 
                      onChange={(e) => { setPrimaryColor(e.target.value); pushToHistory({ ...currentSnapshot, primaryColor: e.target.value }); }}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border border-neutral-200"
                    />
                    <span className="font-mono font-bold text-neutral-600 uppercase">{primaryColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1">Secondary Color</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={secondaryColor} 
                      onChange={(e) => { setSecondaryColor(e.target.value); pushToHistory({ ...currentSnapshot, secondaryColor: e.target.value }); }}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border border-neutral-200"
                    />
                    <span className="font-mono font-bold text-neutral-600 uppercase">{secondaryColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1">Accent Color</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={accentColor} 
                      onChange={(e) => { setAccentColor(e.target.value); pushToHistory({ ...currentSnapshot, accentColor: e.target.value }); }}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border border-neutral-200"
                    />
                    <span className="font-mono font-bold text-neutral-600 uppercase">{accentColor}</span>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1">Background Color</label>
                  <div className="flex items-center gap-2">
                    <input 
                      type="color" 
                      value={backgroundColor} 
                      onChange={(e) => { setBackgroundColor(e.target.value); pushToHistory({ ...currentSnapshot, backgroundColor: e.target.value }); }}
                      className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border border-neutral-200"
                    />
                    <span className="font-mono font-bold text-neutral-600 uppercase">{backgroundColor}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 19: Typography */}
          {activeTab === 'typography' && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Select Main Font Family</label>
                <select 
                  value={fontFamily} 
                  onChange={(e) => { setFontFamily(e.target.value); pushToHistory({ ...currentSnapshot, fontFamily: e.target.value }); }}
                  className="w-full px-2.5 py-2 border border-neutral-200 rounded-xl bg-white focus:outline-none"
                >
                  <option value="sans">Inter Sans-Serif (Modern)</option>
                  <option value="serif">Playfair Serif (Editorial)</option>
                  <option value="mono">JetBrains Mono (Technical)</option>
                  <option value="space">Space Grotesk (Tech-forward)</option>
                </select>
              </div>
            </div>
          )}

          {/* Tab 20: Buttons */}
          {activeTab === 'buttons' && (
            <div className="space-y-4">
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Button Presets</label>
                <select 
                  value={buttonStyle} 
                  onChange={(e) => { setButtonStyle(e.target.value); pushToHistory({ ...currentSnapshot, buttonStyle: e.target.value }); }}
                  className="w-full px-2.5 py-2 border border-neutral-200 rounded-xl bg-white focus:outline-none"
                >
                  <option value="rounded-xl">Rounded Card (12px / 18px)</option>
                  <option value="rounded-full">Pill / Stadium shape</option>
                  <option value="rounded-none">Sharp Corners (0px)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Custom Border Radius</label>
                <input 
                  type="text" 
                  value={borderRadius} 
                  onChange={(e) => { setBorderRadius(e.target.value); pushToHistory({ ...currentSnapshot, borderRadius: e.target.value }); }}
                  className="w-full px-3 py-2 border border-neutral-200 rounded-xl bg-white shadow-2xs"
                  placeholder="18px"
                />
              </div>
            </div>
          )}

          {/* Tab 21: Animations */}
          {activeTab === 'animations' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between py-2 border-b border-neutral-150">
                <span className="font-bold text-neutral-700">Enable Transitions</span>
                <input 
                  type="checkbox" 
                  checked={animationsEnabled} 
                  onChange={(e) => { setAnimationsEnabled(e.target.checked); pushToHistory({ ...currentSnapshot, animationsEnabled: e.target.checked }); }}
                  className="w-4 h-4 accent-blue-600 rounded cursor-pointer"
                />
              </div>
              <div>
                <label className="block font-bold text-neutral-500 uppercase tracking-wide mb-1.5">Transition Motion style</label>
                <select 
                  value={animationType} 
                  onChange={(e) => { setAnimationType(e.target.value); pushToHistory({ ...currentSnapshot, animationType: e.target.value }); }}
                  className="w-full px-2.5 py-2 border border-neutral-200 rounded-xl bg-white focus:outline-none"
                >
                  <option value="fade">Subtle Fade In</option>
                  <option value="slide">Slide In Directional</option>
                  <option value="zoom">Zoom Scale In</option>
                </select>
              </div>
            </div>
          )}

        </div>

        {/* PANEL 3: Dynamic iframe-style Live Browser Preview */}
        <div className="flex-1 bg-neutral-100 flex flex-col p-6 overflow-hidden">
          
          <div className="flex items-center justify-between mb-4 bg-white px-4 py-2 border border-neutral-200 rounded-2xl shadow-3xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-red-400"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-400"></span>
              <span className="w-2.5 h-2.5 rounded-full bg-green-400"></span>
              <span className="text-xs text-neutral-400 ml-2 font-bold uppercase tracking-wider">PREVIEW: {selectedPreviewPage} page</span>
            </div>

            {/* Viewports */}
            <div className="flex items-center gap-1 bg-neutral-150 p-1 rounded-xl">
              <button 
                onClick={() => setViewport('desktop')}
                className={`p-1.5 rounded-lg transition-colors ${viewport === 'desktop' ? 'bg-white text-blue-600 shadow-3xs' : 'text-neutral-500 hover:text-neutral-800'}`}
                title="Desktop"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewport('tablet')}
                className={`p-1.5 rounded-lg transition-colors ${viewport === 'tablet' ? 'bg-white text-blue-600 shadow-3xs' : 'text-neutral-500 hover:text-neutral-800'}`}
                title="Tablet"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button 
                onClick={() => setViewport('mobile')}
                className={`p-1.5 rounded-lg transition-colors ${viewport === 'mobile' ? 'bg-white text-blue-600 shadow-3xs' : 'text-neutral-500 hover:text-neutral-800'}`}
                title="Mobile"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            <button 
              onClick={() => setPreviewRefreshKey(prev => prev + 1)}
              className="p-1.5 hover:bg-neutral-100 rounded-xl text-neutral-500 hover:text-neutral-800 transition-colors"
              title="Refresh"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center overflow-auto p-2">
            <div 
              key={previewRefreshKey}
              className={`transition-all duration-300 bg-white shadow-2xl flex flex-col relative overflow-hidden h-full min-h-full ${
                viewport === 'desktop' ? 'w-full rounded-2xl border border-neutral-200' :
                viewport === 'tablet' ? 'w-[768px] rounded-2xl border border-neutral-350' :
                'w-[375px] rounded-[36px] border-[10px] border-neutral-900'
              }`}
            >
              
              {/* Simulated Browser Bar */}
              <div className="bg-neutral-50 px-4 py-2 border-b border-neutral-150 flex items-center justify-between shrink-0 text-[10px] text-neutral-400">
                <span className="truncate max-w-[120px] font-bold text-neutral-700">{companyName}</span>
                <div className="bg-white border border-neutral-200 rounded-md px-3 py-0.5 w-60 text-center truncate font-mono select-none">
                  https://{companyName.toLowerCase().replace(/\s+/g, '-')}.serviceflow.app/
                </div>
                <div className="w-12 text-right">★ ↻</div>
              </div>

              {/* LIVE SCROLLABLE ISOLATED IFRAME PREVIEW */}
              <div className="flex-1 min-h-0 relative bg-white">
                <IFramePreview>
                  <div className="pointer-events-none select-none">
                    <PublicLayout previewSettings={previewSettings} />
                  </div>
                </IFramePreview>
              </div>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
