import { useEffect, useMemo, useRef, useState } from 'react';
import { AboutPlaySection } from './components/AboutPlaySection';
import { CharactersSection } from './components/CharactersSection';
import { EntranceCurtain } from './components/EntranceCurtain';
import { GroupMembersSection } from './components/GroupMembersSection';
import { HeaderNav } from './components/HeaderNav';
import { HeroSection } from './components/HeroSection';
import { LightboxModal, LightboxState } from './components/LightboxModal';
import { ProcessNavigationRail } from './components/ProcessNavigationRail';
import { StoryConclusionSection } from './components/StoryConclusionSection';
import {
  readCloudSyncTimestamp,
  shouldFetchCloudArchive,
  writeCloudSyncTimestamp,
} from './utils/archiveCache';
import { ArchivePhotoRecord } from './utils/archivePhotoSchema';
import { fetchArchivePhotosOnce } from './utils/archivePhotoStore';
import {
  EntrancePhase,
  MAIN_AMBIENT_AUDIO_URL,
  MAIN_AMBIENT_VOLUME,
  getEntranceSpinDuration,
  getInitialEntrancePhase,
} from './utils/entranceState';
import {
  CharacterCategory,
  PRODUCTION_STAGES,
  StageId,
} from './utils/castData';
import {
  StoredCharacterPhoto,
  StoredConclusionPhoto,
  StoredHeroPhoto,
  loadAllCharacterPhotos,
  loadConclusionPhoto,
  loadHeroPhoto,
  saveCharacterPhoto,
  saveConclusionPhoto,
  saveHeroPhoto,
} from './utils/photoStorage';
import {
  ArchiveShareState,
  buildSharePayload,
  buildShareUrl,
  executeArchiveShare,
  parseShareStateFromUrl,
} from './utils/shareArchive';

export default function App() {
  const initialShareState = useMemo(
    () =>
      parseShareStateFromUrl(
        typeof window !== 'undefined'
          ? window.location.href
          : 'http://localhost:3000/'
      ),
    []
  );

  const [entrancePhase, setEntrancePhase] = useState<EntrancePhase>(() =>
    getInitialEntrancePhase(
      typeof window !== 'undefined'
        ? window.location.href
        : 'http://localhost:3000/'
    )
  );
  const entranceTimerRef = useRef<number | null>(null);
  const ambientAudioRef = useRef<HTMLAudioElement | null>(null);

  const [activeStage, setActiveStage] = useState<StageId>(
    initialShareState.stage
  );
  const [characterCategory, setCharacterCategory] = useState<CharacterCategory>(
    initialShareState.category ?? 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>(
    initialShareState.searchQuery ?? ''
  );
  const [focusedCharacterId, setFocusedCharacterId] = useState<
    string | undefined
  >(initialShareState.characterId);
  const [rosterViewMode, setRosterViewMode] = useState<'cards' | 'table'>(
    initialShareState.rosterView ?? 'cards'
  );

  const [localCharacterPhotos, setLocalCharacterPhotos] = useState<
    Record<string, StoredCharacterPhoto>
  >({});
  const [localHeroPhoto, setLocalHeroPhoto] =
    useState<StoredHeroPhoto | null>(null);
  const [localConclusionPhoto, setLocalConclusionPhoto] =
    useState<StoredConclusionPhoto | null>(null);

  const [cloudPhotos, setCloudPhotos] = useState<
    Record<string, ArchivePhotoRecord>
  >({});

  const [singleLightbox, setSingleLightbox] = useState<LightboxState | null>(
    null
  );
  const initialScrollPendingRef = useRef<boolean>(
    initialShareState.stage !== 'home'
  );

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [photos, savedHero, savedConclusion] = await Promise.all([
        loadAllCharacterPhotos(),
        loadHeroPhoto(),
        loadConclusionPhoto(),
      ]);
      if (!mounted) return;
      setLocalCharacterPhotos(photos);
      setLocalHeroPhoto(savedHero);
      setLocalConclusionPhoto(savedConclusion);

      const hasCachedPhotos =
        Object.keys(photos).length > 0 ||
        Boolean(savedHero) ||
        Boolean(savedConclusion);
      const lastSyncedAt = readCloudSyncTimestamp();

      if (!shouldFetchCloudArchive(lastSyncedAt, hasCachedPhotos)) {
        return;
      }

      try {
        const { records, quotaExceeded } = await fetchArchivePhotosOnce();
        if (!mounted) return;

        if (Object.keys(records).length > 0) {
          setCloudPhotos(records);
          const cacheWrites: Promise<void>[] = [];
          for (const record of Object.values(records)) {
            if (record.slotKind === 'hero') {
              cacheWrites.push(
                saveHeroPhoto({
                  id: 'hero-cover',
                  dataUrl: record.dataUrl,
                  fileName: record.fileName,
                  updatedAt: record.updatedAtMs,
                })
              );
            } else if (record.slotKind === 'conclusion') {
              cacheWrites.push(
                saveConclusionPhoto({
                  id: 'conclusion-cover',
                  dataUrl: record.dataUrl,
                  fileName: record.fileName,
                  updatedAt: record.updatedAtMs,
                })
              );
            } else if (record.slotKind === 'character') {
              cacheWrites.push(
                saveCharacterPhoto({
                  characterId: record.slotId,
                  dataUrl: record.dataUrl,
                  caption: record.caption,
                  fileName: record.fileName,
                  updatedAt: record.updatedAtMs,
                })
              );
            }
          }
          await Promise.all(cacheWrites);
          writeCloudSyncTimestamp(Date.now());
        } else if (quotaExceeded) {
          console.warn(
            'Firestore daily read quota reached. Using cached/default archive photos until quota resets.'
          );
        }
      } catch (err) {
        console.error(
          'Shared archive fetch error:',
          err instanceof Error ? err.message : String(err)
        );
      }
    })();

    return () => {
      mounted = false;
    };
  }, []);

  const characterPhotos: Record<string, StoredCharacterPhoto> = useMemo(() => {
    const merged: Record<string, StoredCharacterPhoto> = {
      ...localCharacterPhotos,
    };
    for (const [slotId, record] of Object.entries(cloudPhotos)) {
      if (record.slotKind === 'character') {
        merged[slotId] = {
          characterId: slotId,
          dataUrl: record.dataUrl,
          caption: record.caption,
          fileName: record.fileName,
          updatedAt: record.updatedAtMs,
        };
      }
    }
    return merged;
  }, [localCharacterPhotos, cloudPhotos]);

  const heroPhoto: StoredHeroPhoto | null = useMemo(() => {
    const cloudHero = cloudPhotos['hero-cover'];
    if (cloudHero && cloudHero.slotKind === 'hero') {
      return {
        id: 'hero-cover',
        dataUrl: cloudHero.dataUrl,
        fileName: cloudHero.fileName,
        updatedAt: cloudHero.updatedAtMs,
      };
    }
    return localHeroPhoto;
  }, [cloudPhotos, localHeroPhoto]);

  const conclusionPhoto: StoredConclusionPhoto | null = useMemo(() => {
    const cloudConclusion = cloudPhotos['conclusion-cover'];
    if (cloudConclusion && cloudConclusion.slotKind === 'conclusion') {
      return {
        id: 'conclusion-cover',
        dataUrl: cloudConclusion.dataUrl,
        fileName: cloudConclusion.fileName,
        updatedAt: cloudConclusion.updatedAtMs,
      };
    }
    return localConclusionPhoto;
  }, [cloudPhotos, localConclusionPhoto]);

  useEffect(() => {
    if (entrancePhase !== 'entered') return;
    if (initialShareState.stage === 'home') {
      initialScrollPendingRef.current = false;
      return;
    }

    const timer = window.setTimeout(() => {
      const el = document.getElementById(initialShareState.stage);
      if (el) {
        el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
      window.setTimeout(() => {
        initialScrollPendingRef.current = false;
      }, 250);
    }, 60);

    return () => window.clearTimeout(timer);
  }, [entrancePhase, initialShareState.stage]);

  useEffect(() => {
    return () => {
      if (entranceTimerRef.current !== null) {
        window.clearTimeout(entranceTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (entrancePhase !== 'entered') return;
    if (typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (initialScrollPendingRef.current) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          const id = visible[0].target.id as StageId;
          if (PRODUCTION_STAGES.some((s) => s.id === id)) {
            setActiveStage(id);
          }
        }
      },
      { rootMargin: '-20% 0px -55% 0px', threshold: [0.1, 0.4] }
    );

    for (const stage of PRODUCTION_STAGES) {
      const el = document.getElementById(stage.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [entrancePhase]);

  const currentShareState: ArchiveShareState = useMemo(
    () => ({
      stage: activeStage,
      category: characterCategory,
      searchQuery,
      characterId: focusedCharacterId,
      rosterView: rosterViewMode,
    }),
    [
      activeStage,
      characterCategory,
      searchQuery,
      focusedCharacterId,
      rosterViewMode,
    ]
  );

  useEffect(() => {
    if (typeof window === 'undefined' || entrancePhase !== 'entered') return;
    const nextUrl = buildShareUrl(window.location.href, currentShareState);
    if (nextUrl !== window.location.href) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [currentShareState, entrancePhase]);

  useEffect(() => {
    if (entrancePhase !== 'entered') return;
    const ambient = ambientAudioRef.current;
    if (!ambient) return;

    ambient.volume = MAIN_AMBIENT_VOLUME;

    let interactionListenerAttached = false;
    const tryPlay = () => {
      ambient.volume = MAIN_AMBIENT_VOLUME;
      const playPromise = ambient.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          if (!interactionListenerAttached) {
            interactionListenerAttached = true;
            const resumeOnGesture = () => {
              ambient.volume = MAIN_AMBIENT_VOLUME;
              ambient.play().catch(() => {});
              window.removeEventListener('pointerdown', resumeOnGesture);
              window.removeEventListener('keydown', resumeOnGesture);
            };
            window.addEventListener('pointerdown', resumeOnGesture, { once: true });
            window.addEventListener('keydown', resumeOnGesture, { once: true });
          }
        });
      }
    };

    if (ambient.paused) {
      tryPlay();
    }
  }, [entrancePhase]);

  useEffect(() => {
    const ambient = ambientAudioRef.current;
    return () => {
      if (ambient) {
        ambient.pause();
        ambient.currentTime = 0;
      }
    };
  }, []);

  const handleEnterArchive = () => {
    if (entrancePhase !== 'idle') return;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = getEntranceSpinDuration(prefersReducedMotion);

    // Unlock looping ambient audio synchronously inside the user gesture, silent during the 6s spin
    const ambient = ambientAudioRef.current;
    if (ambient) {
      ambient.volume = 0;
      ambient.currentTime = 0;
      const unlockPromise = ambient.play();
      if (unlockPromise && typeof unlockPromise.catch === 'function') {
        unlockPromise.catch(() => {});
      }
    }

    setEntrancePhase('spinning');
    entranceTimerRef.current = window.setTimeout(() => {
      if (ambientAudioRef.current) {
        ambientAudioRef.current.currentTime = 0;
        ambientAudioRef.current.volume = MAIN_AMBIENT_VOLUME;
        if (ambientAudioRef.current.paused) {
          ambientAudioRef.current.play().catch(() => {});
        }
      }
      setEntrancePhase('entered');
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'auto' });
      }
    }, duration);
  };

  const navigateToStage = (stageId: StageId) => {
    initialScrollPendingRef.current = false;
    setActiveStage(stageId);
    const el = document.getElementById(stageId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleShareArchive = async () => {
    const baseHref =
      typeof window !== 'undefined'
        ? window.location.href
        : 'http://localhost:3000/';
    const payload = buildSharePayload(
      baseHref,
      currentShareState,
      Object.keys(characterPhotos).length
    );
    return executeArchiveShare(payload);
  };

  return (
    <>
      <audio
        ref={ambientAudioRef}
        src={MAIN_AMBIENT_AUDIO_URL}
        loop
        preload="auto"
        aria-hidden="true"
        data-testid="main-ambient-audio"
        className="hidden"
      />

      {entrancePhase !== 'entered' ? (
        <EntranceCurtain phase={entrancePhase} onEnter={handleEnterArchive} />
      ) : (
        <div
          data-entrance-state="entered"
          className="min-h-screen flex flex-col bg-[#4A0B14] text-[#FAF5EE] animate-main-reveal"
        >
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2 focus:rounded-md focus:bg-[#FAF5EE] focus:text-[#4A0B14] focus:text-sm focus:font-semibold"
      >
        Skip to main content
      </a>

      <HeaderNav
        activeStage={activeStage}
        onNavigate={navigateToStage}
        onShare={handleShareArchive}
      />

      <ProcessNavigationRail
        activeStage={activeStage}
        onSelectStage={navigateToStage}
      />

      <main id="main-content" className="flex-1">
        <HeroSection
          heroPhoto={heroPhoto}
          onInspectPhoto={(title, subtitle, imageUrl, caption) =>
            setSingleLightbox({ title, subtitle, imageUrl, caption })
          }
          onNavigate={navigateToStage}
        />

        <AboutPlaySection onNavigate={navigateToStage} />

        <CharactersSection
          characterPhotos={characterPhotos}
          category={characterCategory}
          onCategoryChange={setCharacterCategory}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onInspectPhoto={(title, subtitle, imageUrl, caption) =>
            setSingleLightbox({ title, subtitle, imageUrl, caption })
          }
          onNavigate={navigateToStage}
        />

        <GroupMembersSection
          characterPhotos={characterPhotos}
          viewMode={rosterViewMode}
          onViewModeChange={setRosterViewMode}
          onNavigate={navigateToStage}
          onSelectCharacter={(characterId) =>
            setFocusedCharacterId(characterId)
          }
        />

        <StoryConclusionSection
          conclusionPhoto={conclusionPhoto}
          onInspectPhoto={(title, subtitle, imageUrl, caption) =>
            setSingleLightbox({ title, subtitle, imageUrl, caption })
          }
          onNavigate={navigateToStage}
        />
      </main>

      <footer className="bg-[#3B0810] border-t border-[#7C2230] py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <p className="font-serif text-xl font-semibold text-[#FAF5EE]">
              A Doll’s House
            </p>
            <p className="mt-1 text-xs text-[#E6CFD3]">
              Stage Production Archive · Henrik Ibsen · 10 Group Members
            </p>
          </div>

          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#E6CFD3]"
          >
            {PRODUCTION_STAGES.map((stage) => (
              <a
                key={stage.id}
                href={`#${stage.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateToStage(stage.id);
                }}
                className="hover:text-[#F2C98A] transition-colors whitespace-nowrap"
              >
                {stage.shortLabel}
              </a>
            ))}
          </nav>
        </div>
      </footer>

      <LightboxModal
        item={singleLightbox}
        onClose={() => setSingleLightbox(null)}
      />
        </div>
      )}
    </>
  );
}
