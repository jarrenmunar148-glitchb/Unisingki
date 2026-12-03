import { useEffect, useState } from 'react';
import {
  ChevronRight,
  Eye,
  Pause,
  Play,
  Search,
} from 'lucide-react';
import {
  CAST_MEMBERS,
  CastMember,
  CharacterCategory,
  StageId,
  filterCharacters,
  getCharacterJourneySummary,
  getNextStoryBeatIndex,
} from '../utils/castData';
import { StoredCharacterPhoto } from '../utils/photoStorage';

interface CharactersSectionProps {
  characterPhotos: Record<string, StoredCharacterPhoto>;
  category: CharacterCategory;
  onCategoryChange: (category: CharacterCategory) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onInspectPhoto: (
    title: string,
    subtitle: string,
    imageUrl: string,
    caption?: string
  ) => void;
  onNavigate: (stageId: StageId) => void;
}

const CATEGORY_TABS: Array<{ id: CharacterCategory; label: string }> = [
  { id: 'all', label: 'All Characters' },
  { id: 'household', label: 'Household' },
  { id: 'visitors', label: 'Visitors' },
  { id: 'children', label: 'Children' },
];

export function CharactersSection({
  characterPhotos,
  category,
  onCategoryChange,
  searchQuery,
  onSearchQueryChange,
  onInspectPhoto,
  onNavigate,
}: CharactersSectionProps) {
  const [autoPlayStories, setAutoPlayStories] = useState<boolean>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  });

  const filteredMembers = filterCharacters(CAST_MEMBERS, category, searchQuery);

  return (
    <section
      id="characters"
      aria-labelledby="characters-heading"
      className="scroll-mt-16 py-16 lg:py-20 border-b border-[#7C2230]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Heading */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase text-[#E6CFD3]">
              03. Characters & Moving Stories
            </p>
            <h2
              id="characters-heading"
              className="mt-2 font-serif text-3xl sm:text-4xl font-semibold text-[#FAF5EE] tracking-tight text-balance"
            >
              Dramatis Personae
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#E6CFD3] max-w-2xl">
              Follow each character’s moving three-act story and internal journey from Act I to Act III across our ten-member ensemble.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              aria-pressed={autoPlayStories}
              onClick={() => setAutoPlayStories((prev) => !prev)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#852736] bg-[#5D121E] text-xs font-semibold text-[#FAF5EE] hover:border-[#F2C98A] hover:text-[#F2C98A] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
            >
              {autoPlayStories ? (
                <>
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pause Story Motion</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Play Story Motion</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Filter Bar & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div
            role="group"
            aria-label="Filter characters by household group"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#3B0810] border border-[#7C2230] rounded-lg"
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onCategoryChange(tab.id)}
                  className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors duration-75 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A] ${
                    isActive
                      ? 'bg-[#FAF5EE] text-[#4A0B14] shadow-xs'
                      : 'bg-transparent text-[#E6CFD3] hover:text-[#FAF5EE]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full sm:w-72">
            <label htmlFor="character-search" className="sr-only">
              Search characters or group members
            </label>
            <Search
              className="w-4 h-4 text-[#C9A3A9] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="character-search"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Filter by character or member..."
              className="w-full h-10 pl-9 pr-3 rounded-md bg-[#390810] border border-[#852736] text-sm text-[#FAF5EE] placeholder:text-[#C9A3A9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
            />
          </div>
        </div>

        {/* Character Cards Grid */}
        {filteredMembers.length === 0 ? (
          <div className="py-12 px-6 text-center bg-[#5D121E] border border-[#7C2230] rounded-xl">
            <p className="font-serif text-xl text-[#FAF5EE]">
              No matching characters found
            </p>
            <p className="mt-1 text-sm text-[#E6CFD3]">
              Clear your search filter or switch back to All Characters.
            </p>
            <button
              type="button"
              onClick={() => {
                onCategoryChange('all');
                onSearchQueryChange('');
              }}
              className="mt-4 px-4 py-2 rounded-md bg-[#FAF5EE] text-[#4A0B14] text-xs font-semibold hover:bg-[#EFE4D6]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredMembers.map((member, idx) => (
              <CharacterCard
                key={member.id}
                member={member}
                cardIndex={idx}
                autoPlayStories={autoPlayStories}
                photo={characterPhotos[member.id]}
                onInspect={(imageUrl, caption) =>
                  onInspectPhoto(
                    member.characterName,
                    `Portrayed by ${member.memberName} · ${member.role}`,
                    imageUrl,
                    caption
                  )
                }
              />
            ))}
          </div>
        )}

        <div className="mt-10 flex justify-end">
          <button
            type="button"
            onClick={() => onNavigate('group-members')}
            className="text-sm font-semibold text-[#F2C98A] underline underline-offset-4 hover:text-[#FAF5EE] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F2C98A]"
          >
            Continue to 04. Group Members →
          </button>
        </div>
      </div>
    </section>
  );
}

interface CharacterCardProps {
  member: CastMember;
  cardIndex: number;
  autoPlayStories: boolean;
  photo?: StoredCharacterPhoto;
  onInspect: (imageUrl: string, caption?: string) => void;
}

function CharacterCard({
  member,
  cardIndex,
  autoPlayStories,
  photo,
  onInspect,
}: CharacterCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const [beatIndex, setBeatIndex] = useState(0);
  const [isPausedByInteraction, setIsPausedByInteraction] = useState(false);

  const activeImageUrl = photo?.dataUrl || member.defaultPortraitUrl;
  const activeCaption = photo
    ? photo.caption || `Cast portrait · ${member.memberName}`
    : `Stage portrait · ${member.characterName}`;

  const currentBeat = member.storyBeats[beatIndex] ?? member.storyBeats[0];
  const journey = getCharacterJourneySummary(member, beatIndex);

  useEffect(() => {
    if (!autoPlayStories || isPausedByInteraction) return;
    const intervalMs = 6000 + (cardIndex % 3) * 700;
    const timer = window.setInterval(() => {
      setBeatIndex((prev) => getNextStoryBeatIndex(prev, member.storyBeats.length));
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [autoPlayStories, isPausedByInteraction, cardIndex, member.storyBeats.length]);

  return (
    <article
      onMouseEnter={() => setIsPausedByInteraction(true)}
      onMouseLeave={() => setIsPausedByInteraction(false)}
      onFocusCapture={() => setIsPausedByInteraction(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsPausedByInteraction(false);
        }
      }}
      aria-label={`${member.characterName}, portrayed by ${member.memberName}`}
      className="flex flex-col bg-[#5D121E] border border-[#7C2230] rounded-xl overflow-hidden transition-colors duration-150"
    >
      {/* Portrait Area */}
      <div className="relative aspect-[4/5] bg-[#390810] border-b border-[#7C2230] overflow-hidden">
        {!imgFailed ? (
          <>
            <img
              src={activeImageUrl}
              alt={`${photo ? 'Cast portrait' : 'Stage portrait'} of ${member.characterName} portrayed by ${member.memberName}${
                photo?.caption ? ` — ${photo.caption}` : ''
              }`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
            />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none" />
            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2 text-[#FAF5EE]">
              <p className="text-xs font-medium truncate">
                {activeCaption}
              </p>
              <button
                type="button"
                onClick={() => onInspect(activeImageUrl, activeCaption)}
                aria-label={`Inspect portrait of ${member.characterName}`}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-black/65 hover:bg-black/85 text-xs font-medium text-white shrink-0 focus-visible:outline-2 focus-visible:outline-white"
              >
                <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View</span>
              </button>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center font-serif text-2xl font-semibold text-[#FAF5EE] mb-3"
              style={{ backgroundColor: member.accentTone }}
              aria-hidden="true"
            >
              {member.initials}
            </div>
            <p className="text-xs font-medium text-[#E6CFD3]">
              {member.characterName}
            </p>
          </div>
        )}
      </div>

      {/* Character Details & Moving Story Arc */}
      <div className="flex-1 p-5 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs text-[#E6CFD3]">
            Portrayed by{' '}
            <strong className="font-semibold text-[#FAF5EE]">
              {member.memberName}
            </strong>
            <span aria-hidden="true"> · </span>
            <span className="capitalize">{member.category}</span>
          </p>

          <h3 className="mt-1 font-serif text-2xl font-semibold text-[#FAF5EE] leading-tight">
            {member.characterName}
          </h3>

          <p className="mt-1 text-xs font-medium text-[#F2C98A]">
            {member.role}
          </p>

          {/* Editorial Play-Wide Arc Overview */}
          <p className="mt-2.5 text-[13px] text-[#F3E3E5] leading-relaxed md:min-h-[5.25rem]">
            {journey.overallArc}
          </p>

          {/* Moving 3-Act Story Progression & Dynamic Internal Journey */}
          <div className="mt-4 pt-3.5 border-t border-[#7C2230]">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div
                role="tablist"
                aria-label={`Story progression for ${member.characterName}`}
                className="inline-flex items-center gap-1 p-0.5 bg-[#3B0810] border border-[#7C2230] rounded-md"
              >
                {member.storyBeats.map((beat, idx) => {
                  const isActive = idx === beatIndex;
                  return (
                    <button
                      key={beat.act}
                      role="tab"
                      type="button"
                      aria-selected={isActive}
                      onClick={() => setBeatIndex(idx)}
                      className={`px-2 py-1 text-[11px] font-semibold rounded transition-colors duration-75 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#F2C98A] ${
                        isActive
                          ? 'bg-[#FAF5EE] text-[#4A0B14]'
                          : 'bg-transparent text-[#E6CFD3] hover:text-[#FAF5EE]'
                      }`}
                    >
                      {beat.act}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() =>
                  setBeatIndex((prev) =>
                    getNextStoryBeatIndex(prev, member.storyBeats.length)
                  )
                }
                aria-label={`Advance ${member.characterName}'s story to next act`}
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[#F2C98A] hover:text-[#FAF5EE] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F2C98A]"
              >
                <span>Next Beat</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="min-h-[210px] flex flex-col justify-between">
              <div key={currentBeat.act} className="animate-story-beat">
                <div className="mb-2.5 bg-[#4A0B14]/75 border border-[#7C2230] px-3 py-2 rounded-md">
                  <p className="text-[10px] font-semibold uppercase tracking-widest text-[#F2C98A]">
                    Internal Journey · {journey.stepLabel}
                  </p>
                  <p className="mt-0.5 text-xs text-[#FAF5EE] leading-relaxed">
                    {journey.internalShift}
                  </p>
                </div>

                <p className="font-serif text-base font-semibold text-[#FAF5EE] leading-snug">
                  {currentBeat.beatTitle}
                </p>
                <p className="mt-1.5 text-sm text-[#F3E3E5] leading-relaxed">
                  {currentBeat.narrative}
                </p>
                <p className="mt-2.5 font-serif italic text-sm text-[#E6CFD3]">
                  {currentBeat.quote}
                </p>
              </div>

              <div
                className="mt-3 h-0.5 w-full bg-[#3B0810] rounded-full overflow-hidden"
                aria-hidden="true"
              >
                {autoPlayStories && !isPausedByInteraction ? (
                  <div
                    key={`${member.id}-${currentBeat.act}`}
                    className="h-full w-full bg-[#F2C98A] animate-story-progress"
                    style={{
                      animationDuration: `${6000 + (cardIndex % 3) * 700}ms`,
                    }}
                  />
                ) : (
                  <div
                    className="h-full bg-[#F2C98A] transition-all duration-300"
                    style={{
                      width: `${((beatIndex + 1) / member.storyBeats.length) * 100}%`,
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Stage Motif Footer */}
        <div className="pt-3 border-t border-[#7C2230] flex items-center justify-between gap-2">
          <span
            className="text-[11px] text-[#D6B4BA] truncate"
            title={member.motif}
          >
            {member.motif}
          </span>
        </div>
      </div>
    </article>
  );
}
