import { useState } from 'react';
import { ArrowRight, Eye, Users } from 'lucide-react';
import { StageId } from '../utils/castData';
import { StoredHeroPhoto } from '../utils/photoStorage';

interface HeroSectionProps {
  heroPhoto: StoredHeroPhoto | null;
  onInspectPhoto: (
    title: string,
    subtitle: string,
    imageUrl: string,
    caption?: string
  ) => void;
  onNavigate: (stageId: StageId) => void;
}

const DEFAULT_HERO_IMAGE_URL = '/assets/archive/hero-cover.jpg';

export function HeroSection({
  heroPhoto,
  onInspectPhoto,
  onNavigate,
}: HeroSectionProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const activeHeroUrl = heroPhoto?.dataUrl || DEFAULT_HERO_IMAGE_URL;
  const activeCaption = 'Stage production cover · A Doll’s House';

  return (
    <section
      id="home"
      aria-labelledby="hero-heading"
      className="scroll-mt-16 border-b border-[#7C2230]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 flex flex-col justify-between py-2">
            <div>
              <p className="text-xs font-medium tracking-widest uppercase text-[#E6CFD3]">
                Henrik Ibsen · 1879 · Three-Act Domestic Drama
              </p>

              <h1
                id="hero-heading"
                className="mt-4 font-serif font-semibold text-[#FAF5EE] tracking-tight leading-[1.05] text-balance"
                style={{ fontSize: 'clamp(2.75rem, 5vw, 4.5rem)' }}
              >
                A Doll’s House
              </h1>

              <p className="mt-5 font-serif italic text-xl sm:text-2xl text-[#F3E3E5] leading-snug max-w-xl">
                A stage production archive exploring illusion, duty, and the decisive moment a locked parlor door opens to the winter air.
              </p>

              <p className="mt-5 text-base text-[#E6CFD3] leading-relaxed max-w-xl">
                Journey through our production from historical background and character studies to our ten-member ensemble cast and final act conclusion.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#7C2230] flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('about-the-play')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-sm font-semibold hover:bg-[#EFE4D6] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              >
                <span>Begin at About the Play</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('characters')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#852736] bg-[#5D121E] text-[#FAF5EE] text-sm font-semibold hover:border-[#F2C98A] hover:text-[#F2C98A] transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              >
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>Explore Characters</span>
              </button>
            </div>
          </div>

          {/* Right Stage Visual Column */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            <div className="relative w-full h-[300px] sm:h-[360px] lg:h-[430px] rounded-xl overflow-hidden bg-[#390810] border border-[#7C2230]">
              {!heroImgFailed ? (
                <>
                  <img
                    src={activeHeroUrl}
                    alt={
                      heroPhoto
                        ? `Stage production photograph for A Doll's House (${heroPhoto.fileName})`
                        : "Stage design study of the Helmers' 1879 Scandinavian parlor with dark mahogany desk, velvet curtains, and warm lamp light"
                    }
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgFailed(true)}
                    className="w-full h-full object-cover object-[center_25%] transition-transform duration-700 hover:scale-[1.03]"
                  />
                  <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-[#FAF5EE]">
                    <p className="text-xs font-medium truncate">
                      {activeCaption}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        onInspectPhoto(
                          'A Doll’s House',
                          'Production Cover · Henrik Ibsen',
                          activeHeroUrl,
                          activeCaption
                        )
                      }
                      aria-label="Inspect production cover photograph"
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-black/65 hover:bg-black/85 text-xs font-medium text-white shrink-0 focus-visible:outline-2 focus-visible:outline-white"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>View</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#5D121E] to-[#380810]">
                  <p className="font-serif text-2xl text-[#FAF5EE]">
                    The Helmer Parlor
                  </p>
                  <p className="mt-2 text-sm text-[#E6CFD3]">
                    Christmas Eve · Act I
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Production Utility Strip */}
        <dl className="mt-12 pt-8 border-t border-[#7C2230] grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
              Playwright & Year
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-[#FAF5EE] tabular-nums">
              Henrik Ibsen · 1879
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
              Dramatic Structure
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-[#FAF5EE] tabular-nums">
              Three Acts · 97 min
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
              Ensemble Roster
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-[#FAF5EE] tabular-nums">
              10 Group Members
            </dd>
          </div>
          <div>
            <dt className="text-xs uppercase tracking-widest text-[#E6CFD3]">
              Character Portraits
            </dt>
            <dd className="mt-1 font-serif text-xl font-semibold text-[#F2C98A] tabular-nums">
              10 Stage Portraits
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
