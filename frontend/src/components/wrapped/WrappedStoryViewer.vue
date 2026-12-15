<template>
  <div class="relative">
    <!-- Story Progress Bars -->
    <div class="flex items-center gap-1 sm:gap-1.5 mb-3 sm:mb-4 px-1">
      <button
        v-for="(slideId, idx) in visibleSlides"
        :key="slideId"
        type="button"
        class="h-1.5 sm:h-2 flex-1 rounded-full transition-all duration-300 relative overflow-hidden cursor-pointer"
        :class="
          idx === currentSlide
            ? 'bg-amber-400 shadow-sm shadow-amber-400/50'
            : idx < currentSlide
              ? 'bg-amber-500/60'
              : 'bg-base-content/20'
        "
        :aria-label="`Ga naar kaart ${idx + 1}`"
        @click="goToSlide(idx)"
      ></button>
    </div>

    <!-- Story Card -->
    <div
      class="relative rounded-3xl overflow-hidden glass-panel border border-amber-500/30 shadow-2xl min-h-[480px] sm:min-h-[560px] flex flex-col justify-between p-5 sm:p-8 touch-pan-y"
      @touchstart.passive="handleTouchStart"
      @touchend.passive="handleTouchEnd"
    >
      <!-- Ambient Mood Glow -->
      <div
        class="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500"
        :class="ambientGlowTopClass"
        :style="soulColourGlowStyle"
      ></div>
      <div
        class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500"
        :class="ambientGlowBottomClass"
        :style="soulColourGlowStyle"
      ></div>

      <!-- Ambient Beer Carbonation, Pour & Chapter Scenes -->
      <BeerPhotoBackdrop
        v-if="spotlightBeer"
        :key="`photo-${spotlightBeer.id}`"
        :beer="spotlightBeer"
      />
      <GoldenRaysBackdrop v-if="showGoldenRays" />
      <HopMaltBackdrop v-if="showHopMalt" />
      <AdventDoorsBackdrop v-if="showAdventDoors" />
      <DivisiveSplitBackdrop v-if="activeSlide === 'most-divisive'" />
      <div
        v-if="activeSlide === 'earliest-beer'"
        class="dawn-arc-glow absolute inset-x-0 -bottom-28 h-64 rounded-full pointer-events-none select-none z-0"
        aria-hidden="true"
      ></div>
      <BeerBubblesBackdrop :intensity="bubbleIntensity" :tone="bubbleTone" />
      <BeerPourFill
        v-if="pourFillPercent !== null"
        :key="`pour-${activeSlide}`"
        :fill-percent="pourFillPercent"
      />

      <!-- Card Header -->
      <div
        class="relative z-10 flex items-center justify-between text-xs text-base-content/60 font-bold mb-4"
      >
        <span
          v-if="activeChapter"
          class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-base-200/80 border border-base-content/10 text-[11px] font-black tracking-wide text-stone-200"
        >
          <span class="w-2 h-2 rounded-full" :class="activeChapter.dotClass"></span>
          {{ activeChapter.label }}
        </span>
        <span v-else></span>
        <span class="badge badge-sm badge-ghost border-base-content/15 font-mono justify-self-end">
          {{ currentSlide + 1 }} / {{ visibleSlides.length }}
        </span>
      </div>

      <!-- Slide Body -->
      <div class="relative z-10 flex-1 flex flex-col justify-center my-auto">
        <transition :name="slideDirection === 'next' ? 'slide-next' : 'slide-prev'" mode="out-in">
          <div :key="activeSlide" class="w-full">
            <!-- PROLOOG: INTRO (Spoiler-free) -->
            <div v-if="activeSlide === 'intro'" class="text-center space-y-6 py-4">
              <div class="relative inline-block mx-auto story-step-1">
                <div
                  class="absolute inset-0 -m-3 rounded-full bg-amber-400/20 blur-xl pointer-events-none"
                ></div>
                <div
                  class="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 text-neutral-950 flex items-center justify-center shadow-2xl shadow-amber-500/40"
                >
                  <HedgehogIcon pose="toast" class="w-20 h-20 sm:w-24 sm:h-24" />
                </div>
              </div>

              <div class="space-y-2 story-step-2">
                <h2 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                  Egel Bier Wrapped
                  <span
                    class="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500"
                  >
                    {{ stats.year }}
                  </span>
                </h2>
              </div>

              <div class="max-w-sm mx-auto space-y-1.5 story-step-2">
                <p class="text-base sm:text-lg font-extrabold text-white">
                  {{ storyCopy.intro.greeting }}
                </p>
                <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                  {{ storyCopy.intro.body }}
                </p>
              </div>

              <div class="pt-1 story-step-3">
                <button
                  type="button"
                  class="btn btn-primary btn-md rounded-2xl font-black text-neutral-950 px-6 shadow-xl shadow-amber-500/25"
                  @click="nextSlide"
                >
                  Start jouw Wrapped
                  <ChevronRightIcon class="w-5 h-5" />
                </button>
              </div>
            </div>

            <!-- HOOFDSTUK 1 CHAPTER OPENER: JOUW SMAAK -->
            <div
              v-else-if="activeSlide === 'chapter-taste'"
              class="text-center space-y-6 max-w-md mx-auto py-6"
            >
              <div class="relative inline-block mx-auto story-step-1">
                <div
                  class="absolute inset-0 -m-4 rounded-full bg-amber-400/20 blur-2xl pointer-events-none"
                ></div>
                <HedgehogIcon pose="tasting" class="relative w-24 h-24 sm:w-28 sm:h-28" />
              </div>

              <div class="space-y-3 story-step-2">
                <span class="text-xs font-black uppercase tracking-[0.2em] text-amber-300 block">
                  {{ storyCopy.tasteChapter.kicker }}
                </span>
                <h3 class="text-2xl sm:text-4xl font-black text-white leading-tight">
                  {{ storyCopy.tasteChapter.headline }}
                </h3>
              </div>

              <p class="text-sm sm:text-base font-bold text-amber-300 story-step-3">
                {{ storyCopy.tasteChapter.teaser }}
              </p>
            </div>

            <!-- HOOFDSTUK 1: CRITICAL TASTE VERDICT -->
            <div
              v-else-if="activeSlide === 'act-taste'"
              class="text-center space-y-6 max-w-md mx-auto py-4"
            >
              <div class="space-y-2 story-step-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  {{ storyCopy.tasteOpener.badge }}
                </span>
                <p class="text-xs sm:text-sm text-base-content/70 font-semibold">
                  Jouw gemiddelde over {{ stats.reviewedBeers }} bieren
                </p>
              </div>

              <div class="story-step-2 py-1">
                <span
                  class="text-7xl sm:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-600 leading-none tracking-tight block"
                >
                  <AnimatedNumber :value="stats.averageScore" :decimals="1" />
                </span>
                <span class="text-xs font-bold uppercase tracking-[0.2em] text-base-content/50">
                  op 10
                </span>
              </div>

              <div class="space-y-2.5 story-step-3">
                <h3 class="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {{ storyCopy.tasteOpener.headline }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                  {{ storyCopy.tasteOpener.body }}
                </p>
                <p class="text-xs sm:text-sm font-bold text-amber-300 pt-2">
                  {{ storyCopy.tasteOpener.bridge }}
                </p>
              </div>
            </div>

            <!-- HOOFDSTUK 1: TOP FIVE (#1 Spotlight + #2-#5 Podium) -->
            <div v-else-if="activeSlide === 'top-five'" class="space-y-4">
              <div class="text-center space-y-1 story-step-1">
                <h3 class="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {{ storyCopy.topFive.headline }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  {{ storyCopy.topFive.subtitle }}
                </p>
              </div>

              <div class="space-y-2.5 max-w-lg mx-auto story-step-2">
                <!-- #1 Spotlight Hero -->
                <router-link
                  v-if="stats.topFive[0]"
                  :to="`/bier/${stats.topFive[0].beer.id}`"
                  class="foil-shimmer relative overflow-hidden block bg-gradient-to-br from-amber-500/25 via-base-200/90 to-base-200/90 hover:from-amber-500/30 rounded-2xl p-3.5 sm:p-4 border border-amber-400/50 hover:border-amber-400 shadow-xl transition-all"
                >
                  <div class="flex items-center gap-3.5">
                    <div class="relative shrink-0">
                      <WrappedBeerThumb
                        :beer="stats.topFive[0].beer"
                        size="md"
                        class="ring-2 ring-amber-400/70"
                      />
                      <span
                        class="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-amber-400 text-neutral-950 font-black text-xs flex items-center justify-center shadow"
                      >
                        1
                      </span>
                    </div>

                    <div class="min-w-0 flex-1">
                      <span
                        class="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-amber-300"
                      >
                        <AnimatedCrownIcon />
                        Jouw absolute nummer 1
                      </span>
                      <h4 class="font-black text-base sm:text-lg text-white truncate">
                        {{ stats.topFive[0].beer.name }}
                      </h4>
                      <p class="text-xs text-base-content/70 truncate">
                        {{ stats.topFive[0].beer.brewery }} · {{ stats.topFive[0].beer.style }}
                      </p>
                      <p class="text-[11px] text-amber-300/85 mt-0.5 truncate">
                        {{ formatScoreComparison(stats.topFive[0].scoreDiff) }} ({{
                          formatScore(stats.topFive[0].communityScore)
                        }})
                      </p>
                    </div>

                    <span
                      class="badge badge-warning badge-lg font-black text-neutral-950 text-sm px-3 py-2 flex items-center gap-1 shrink-0 shadow"
                    >
                      <StarIcon class="w-4 h-4" /> {{ formatScore(stats.topFive[0].userScore) }}
                    </span>
                  </div>
                </router-link>

                <!-- #2 - #5 Compact Podium Rows -->
                <router-link
                  v-for="item in stats.topFive.slice(1)"
                  :key="item.beer.id"
                  :to="`/bier/${item.beer.id}`"
                  class="bg-base-200/75 hover:bg-base-200 rounded-2xl p-2.5 sm:p-3 border border-base-content/10 hover:border-amber-500/40 flex items-center justify-between gap-3 transition-colors"
                >
                  <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <span
                      class="w-6 h-6 sm:w-7 sm:h-7 rounded-full flex items-center justify-center font-black text-xs shrink-0"
                      :class="
                        item.rank === 2
                          ? 'bg-slate-300 text-neutral-950'
                          : item.rank === 3
                            ? 'bg-amber-700 text-white'
                            : 'bg-base-300 text-base-content/80'
                      "
                    >
                      {{ item.rank }}
                    </span>
                    <WrappedBeerThumb :beer="item.beer" size="sm" />
                    <div class="min-w-0">
                      <h4 class="font-extrabold text-sm text-white truncate">
                        {{ item.beer.name }}
                      </h4>
                      <p class="text-[11px] text-base-content/60 truncate">
                        {{ item.beer.brewery }}
                      </p>
                    </div>
                  </div>

                  <span
                    class="badge badge-neutral border border-amber-500/30 text-amber-300 font-black text-xs px-2.5 py-1 flex items-center gap-1 shrink-0"
                  >
                    <StarIcon class="w-3.5 h-3.5 text-warning" /> {{ formatScore(item.userScore) }}
                  </span>
                </router-link>
              </div>

              <p class="text-center text-xs font-bold text-base-content/60 italic story-step-3">
                {{ storyCopy.topFive.bridge }}
              </p>
            </div>

            <!-- HOOFDSTUK 1: LOWEST RATED (Open Spotlight) -->
            <div
              v-else-if="activeSlide === 'lowest-rated' && stats.lowestRated"
              class="text-center space-y-5 max-w-md mx-auto py-2"
            >
              <div class="space-y-1 story-step-1">
                <h3 class="text-2xl sm:text-3xl font-black text-white">
                  {{ storyCopy.lowestRated.headline }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  {{ storyCopy.lowestRated.subtitle }}
                </p>
              </div>

              <router-link
                :to="`/bier/${stats.lowestRated.beer.id}`"
                class="block group space-y-4 py-2 story-step-2"
              >
                <div class="relative inline-block mx-auto">
                  <div
                    class="absolute inset-0 -m-4 rounded-full bg-error/25 blur-2xl pointer-events-none"
                  ></div>
                  <WrappedBeerThumb
                    :beer="stats.lowestRated.beer"
                    size="hero"
                    class="relative mx-auto ring-2 ring-error/50 shadow-2xl group-hover:scale-105 transition-transform"
                  />
                </div>

                <div class="space-y-1">
                  <h4
                    class="text-2xl sm:text-3xl font-black text-white group-hover:text-amber-300 transition-colors"
                  >
                    {{ stats.lowestRated.beer.name }}
                  </h4>
                  <p class="text-xs sm:text-sm text-base-content/60 font-semibold">
                    {{ stats.lowestRated.beer.brewery }} · {{ stats.lowestRated.beer.style }}
                  </p>
                </div>

                <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <span
                    class="badge badge-error badge-lg font-black text-white text-base px-4 py-2 shadow-lg"
                  >
                    Jouw score: {{ formatScore(stats.lowestRated.userScore) }} / 10
                  </span>
                  <span
                    v-if="stats.lowestRated.communityScore > 0"
                    class="badge badge-neutral badge-lg border border-base-content/15 text-stone-200 font-bold"
                  >
                    Groep: {{ formatScore(stats.lowestRated.communityScore) }}
                  </span>
                </div>
              </router-link>

              <p class="text-xs sm:text-sm text-base-content/75 italic story-step-3">
                {{ storyCopy.lowestRated.reaction }}
              </p>
            </div>

            <!-- HOOFDSTUK 1: TASTING PROFILE (Gradient Bars + Signature Aroma) -->
            <div v-else-if="activeSlide === 'tasting-profile'" class="space-y-5 max-w-md mx-auto">
              <div class="text-center space-y-1 story-step-1">
                <h3 class="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {{ storyCopy.tastingProfile.headline }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  {{ storyCopy.tastingProfile.subtitle }}
                </p>
              </div>

              <!-- Visual Flavor Bubble Cloud -->
              <div class="flex flex-wrap items-center justify-center gap-2.5 py-1 story-step-2">
                <div
                  v-for="(item, idx) in stats.tastingProfile.topTags"
                  :key="item.tag"
                  class="story-pin-pop inline-flex items-center gap-1.5 rounded-full border font-black shadow-lg"
                  :class="
                    idx === 0
                      ? 'px-5 py-2.5 text-base sm:text-lg bg-gradient-to-r from-amber-500/30 to-yellow-400/20 border-amber-400/70 text-white shadow-amber-500/20'
                      : idx === 1
                        ? 'px-4 py-2 text-sm sm:text-base bg-base-200/90 border-amber-500/40 text-amber-200'
                        : 'px-3.5 py-1.5 text-xs sm:text-sm bg-base-200/80 border-base-content/15 text-stone-200'
                  "
                  :style="{ animationDelay: `${idx * 75}ms` }"
                >
                  <span>{{ item.tag }}</span>
                  <span
                    class="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded-full"
                    :class="
                      idx === 0 ? 'bg-warning text-neutral-950' : 'bg-base-300/90 text-amber-300'
                    "
                  >
                    {{ item.percentage }}%
                  </span>
                </div>
              </div>

              <div class="space-y-2.5 px-1 story-step-2">
                <div
                  v-for="item in stats.tastingProfile.topTags.slice(0, 4)"
                  :key="`bar-${item.tag}`"
                  class="space-y-1"
                >
                  <div class="flex justify-between items-baseline text-[11px] font-bold">
                    <span class="text-base-content/80">{{ item.tag }}</span>
                    <span class="text-amber-300 font-mono"> {{ item.count }} bieren </span>
                  </div>
                  <div class="h-2 w-full rounded-full bg-base-300 overflow-hidden">
                    <div
                      class="story-bar-fill h-full rounded-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-300"
                      :style="{ width: `${Math.max(6, Math.min(100, item.percentage))}%` }"
                    ></div>
                  </div>
                </div>
              </div>

              <div class="space-y-2.5 story-step-3">
                <div
                  v-if="stats.tastingProfile.topCombination"
                  class="bg-base-200/70 rounded-2xl px-4 py-3 border border-amber-500/20 flex items-center justify-between gap-2"
                >
                  <span
                    class="text-[10px] uppercase font-black tracking-wider text-base-content/60"
                  >
                    Gouden combi
                  </span>
                  <span class="text-xs sm:text-sm font-black text-amber-300">
                    {{ stats.tastingProfile.topCombination.tags[0] }} +
                    {{ stats.tastingProfile.topCombination.tags[1] }}
                  </span>
                </div>
                <p class="text-center text-xs font-bold text-base-content/60 italic">
                  {{ storyCopy.tastingProfile.bridge }}
                </p>
              </div>
            </div>

            <!-- HOOFDSTUK 1: SOUL COLOUR (EBC Beer Glass + Colour Spectrum) -->
            <div
              v-else-if="activeSlide === 'soul-colour' && stats.soulColour"
              class="text-center space-y-5 max-w-md mx-auto py-1"
            >
              <p class="text-xs sm:text-sm text-base-content/75 font-semibold story-step-1">
                {{ storyCopy.soulColour.leadIn }}
              </p>

              <div class="flex flex-col items-center gap-3 py-1 story-step-2">
                <div class="relative inline-flex items-center justify-center">
                  <div
                    class="absolute inset-0 -m-5 rounded-full blur-2xl opacity-45 pointer-events-none"
                    :style="{ backgroundColor: stats.soulColour.hex }"
                  ></div>
                  <BeerColorGlass :ebc="stats.soulColour.ebc" class="relative" />
                </div>

                <div class="space-y-2 px-2">
                  <h3
                    class="text-3xl sm:text-4xl font-black text-white tracking-tight leading-tight"
                  >
                    {{ stats.soulColour.colourName }}
                  </h3>
                  <div class="flex items-center justify-center">
                    <span
                      class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-base-200/85 border border-amber-500/30 text-xs font-black tracking-wide text-amber-300 tabular-nums leading-none"
                    >
                      <span
                        class="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                        :style="{ backgroundColor: stats.soulColour.hex }"
                      ></span>
                      <span><AnimatedNumber :value="stats.soulColour.ebc" /> EBC</span>
                    </span>
                  </div>
                  <p
                    class="text-xs sm:text-sm text-base-content/80 leading-relaxed max-w-sm mx-auto pt-0.5"
                  >
                    {{ stats.soulColour.description }}
                  </p>
                </div>
              </div>

              <!-- EBC Colour Spectrum Bar -->
              <div
                class="bg-base-200/75 rounded-2xl p-4 border border-base-content/10 space-y-3 text-left story-step-3"
              >
                <div class="flex items-center justify-between text-xs">
                  <span class="text-base-content/60 font-semibold"
                    >Jouw zielkleur op de EBC-schaal</span
                  >
                  <span class="badge badge-warning badge-sm font-black text-neutral-950">
                    {{ stats.soulColour.vibeLabel }}
                  </span>
                </div>
                <div class="space-y-1.5">
                  <div class="relative h-2.5 rounded-full bg-base-300">
                    <div
                      class="absolute inset-0 rounded-full"
                      :style="{ background: ebcSpectrumGradient }"
                    ></div>
                    <div
                      class="story-pin-pop absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-5 h-5 rounded-full border-2 border-white shadow-lg"
                      :style="{
                        left: `${stats.soulColour.spectrumPercent}%`,
                        backgroundColor: stats.soulColour.hex,
                      }"
                    ></div>
                  </div>
                  <div class="grid grid-cols-3 text-[10px] font-bold text-base-content/55">
                    <span class="text-left">Bleek</span>
                    <span class="text-center">Koper</span>
                    <span class="text-right">Zwart</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- HOOFDSTUK 1: BEER AGE (Magazine Cover + Style Spectrum) -->
            <div
              v-else-if="activeSlide === 'beer-age' && stats.beerAge"
              class="text-center space-y-5 max-w-md mx-auto py-1"
            >
              <p class="text-xs sm:text-sm text-base-content/75 font-semibold story-step-1">
                {{ storyCopy.beerAge.leadIn }}
              </p>

              <div class="py-1 story-step-2">
                <span
                  class="text-7xl sm:text-8xl font-black text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-amber-600 leading-none tracking-tight block"
                >
                  <AnimatedNumber :value="stats.beerAge.age" />
                </span>
                <span
                  class="text-xs font-black uppercase tracking-[0.25em] text-warning/90 block mt-1"
                >
                  bierjaar
                </span>
              </div>

              <div class="space-y-2 px-2 story-step-2">
                <h3 class="text-xl sm:text-2xl font-black text-white">
                  {{ stats.beerAge.personaTitle }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                  {{ stats.beerAge.personaDescription }}
                </p>
                <div
                  v-if="stats.beerAge.traits.length > 0"
                  class="flex flex-wrap items-center justify-center gap-1.5 pt-1"
                >
                  <span
                    v-for="trait in stats.beerAge.traits"
                    :key="trait"
                    class="badge badge-neutral badge-sm border border-amber-500/25 text-amber-200 font-bold px-2.5 py-2.5"
                  >
                    {{ trait }}
                  </span>
                </div>
              </div>

              <!-- Style Spectrum Bar (clean header + axis endpoints below) -->
              <div
                class="bg-base-200/75 rounded-2xl p-4 border border-base-content/10 space-y-3 text-left story-step-3"
              >
                <div class="flex items-center justify-between text-xs">
                  <span class="text-base-content/60 font-semibold">Stijlprofiel</span>
                  <span class="badge badge-warning badge-sm font-black text-neutral-950">
                    {{ formatBeerAgeVibe(stats.beerAge.dominantVibe) }}
                  </span>
                </div>
                <div class="space-y-1.5">
                  <div class="relative h-2 rounded-full bg-base-300">
                    <div
                      class="absolute inset-0 rounded-full bg-gradient-to-r from-emerald-400/40 via-amber-400/40 to-amber-600/50"
                    ></div>
                    <div
                      class="story-pin-pop absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-amber-300 border-2 border-neutral-950 shadow-md shadow-amber-400/50"
                      :style="{ left: `${beerAgeSpectrumPercent}%` }"
                    ></div>
                  </div>
                  <div class="flex items-center justify-between text-[10px] font-bold">
                    <span
                      :class="
                        stats.beerAge.dominantVibe === 'modern'
                          ? 'text-amber-300'
                          : 'text-base-content/50'
                      "
                    >
                      Modern craft
                    </span>
                    <span
                      :class="
                        stats.beerAge.dominantVibe === 'classic'
                          ? 'text-amber-300'
                          : 'text-base-content/50'
                      "
                    >
                      Klassiek
                    </span>
                  </div>
                </div>
                <div
                  class="flex items-center justify-between text-xs pt-1.5 border-t border-white/5"
                >
                  <span class="text-base-content/60 font-semibold">Gewogen alcoholpercentage</span>
                  <span class="font-black text-white">
                    {{ formatScore(stats.beerAge.weightedAbv) }}% ABV
                  </span>
                </div>
              </div>
            </div>

            <!-- HOOFDSTUK 2 OPENER: JOUW REIS -->
            <div
              v-else-if="activeSlide === 'chapter-journey'"
              class="text-center space-y-6 max-w-md mx-auto py-6"
            >
              <div class="relative inline-block mx-auto story-step-1">
                <div
                  class="absolute inset-0 -m-4 rounded-full bg-emerald-400/20 blur-2xl pointer-events-none"
                ></div>
                <HedgehogIcon pose="advent-box" class="relative w-24 h-24 sm:w-28 sm:h-28" />
              </div>

              <div class="space-y-3 story-step-2">
                <span class="text-xs font-black uppercase tracking-[0.2em] text-emerald-300 block">
                  {{ storyCopy.journeyOpener.kicker }}
                </span>
                <h3 class="text-2xl sm:text-4xl font-black text-white leading-tight">
                  {{ storyCopy.journeyOpener.headline }}
                </h3>
              </div>

              <p class="text-sm sm:text-base font-bold text-amber-300 story-step-3">
                {{ storyCopy.journeyOpener.teaser }}
              </p>
            </div>

            <!-- HOOFDSTUK 2: ADVENT STREAK (Radial Progress Ring + Streak Counter) -->
            <div
              v-else-if="activeSlide === 'advent-streak'"
              class="text-center space-y-5 max-w-md mx-auto"
            >
              <div class="space-y-1 story-step-1">
                <AnimatedFlameIcon v-if="!stats.isWareAdventist" />
                <h3 class="text-2xl sm:text-3xl font-black text-white leading-tight">
                  {{ storyCopy.streak.headline }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Bieren geproefd op de dag dat het deurtje open ging.
                </p>
              </div>

              <div
                v-if="stats.isWareAdventist"
                class="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 text-neutral-950 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-3 story-step-2"
              >
                <HedgehogIcon pose="thumbs-up" class="w-16 h-16 mx-auto" />
                <h4 class="text-2xl font-black tracking-tight uppercase">Ware Adventist</h4>
                <p class="text-sm font-bold leading-relaxed">
                  {{ storyCopy.streak.reaction }}
                </p>
              </div>

              <div v-else class="space-y-4">
                <div class="flex items-center justify-center gap-3 story-step-2">
                  <span
                    class="badge badge-lg bg-base-200 border border-emerald-500/35 text-emerald-300 font-black px-3.5 py-3"
                  >
                    {{ stats.sameDayCount }}/{{ stats.totalBeers }} op tijd ({{
                      onTimePercentage
                    }}%)
                  </span>
                  <span
                    class="badge badge-lg bg-base-200 border border-orange-500/35 text-orange-300 font-black px-3.5 py-3"
                  >
                    🔥 <AnimatedNumber :value="stats.longestSameDayStreak" /> dg streak
                  </span>
                </div>

                <AdventStreakHeatmap
                  v-if="stats.adventDays.length > 0"
                  :days="stats.adventDays"
                  class="story-step-2"
                />

                <p class="text-xs sm:text-sm text-base-content/75 italic story-step-3">
                  {{ storyCopy.streak.reaction }}
                </p>
              </div>
            </div>

            <!-- HOOFDSTUK 2: DAILY PACE (Hero Numeral + Compact Timeline) -->
            <div
              v-else-if="activeSlide === 'daily-pace' && stats.dailyPace"
              class="space-y-5 max-w-md mx-auto"
            >
              <div class="text-center space-y-2 py-1">
                <BeerCapPopIcon class="story-step-1" />
                <span
                  class="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-b from-amber-300 to-amber-500 leading-none block story-step-1"
                >
                  <AnimatedNumber :value="stats.dailyPace.maxBeersInOneDay" />
                </span>
                <h3 class="text-xl sm:text-2xl font-black text-white leading-tight story-step-2">
                  {{ storyCopy.dailyPace.headline }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/75 story-step-2">
                  {{ storyCopy.dailyPace.body }}
                </p>
              </div>

              <!-- Fanned Bottle Photos from Peak Day -->
              <div
                v-if="peakDayBeers.length > 0"
                class="flex items-center justify-center -space-x-2 py-1 story-step-2"
              >
                <router-link
                  v-for="(beer, idx) in peakDayBeers"
                  :key="beer.id"
                  :to="`/bier/${beer.id}`"
                  class="transition-transform hover:scale-110 hover:z-20"
                  :style="{
                    transform: `rotate(${(idx - (peakDayBeers.length - 1) / 2) * 5}deg)`,
                  }"
                  :title="beer.name"
                >
                  <WrappedBeerThumb
                    :beer="beer"
                    size="md"
                    class="ring-2 ring-amber-400/50 shadow-xl"
                  />
                </router-link>
              </div>

              <div
                v-if="stats.dailyPace.multiBeerDays.length > 0"
                class="space-y-2 border-l-2 border-amber-500/35 pl-3.5 ml-2 story-step-3"
              >
                <div
                  v-for="day in stats.dailyPace.multiBeerDays.slice(0, 4)"
                  :key="day.dateKey"
                  class="bg-base-200/75 rounded-xl p-3 border border-base-content/10 space-y-1"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-xs sm:text-sm font-black text-white">
                      {{ day.formattedDate }}
                    </span>
                    <span class="badge badge-warning badge-sm font-black text-neutral-950">
                      {{ day.count }} bieren
                    </span>
                  </div>
                  <p class="text-[11px] text-base-content/70 leading-snug">
                    {{ day.beers.map((b) => b.name).join(' · ') }}
                  </p>
                </div>
              </div>
            </div>

            <!-- HOOFDSTUK 2: EARLIEST BEER (Real Analog Clock + Spacious Readout) -->
            <div
              v-else-if="activeSlide === 'earliest-beer' && stats.earliestBeer"
              class="text-center space-y-5 max-w-md mx-auto py-1"
            >
              <p class="text-sm sm:text-base font-bold text-base-content/80 story-step-1">
                {{ storyCopy.earliestBeer.leadIn }}
              </p>

              <!-- Split Analog Clock + Crisp Digital Readout -->
              <div
                class="bg-base-200/75 rounded-3xl p-5 sm:p-6 border border-amber-500/25 flex flex-col min-[380px]:flex-row items-center justify-center gap-5 story-step-2"
              >
                <BeerClockIcon
                  :hour="stats.earliestBeer.hour"
                  :minute="stats.earliestBeer.minute"
                />

                <div class="text-center min-[380px]:text-left space-y-1.5">
                  <span class="badge badge-warning badge-sm font-black text-neutral-950">
                    {{ stats.earliestBeer.label }}
                  </span>
                  <span
                    class="text-5xl sm:text-6xl font-black font-mono text-amber-300 tracking-tighter block leading-none drop-shadow-[0_0_18px_rgba(245,158,11,0.35)]"
                  >
                    {{ stats.earliestBeer.formattedTime }}
                  </span>
                  <span class="text-xs text-base-content/65 font-semibold block">
                    op {{ stats.earliestBeer.formattedDate }}
                  </span>
                </div>
              </div>

              <div class="space-y-3 story-step-3">
                <router-link
                  :to="`/bier/${stats.earliestBeer.beer.id}`"
                  class="bg-base-200/80 hover:bg-base-200 rounded-2xl p-3 border border-amber-500/25 hover:border-amber-500/50 flex items-center gap-3 text-left transition-colors"
                >
                  <WrappedBeerThumb :beer="stats.earliestBeer.beer" size="sm" />
                  <div class="min-w-0 flex-1">
                    <h4 class="font-extrabold text-sm sm:text-base text-white truncate">
                      {{ stats.earliestBeer.beer.name }}
                    </h4>
                    <p class="text-xs text-base-content/60 truncate">
                      {{ stats.earliestBeer.beer.brewery }}
                    </p>
                  </div>
                  <ChevronRightIcon class="w-4 h-4 text-amber-400 shrink-0" />
                </router-link>

                <p class="text-xs sm:text-sm text-base-content/75 italic">
                  {{ stats.earliestBeer.subtitle }}
                </p>
              </div>
            </div>

            <!-- HOOFDSTUK 2: PUNCTUALITY (Visual Timing Bar + Speed/Snail SVG) -->
            <div v-else-if="activeSlide === 'punctuality'" class="space-y-5 max-w-md mx-auto">
              <div class="text-center space-y-1.5 story-step-1">
                <AnimatedSpeedIcon :mode="stats.punctuality.classification" />
                <p class="text-xs sm:text-sm font-semibold text-base-content/70">
                  {{ storyCopy.punctuality.leadIn }}
                </p>
                <h3 class="text-2xl sm:text-3xl font-black text-white">
                  {{ storyCopy.punctuality.headline }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/75">
                  Gemiddeld
                  <strong class="text-warning font-black">{{
                    stats.punctuality.formattedDuration
                  }}</strong>
                  {{ stats.punctuality.classification === 'early' ? 'eerder' : 'later' }}
                  dan de andere proevers.
                </p>
              </div>

              <!-- Relative Timing Track -->
              <div
                class="bg-base-200/80 rounded-2xl p-4 border border-base-content/10 space-y-3 story-step-2"
              >
                <div class="flex items-center justify-between text-[11px] font-bold">
                  <span class="text-emerald-400">Eerder</span>
                  <span class="text-base-content/50">De groep</span>
                  <span class="text-sky-400">Later</span>
                </div>
                <div class="relative h-2.5 rounded-full bg-base-300">
                  <div
                    class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-1 h-4 rounded-full bg-base-content/40"
                  ></div>
                  <div
                    class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full text-[10px] font-black shadow-md"
                    :class="
                      stats.punctuality.classification === 'early'
                        ? 'bg-emerald-400 text-neutral-950 left-[22%]'
                        : 'bg-sky-400 text-neutral-950 left-[78%]'
                    "
                  >
                    Jij
                  </div>
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 story-step-3">
                <router-link
                  v-if="stats.punctuality.fastest"
                  :to="`/bier/${stats.punctuality.fastest.beer.id}`"
                  class="bg-base-200/80 hover:bg-base-200 rounded-2xl p-3.5 border border-base-content/10 hover:border-amber-500/40 text-xs block transition-colors"
                >
                  <span class="text-[10px] font-black uppercase text-emerald-400 block">
                    🚀 Je beste timing
                  </span>
                  <h5 class="font-bold text-white truncate mt-1">
                    {{ stats.punctuality.fastest.beer.name }}
                  </h5>
                  <p class="text-base-content/60 text-[11px]">
                    {{ stats.punctuality.fastest.formattedDuration }}
                    {{ stats.punctuality.fastest.diffMs < 0 ? 'eerder' : 'later' }}
                  </p>
                </router-link>

                <router-link
                  v-if="stats.punctuality.slowest"
                  :to="`/bier/${stats.punctuality.slowest.beer.id}`"
                  class="bg-base-200/80 hover:bg-base-200 rounded-2xl p-3.5 border border-base-content/10 hover:border-amber-500/40 text-xs block transition-colors"
                >
                  <span class="text-[10px] font-black uppercase text-amber-400 block">
                    ⏳ Je grootste vertraging
                  </span>
                  <h5 class="font-bold text-white truncate mt-1">
                    {{ stats.punctuality.slowest.beer.name }}
                  </h5>
                  <p class="text-base-content/60 text-[11px]">
                    {{ stats.punctuality.slowest.formattedDuration }}
                    {{ stats.punctuality.slowest.diffMs < 0 ? 'eerder' : 'later' }}
                  </p>
                </router-link>
              </div>
            </div>

            <!-- HOOFDSTUK 3 OPENER: JIJ & DE GROEP -->
            <div
              v-else-if="activeSlide === 'chapter-group'"
              class="text-center space-y-6 max-w-md mx-auto py-6"
            >
              <div class="relative inline-block mx-auto story-step-1">
                <div
                  class="absolute inset-0 -m-4 rounded-full bg-indigo-400/20 blur-2xl pointer-events-none"
                ></div>
                <BeerCheersIcon class="relative" />
              </div>

              <div class="space-y-3 story-step-2">
                <span class="text-xs font-black uppercase tracking-[0.2em] text-indigo-300 block">
                  {{ storyCopy.groupOpener.kicker }}
                </span>
                <h3 class="text-3xl sm:text-4xl font-black text-white leading-tight">
                  {{ storyCopy.groupOpener.headline }}
                </h3>
              </div>

              <p class="text-sm sm:text-base text-base-content/80 leading-relaxed story-step-3">
                {{ storyCopy.groupOpener.body }}
              </p>
            </div>

            <!-- HOOFDSTUK 3: GENEROSITY (0-10 Dual Bar Comparison + Balance Scale SVG) -->
            <div v-else-if="activeSlide === 'generosity'" class="space-y-5 max-w-md mx-auto">
              <div class="text-center space-y-1.5 story-step-1">
                <p class="text-xs sm:text-sm font-semibold text-base-content/70">
                  {{ storyCopy.generosity.leadIn }}
                </p>
                <AnimatedScaleIcon :mode="stats.generosity.classification" />
                <h3 class="text-2xl sm:text-3xl font-black text-white">
                  {{ storyCopy.generosity.headline }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/75">
                  {{ storyCopy.generosity.body }}
                </p>
              </div>

              <!-- 0-10 Dual Bars -->
              <div
                class="bg-base-200/80 rounded-2xl p-5 border border-base-content/10 space-y-4 story-step-2"
              >
                <div class="space-y-1.5">
                  <div class="flex items-center justify-between text-xs font-bold">
                    <span class="text-warning">Jouw gemiddelde</span>
                    <span class="text-base font-black text-warning flex items-center gap-1">
                      <StarIcon class="w-4 h-4" />
                      {{ formatScore(stats.generosity.userAverage) }}
                    </span>
                  </div>
                  <div class="h-3 rounded-full bg-base-300 overflow-hidden">
                    <div
                      class="story-bar-fill h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300"
                      :style="{
                        width: `${Math.max(4, Math.min(100, stats.generosity.userAverage * 10))}%`,
                      }"
                    ></div>
                  </div>
                </div>

                <div class="space-y-1.5">
                  <div class="flex items-center justify-between text-xs font-bold">
                    <span class="text-stone-300">De rest van de groep</span>
                    <span class="text-base font-black text-white flex items-center gap-1">
                      <StarIcon class="w-4 h-4 text-stone-400" />
                      {{ formatScore(stats.generosity.communityAverage) }}
                    </span>
                  </div>
                  <div class="h-3 rounded-full bg-base-300 overflow-hidden">
                    <div
                      class="story-bar-fill h-full rounded-full bg-stone-400/80"
                      :style="{
                        width: `${Math.max(4, Math.min(100, stats.generosity.communityAverage * 10))}%`,
                      }"
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- HOOFDSTUK 3: BEER BUDDY (Overlapping Dual Avatars) -->
            <div
              v-else-if="activeSlide === 'beer-buddy' && stats.beerBuddy"
              class="text-center space-y-5 max-w-md mx-auto"
            >
              <div class="space-y-1 story-step-1">
                <BeerCheersIcon class="mx-auto" />
                <p class="text-xs sm:text-sm font-semibold text-base-content/75">
                  {{ storyCopy.beerBuddy.leadIn }}
                </p>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw Bierbuddy</h3>
              </div>

              <!-- Overlapping Avatars + Match Pill -->
              <div class="flex flex-col items-center gap-3 py-1 story-step-2">
                <div class="flex items-center justify-center">
                  <div
                    class="w-16 h-16 rounded-full bg-base-300 border-2 border-amber-400/60 text-amber-300 font-black text-xl flex items-center justify-center shadow-lg"
                  >
                    {{ firstName.charAt(0).toUpperCase() }}
                  </div>
                  <span
                    class="-mx-2 z-10 inline-flex items-center justify-center rounded-full bg-neutral-950 text-amber-300 border-2 border-amber-400 ring-4 ring-base-100/90 font-black text-sm tabular-nums px-3.5 py-1.5 shadow-xl"
                  >
                    <AnimatedNumber :value="stats.beerBuddy.matchPercentage" suffix="%" />
                  </span>
                  <div
                    class="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 border-2 border-amber-200/80 text-neutral-950 font-black text-xl flex items-center justify-center shadow-lg"
                  >
                    {{ stats.beerBuddy.userName.charAt(0).toUpperCase() }}
                  </div>
                </div>

                <div>
                  <h4 class="text-2xl font-black text-white">
                    {{ stats.beerBuddy.userName }}
                  </h4>
                  <p class="text-xs text-base-content/70 mt-0.5">
                    {{ stats.beerBuddy.sharedBeersCount }} bieren samen · gem. verschil
                    <strong class="text-warning"
                      >{{ formatScore(stats.beerBuddy.averageScoreDiff) }} pt</strong
                    >
                  </p>
                </div>
              </div>

              <router-link
                v-if="stats.beerBuddy.sharedFavoriteBeer"
                :to="`/bier/${stats.beerBuddy.sharedFavoriteBeer.beer.id}`"
                class="bg-base-200/80 hover:bg-base-200 rounded-2xl p-3.5 border border-amber-500/25 hover:border-amber-500/50 flex items-center gap-3 text-left transition-colors story-step-3"
              >
                <WrappedBeerThumb :beer="stats.beerBuddy.sharedFavoriteBeer.beer" size="sm" />
                <div class="min-w-0 flex-1 space-y-0.5">
                  <span class="text-[10px] font-black uppercase tracking-wider text-warning block">
                    🍻 Jullie gezamenlijke favoriet
                  </span>
                  <p class="text-sm font-extrabold text-white truncate">
                    {{ stats.beerBuddy.sharedFavoriteBeer.beer.name }}
                  </p>
                  <p class="text-[11px] text-base-content/70">
                    Jij:
                    <strong class="text-warning">{{
                      formatScore(stats.beerBuddy.sharedFavoriteBeer.userScore)
                    }}</strong>
                    · {{ stats.beerBuddy.userName.split(' ')[0] }}:
                    <strong class="text-white">{{
                      formatScore(stats.beerBuddy.sharedFavoriteBeer.buddyScore)
                    }}</strong>
                  </p>
                </div>
              </router-link>
            </div>

            <!-- HOOFDSTUK 3: MOST DIVISIVE (0-10 Score-Spread Bar) -->
            <div
              v-else-if="activeSlide === 'most-divisive' && stats.mostDivisive"
              class="text-center space-y-5 max-w-md mx-auto"
            >
              <div class="space-y-1 story-step-1">
                <AnimatedLightningIcon />
                <p class="text-xs sm:text-sm font-semibold text-base-content/75">
                  {{ storyCopy.mostDivisive.leadIn }}
                </p>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Meest verdeelde bier</h3>
              </div>

              <router-link
                :to="`/bier/${stats.mostDivisive.beer.id}`"
                class="block group space-y-3 story-step-2"
              >
                <WrappedBeerThumb
                  :beer="stats.mostDivisive.beer"
                  size="hero"
                  class="mx-auto ring-2 ring-indigo-400/45 shadow-2xl group-hover:scale-105 transition-transform"
                />
                <div class="space-y-0.5">
                  <h4
                    class="text-xl sm:text-2xl font-black text-white group-hover:text-amber-300 transition-colors"
                  >
                    {{ stats.mostDivisive.beer.name }}
                  </h4>
                  <p class="text-xs text-base-content/60 font-semibold">
                    {{ stats.mostDivisive.beer.brewery }}
                  </p>
                </div>
              </router-link>

              <!-- Clear Laagste vs Hoogste + 0-10 Track -->
              <div
                class="bg-base-200/80 rounded-2xl p-4 border border-base-content/10 space-y-4 story-step-3"
              >
                <div class="grid grid-cols-3 items-center gap-2 text-center">
                  <div class="bg-base-300/80 rounded-xl p-2.5 border border-error/25">
                    <span class="text-[10px] font-bold uppercase text-error/90 block">Laagste</span>
                    <span class="text-xl font-black text-white">
                      {{ formatScore(stats.mostDivisive.minScore) }}
                    </span>
                  </div>

                  <div class="flex flex-col items-center justify-center">
                    <span class="badge badge-warning badge-sm font-black text-neutral-950">
                      {{ formatScore(divisiveSpread) }} pt
                    </span>
                    <span class="text-[10px] font-bold text-base-content/60 mt-1"> verschil </span>
                  </div>

                  <div class="bg-base-300/80 rounded-xl p-2.5 border border-emerald-500/25">
                    <span class="text-[10px] font-bold uppercase text-emerald-400 block"
                      >Hoogste</span
                    >
                    <span class="text-xl font-black text-white">
                      {{ formatScore(stats.mostDivisive.maxScore) }}
                    </span>
                  </div>
                </div>

                <!-- 0-10 Track with Min, Max, and User Pins -->
                <div class="space-y-1.5 px-1">
                  <div class="relative h-2 rounded-full bg-base-300">
                    <div
                      class="absolute top-0 bottom-0 rounded-full bg-amber-400/35"
                      :style="divisiveRangeStyle"
                    ></div>
                    <!-- Min dot -->
                    <div
                      class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-error border-2 border-neutral-950"
                      :style="{
                        left: `${Math.max(3, Math.min(97, stats.mostDivisive.minScore * 10))}%`,
                      }"
                    ></div>
                    <!-- Max dot -->
                    <div
                      class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-emerald-400 border-2 border-neutral-950"
                      :style="{
                        left: `${Math.max(3, Math.min(97, stats.mostDivisive.maxScore * 10))}%`,
                      }"
                    ></div>
                    <!-- User dot -->
                    <div
                      v-if="stats.mostDivisive.userScore !== undefined"
                      class="story-pin-pop absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-4 h-4 rounded-full bg-amber-300 border-2 border-neutral-950 shadow-md shadow-amber-400/50 z-10"
                      :style="{
                        left: `${Math.max(4, Math.min(96, stats.mostDivisive.userScore * 10))}%`,
                      }"
                    ></div>
                  </div>

                  <div
                    class="flex items-center justify-between text-[10px] text-base-content/50 font-mono"
                  >
                    <span>0</span>
                    <span
                      v-if="storyCopy.mostDivisive.userPositionText"
                      class="text-amber-300 font-sans font-bold text-xs"
                    >
                      ● {{ storyCopy.mostDivisive.userPositionText }}
                    </span>
                    <span>10</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- HOOFDSTUK 3: COMMUNITY LEAST FAVORITE -->
            <div
              v-else-if="activeSlide === 'community-least' && stats.communityLeastFavorite"
              class="text-center space-y-5 max-w-md mx-auto py-2"
            >
              <div class="space-y-1 story-step-1">
                <AnimatedSkullIcon />
                <p class="text-xs sm:text-sm font-semibold text-base-content/75">
                  {{ storyCopy.communityLeast.leadIn }}
                </p>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Minst populaire bier</h3>
              </div>

              <router-link
                :to="`/bier/${stats.communityLeastFavorite.beer.id}`"
                class="block group space-y-4 py-1 story-step-2"
              >
                <WrappedBeerThumb
                  :beer="stats.communityLeastFavorite.beer"
                  size="hero"
                  class="mx-auto shadow-2xl group-hover:scale-105 transition-transform"
                />

                <div class="space-y-1">
                  <h4
                    class="text-xl sm:text-2xl font-black text-white group-hover:text-amber-300 transition-colors"
                  >
                    {{ stats.communityLeastFavorite.beer.name }}
                  </h4>
                  <p class="text-xs sm:text-sm text-base-content/60 font-semibold">
                    {{ stats.communityLeastFavorite.beer.brewery }}
                  </p>
                </div>

                <div class="flex flex-wrap items-center justify-center gap-2">
                  <span
                    class="inline-flex items-center gap-1.5 bg-base-200 px-4 py-2 rounded-2xl border border-base-content/15 text-lg font-black text-stone-200"
                  >
                    <StarIcon class="w-5 h-5 text-stone-400" />
                    {{ formatScore(stats.communityLeastFavorite.averageScore) }}
                    <span class="text-xs font-semibold text-base-content/50">
                      ({{ stats.communityLeastFavorite.totalRatings }})
                    </span>
                  </span>
                  <span
                    v-if="stats.communityLeastFavorite.userScore !== undefined"
                    class="badge badge-neutral badge-lg border border-base-content/15 text-stone-300 font-bold"
                  >
                    Jij: {{ formatScore(stats.communityLeastFavorite.userScore) }}
                  </span>
                </div>
              </router-link>

              <p class="text-xs sm:text-sm text-base-content/75 italic story-step-3">
                {{ storyCopy.communityLeast.reaction }}
              </p>
            </div>

            <!-- HOOFDSTUK 3 CLIMAX: #1 PUBLIEKSFAVORIET -->
            <div
              v-else-if="activeSlide === 'community-favorite' && stats.communityFavorite"
              class="text-center space-y-5 max-w-md mx-auto py-1"
            >
              <div class="space-y-1.5 story-step-1">
                <AnimatedTrophyIcon />
                <p class="text-xs sm:text-sm font-semibold text-amber-200/90">
                  {{ storyCopy.communityFavorite.leadIn }}
                </p>
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  De #1 Publieksfavoriet
                </span>
              </div>

              <router-link
                :to="`/bier/${stats.communityFavorite.beer.id}`"
                class="block group space-y-4 py-2 story-step-2"
              >
                <div class="relative inline-block mx-auto">
                  <div
                    class="absolute inset-0 -m-5 rounded-full bg-amber-400/25 blur-2xl pointer-events-none"
                  ></div>
                  <WrappedBeerThumb
                    :beer="stats.communityFavorite.beer"
                    size="hero"
                    class="relative mx-auto ring-4 ring-warning/70 shadow-2xl shadow-amber-500/35 group-hover:scale-105 transition-transform"
                  />
                  <div
                    class="absolute -bottom-2 -right-3 w-11 h-11 rounded-full bg-neutral-950 border-2 border-warning flex items-center justify-center shadow-lg"
                  >
                    <HedgehogIcon pose="thumbs-up" class="w-8 h-8" />
                  </div>
                </div>

                <div class="space-y-1 pt-1">
                  <h3
                    class="text-2xl sm:text-3xl font-black text-white group-hover:text-amber-300 transition-colors"
                  >
                    {{ stats.communityFavorite.beer.name }}
                  </h3>
                  <p class="text-xs sm:text-sm text-base-content/70 font-semibold">
                    {{ stats.communityFavorite.beer.brewery }} ·
                    {{ stats.communityFavorite.beer.style }}
                  </p>
                </div>

                <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                  <span
                    class="inline-flex items-center gap-1.5 bg-gradient-to-r from-amber-500/25 to-yellow-400/20 px-4 py-2 rounded-2xl border border-warning/50 text-2xl font-black text-warning shadow-lg"
                  >
                    <StarIcon class="w-5 h-5" />
                    <AnimatedNumber :value="stats.communityFavorite.averageScore" :decimals="1" />
                    <span class="text-xs font-semibold text-base-content/70">
                      ({{ stats.communityFavorite.totalRatings }} reviews)
                    </span>
                  </span>
                </div>

                <div v-if="storyCopy.communityFavorite.personalBadge" class="pt-1 story-step-3">
                  <span
                    class="badge badge-md font-black shadow-md"
                    :class="
                      isCommunityFavoriteAlsoUserTop
                        ? 'badge-warning badge-lg text-neutral-950'
                        : 'badge-neutral border border-amber-500/35 text-amber-300'
                    "
                  >
                    {{ storyCopy.communityFavorite.personalBadge }}
                  </span>
                </div>
              </router-link>
            </div>

            <!-- FINALE: SUMMARY -->
            <div v-else-if="activeSlide === 'summary'" class="text-center space-y-5">
              <div class="space-y-1 story-step-1">
                <h3 class="text-2xl sm:text-3xl font-black text-white">
                  Egel Bier Wrapped {{ stats.year }}
                </h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Deel jouw officiële terugblik met de rest van de groep!
                </p>
              </div>

              <div
                id="wrapped-summary-card"
                class="foil-shimmer bg-gradient-to-br from-neutral via-base-100 to-amber-950/80 rounded-3xl p-5 sm:p-6 max-w-md mx-auto border-2 border-amber-500/40 shadow-2xl space-y-4 text-left relative overflow-hidden story-step-2"
              >
                <div class="flex items-center justify-between border-b border-amber-500/20 pb-3.5">
                  <div>
                    <span class="text-[10px] font-black uppercase tracking-wider text-warning">
                      Officiële terugblik
                    </span>
                    <h4 class="text-lg sm:text-xl font-black text-white">
                      {{ firstName }}
                    </h4>
                  </div>
                  <div v-if="stats.topFive.length > 0" class="flex items-center -space-x-2">
                    <WrappedBeerThumb
                      v-for="(item, idx) in stats.topFive.slice(0, 3)"
                      :key="`fan-${item.beer.id}`"
                      :beer="item.beer"
                      size="sm"
                      class="ring-2 ring-amber-400/60 shadow-lg"
                      :style="{ transform: `rotate(${(idx - 1) * 8}deg)` }"
                    />
                  </div>
                  <HedgehogIcon v-else pose="toast" class="w-12 h-12" />
                </div>

                <!-- 4 Balanced Mini KPI Tiles -->
                <div class="grid grid-cols-4 gap-2 text-center">
                  <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
                    <span class="text-sm sm:text-base font-black text-warning block leading-tight">
                      {{ stats.reviewedBeers }}/{{ stats.totalBeers }}
                    </span>
                    <span class="text-[9px] uppercase font-bold text-base-content/60">Bieren</span>
                  </div>
                  <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
                    <span
                      class="text-sm sm:text-base font-black text-amber-400 block leading-tight"
                    >
                      {{ stats.hasReviews ? formatScore(stats.averageScore) : '—' }}
                    </span>
                    <span class="text-[9px] uppercase font-bold text-base-content/60">Gem.</span>
                  </div>
                  <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
                    <span
                      class="text-sm sm:text-base font-black text-emerald-400 block leading-tight"
                    >
                      {{ stats.sameDayCount }}
                    </span>
                    <span class="text-[9px] uppercase font-bold text-base-content/60">Op tijd</span>
                  </div>
                  <div class="bg-base-200/80 rounded-xl py-2 px-1 border border-base-content/10">
                    <span
                      class="text-sm sm:text-base font-black text-orange-400 block leading-tight"
                    >
                      {{ stats.longestSameDayStreak }} dg
                    </span>
                    <span class="text-[9px] uppercase font-bold text-base-content/60">Streak</span>
                  </div>
                </div>

                <div class="space-y-3 text-xs sm:text-sm font-bold text-base-content/90">
                  <router-link
                    v-if="stats.topFive[0]"
                    :to="`/bier/${stats.topFive[0].beer.id}`"
                    class="bg-base-200/85 hover:bg-base-200 rounded-2xl p-3 border border-amber-500/30 flex items-center gap-3 transition-colors"
                  >
                    <WrappedBeerThumb :beer="stats.topFive[0].beer" size="sm" />
                    <div class="min-w-0 flex-1">
                      <span
                        class="inline-flex items-center gap-1 text-[10px] uppercase text-warning font-black"
                      >
                        <AnimatedCrownIcon />
                        Jouw #1 Bier
                      </span>
                      <span class="text-sm font-black text-white truncate block">
                        {{ stats.topFive[0].beer.name }}
                      </span>
                    </div>
                    <span class="badge badge-warning badge-sm font-black text-neutral-950 shrink-0">
                      {{ formatScore(stats.topFive[0].userScore) }}
                    </span>
                  </router-link>

                  <div
                    v-if="stats.soulColour || stats.beerAge || stats.beerBuddy"
                    class="grid gap-2 text-xs"
                    :class="summaryHighlightsGridClass"
                  >
                    <div
                      v-if="stats.soulColour"
                      class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
                    >
                      <span class="text-[10px] uppercase text-base-content/60 block"
                        >Zielkleur</span
                      >
                      <span
                        class="font-black text-white inline-flex items-center gap-1.5 max-w-full"
                      >
                        <span
                          class="w-2.5 h-2.5 rounded-full border border-white/40 shrink-0"
                          :style="{ backgroundColor: stats.soulColour.hex }"
                        ></span>
                        <span class="truncate">{{ stats.soulColour.colourName }}</span>
                      </span>
                    </div>

                    <div
                      v-if="stats.beerAge"
                      class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
                    >
                      <span class="text-[10px] uppercase text-base-content/60 block"
                        >Bierleeftijd</span
                      >
                      <span class="font-black text-white"> {{ stats.beerAge.age }} bierjaar </span>
                    </div>

                    <div
                      v-if="stats.beerBuddy"
                      class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
                      :class="stats.soulColour && stats.beerAge ? 'col-span-2' : ''"
                    >
                      <span class="text-[10px] uppercase text-base-content/60 block"
                        >Bierbuddy</span
                      >
                      <span class="font-black text-warning truncate block">
                        {{ stats.beerBuddy.userName.split(' ')[0] }} ({{
                          stats.beerBuddy.matchPercentage
                        }}%)
                      </span>
                    </div>
                  </div>

                  <div
                    class="bg-amber-500/10 rounded-xl p-3 border border-amber-500/30 text-center"
                  >
                    <p class="text-amber-200 font-extrabold text-xs sm:text-sm">
                      {{ verdictText }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-center gap-2 pt-1 story-step-3">
                <button
                  type="button"
                  :disabled="isSharing"
                  class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950 px-5 shadow-lg shadow-warning/20"
                  @click="emit('share')"
                >
                  <span v-if="isSharing" class="loading loading-spinner loading-xs mr-1"></span>
                  <ShareIcon v-else class="w-4 h-4 mr-1.5" />
                  {{ isSharing ? 'Afbeelding maken…' : shareFeedback || 'Deel jouw Wrapped' }}
                </button>

                <button
                  type="button"
                  class="btn btn-ghost btn-sm rounded-xl font-bold border border-base-content/15"
                  @click="emit('copy-text')"
                >
                  <ClipboardDocumentIcon class="w-4 h-4 mr-1" />
                  Kopieer tekst
                </button>

                <button
                  type="button"
                  class="btn btn-ghost btn-sm rounded-xl font-bold border border-base-content/15"
                  @click="goToSlide(0)"
                >
                  <ArrowPathIcon class="w-4 h-4 mr-1" />
                  Opnieuw bekijken
                </button>
              </div>
            </div>
          </div>
        </transition>
      </div>

      <!-- Bottom Navigation Controls -->
      <div
        class="relative z-10 flex items-center justify-between pt-4 border-t border-base-content/10 mt-4"
      >
        <button
          type="button"
          :disabled="currentSlide === 0"
          class="btn btn-sm btn-ghost rounded-xl text-base-content/80 hover:text-white disabled:opacity-30"
          aria-label="Vorige kaart"
          @click="prevSlide"
        >
          <ChevronLeftIcon class="w-5 h-5 mr-1" />
          Vorige
        </button>

        <div class="hidden sm:flex items-center gap-1">
          <span
            v-for="(slideId, idx) in visibleSlides"
            :key="slideId"
            class="h-1.5 rounded-full transition-all"
            :class="idx === currentSlide ? 'bg-warning w-3' : 'bg-base-content/30 w-1.5'"
          ></span>
        </div>

        <button
          v-if="currentSlide < visibleSlides.length - 1"
          type="button"
          class="btn btn-sm btn-primary rounded-xl font-black text-neutral-950 px-4"
          aria-label="Volgende kaart"
          @click="nextSlide"
        >
          Volgende
          <ChevronRightIcon class="w-5 h-5 ml-1" />
        </button>
        <router-link
          v-else
          to="/"
          class="btn btn-sm btn-warning rounded-xl font-black text-neutral-950 px-4"
        >
          Kalender
          <ChevronRightIcon class="w-4 h-4 ml-1" />
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import type { WrappedStats, BeerAgeVibe } from '@/types';
import { formatScore } from '@/services/wrapped';
import { buildWrappedStoryCopy } from '@/services/wrappedStory';
import { convertEbcToHex } from '@/services/ebcColor';
import { StarIcon } from '@heroicons/vue/24/solid';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ShareIcon,
  ClipboardDocumentIcon,
  ArrowPathIcon,
} from '@heroicons/vue/24/outline';
import HedgehogIcon from '@/components/HedgehogIcon.vue';
import WrappedBeerThumb from './WrappedBeerThumb.vue';
import BeerBubblesBackdrop from './animations/BeerBubblesBackdrop.vue';
import BeerPourFill from './animations/BeerPourFill.vue';
import BeerCapPopIcon from './animations/BeerCapPopIcon.vue';
import BeerCheersIcon from './animations/BeerCheersIcon.vue';
import AnimatedNumber from './animations/AnimatedNumber.vue';
import GoldenRaysBackdrop from './animations/GoldenRaysBackdrop.vue';
import HopMaltBackdrop from './animations/HopMaltBackdrop.vue';
import AdventDoorsBackdrop from './animations/AdventDoorsBackdrop.vue';
import DivisiveSplitBackdrop from './animations/DivisiveSplitBackdrop.vue';
import BeerPhotoBackdrop from './animations/BeerPhotoBackdrop.vue';
import BeerColorGlass from './animations/BeerColorGlass.vue';
import AdventStreakHeatmap from './animations/AdventStreakHeatmap.vue';
import BeerClockIcon from './animations/BeerClockIcon.vue';
import AnimatedScaleIcon from './animations/AnimatedScaleIcon.vue';
import AnimatedFlameIcon from './animations/AnimatedFlameIcon.vue';
import AnimatedLightningIcon from './animations/AnimatedLightningIcon.vue';
import AnimatedTrophyIcon from './animations/AnimatedTrophyIcon.vue';
import AnimatedSpeedIcon from './animations/AnimatedSpeedIcon.vue';
import AnimatedCrownIcon from './animations/AnimatedCrownIcon.vue';
import AnimatedSkullIcon from './animations/AnimatedSkullIcon.vue';

type SlideId =
  | 'intro'
  | 'chapter-taste'
  | 'act-taste'
  | 'top-five'
  | 'lowest-rated'
  | 'tasting-profile'
  | 'soul-colour'
  | 'beer-age'
  | 'chapter-journey'
  | 'advent-streak'
  | 'daily-pace'
  | 'earliest-beer'
  | 'punctuality'
  | 'chapter-group'
  | 'generosity'
  | 'beer-buddy'
  | 'most-divisive'
  | 'community-least'
  | 'community-favorite'
  | 'summary';

const props = defineProps<{
  stats: WrappedStats;
  userName?: string;
  verdictText: string;
  shareFeedback: string;
  isSharing?: boolean;
  initialSlide?: string;
}>();

const emit = defineEmits<{
  share: [];
  'copy-text': [];
  confetti: [];
  'slide-change': [slideId: SlideId];
}>();

const currentSlide = ref(0);
const slideDirection = ref<'next' | 'prev'>('next');

const firstName = computed(() => props.userName?.split(' ')[0] || 'Proever');
const storyCopy = computed(() => buildWrappedStoryCopy(props.stats, firstName.value));

const visibleSlides = computed<SlideId[]>(() => {
  const s = props.stats;
  const list: SlideId[] = ['intro'];

  // Hoofdstuk 1: Jouw Smaak (opens with chapter card + critical-taste verdict)
  const tasteSlides: SlideId[] = [];
  if (s.hasReviews) tasteSlides.push('act-taste');
  if (s.topFive.length > 0) tasteSlides.push('top-five');
  if (s.lowestRated) tasteSlides.push('lowest-rated');
  if (s.tastingProfile.topTags.length > 0) tasteSlides.push('tasting-profile');
  if (s.soulColour) tasteSlides.push('soul-colour');
  if (s.beerAge) tasteSlides.push('beer-age');
  if (tasteSlides.length > 0) {
    list.push('chapter-taste', ...tasteSlides);
  }

  // Hoofdstuk 2: Jouw Reis
  const journeySlides: SlideId[] = [];
  if (s.hasReviews) journeySlides.push('advent-streak');
  if (s.dailyPace) journeySlides.push('daily-pace');
  if (s.earliestBeer) journeySlides.push('earliest-beer');
  if (s.punctuality.classification !== 'insufficient_data') journeySlides.push('punctuality');
  if (journeySlides.length > 0) {
    list.push('chapter-journey', ...journeySlides);
  }

  // Hoofdstuk 3: Jij & De Groep (climaxing with #1 Publieksfavoriet)
  const groupSlides: SlideId[] = [];
  if (s.generosity.classification !== 'no_data') groupSlides.push('generosity');
  if (s.beerBuddy) groupSlides.push('beer-buddy');
  if (s.mostDivisive) groupSlides.push('most-divisive');
  if (s.communityLeastFavorite) groupSlides.push('community-least');
  if (s.communityFavorite) groupSlides.push('community-favorite');
  if (groupSlides.length > 0) {
    list.push('chapter-group', ...groupSlides);
  }

  // Finale
  list.push('summary');
  return list;
});

watch(
  () => visibleSlides.value,
  (slides) => {
    if (currentSlide.value >= slides.length) {
      currentSlide.value = Math.max(0, slides.length - 1);
    }
  },
);

watch(
  () => props.initialSlide,
  (target) => {
    if (!target) return;
    const idx = visibleSlides.value.indexOf(target as SlideId);
    if (idx !== -1 && idx !== currentSlide.value) {
      currentSlide.value = idx;
    }
  },
  { immediate: true },
);

const activeSlide = computed<SlideId>(() => visibleSlides.value[currentSlide.value] ?? 'intro');

const activeChapter = computed<{ label: string; dotClass: string } | null>(() => {
  const slide = activeSlide.value;
  if (slide === 'intro') return null;
  if (
    slide === 'chapter-taste' ||
    slide === 'act-taste' ||
    slide === 'top-five' ||
    slide === 'lowest-rated' ||
    slide === 'tasting-profile' ||
    slide === 'soul-colour' ||
    slide === 'beer-age'
  ) {
    return { label: 'Hoofdstuk 1 · Jouw Smaak', dotClass: 'bg-amber-400' };
  }
  if (
    slide === 'chapter-journey' ||
    slide === 'advent-streak' ||
    slide === 'daily-pace' ||
    slide === 'earliest-beer' ||
    slide === 'punctuality'
  ) {
    return { label: 'Hoofdstuk 2 · Jouw Reis', dotClass: 'bg-emerald-400' };
  }
  if (
    slide === 'chapter-group' ||
    slide === 'generosity' ||
    slide === 'beer-buddy' ||
    slide === 'most-divisive' ||
    slide === 'community-least' ||
    slide === 'community-favorite'
  ) {
    return { label: 'Hoofdstuk 3 · Jij & De Groep', dotClass: 'bg-indigo-400' };
  }
  return { label: 'Finale · Samenvatting', dotClass: 'bg-warning' };
});

const isCommunityFavoriteAlsoUserTop = computed(
  () =>
    Boolean(props.stats.communityFavorite) &&
    props.stats.topFive[0]?.beer.id === props.stats.communityFavorite?.beer.id,
);

const onTimePercentage = computed(() => {
  if (props.stats.totalBeers <= 0) return 0;
  return Math.round((props.stats.sameDayCount / props.stats.totalBeers) * 100);
});

const ebcSpectrumGradient = `linear-gradient(to right, ${[4, 10, 20, 32, 48, 75, 120]
  .map((ebc) => `${convertEbcToHex(ebc)} ${Math.round(Math.pow(ebc / 120, 0.65) * 100)}%`)
  .join(', ')})`;

const soulColourGlowStyle = computed(() => {
  if (activeSlide.value !== 'soul-colour' || !props.stats.soulColour) {
    return undefined;
  }
  return {
    backgroundColor: props.stats.soulColour.hex,
    opacity: 0.24,
  };
});

const summaryHighlightsGridClass = computed(() => {
  const count = [props.stats.soulColour, props.stats.beerAge, props.stats.beerBuddy].filter(
    Boolean,
  ).length;
  return count >= 2 ? 'grid-cols-2' : 'grid-cols-1';
});

const beerAgeSpectrumPercent = computed(() => {
  const vibe = props.stats.beerAge?.dominantVibe;
  if (vibe === 'modern') return 18;
  if (vibe === 'classic') return 82;
  return 50;
});

const divisiveSpread = computed(() => {
  const d = props.stats.mostDivisive;
  if (!d) return 0;
  return Math.max(0, d.maxScore - d.minScore);
});

const divisiveRangeStyle = computed(() => {
  const d = props.stats.mostDivisive;
  if (!d) return { left: '0%', width: '0%' };
  const left = Math.max(0, Math.min(100, d.minScore * 10));
  const right = Math.max(left, Math.min(100, d.maxScore * 10));
  return {
    left: `${left}%`,
    width: `${Math.max(4, right - left)}%`,
  };
});

const bubbleIntensity = computed<'calm' | 'lively'>(() => {
  if (
    activeSlide.value === 'intro' ||
    activeSlide.value === 'act-taste' ||
    activeSlide.value === 'top-five' ||
    activeSlide.value === 'community-favorite' ||
    activeSlide.value === 'summary'
  ) {
    return 'lively';
  }
  return 'calm';
});

const bubbleTone = computed<'amber' | 'emerald' | 'rose' | 'indigo'>(() => {
  if (activeSlide.value === 'lowest-rated' || activeSlide.value === 'community-least') {
    return 'rose';
  }
  if (
    activeSlide.value === 'chapter-journey' ||
    activeSlide.value === 'advent-streak' ||
    activeSlide.value === 'daily-pace'
  ) {
    return 'emerald';
  }
  if (
    activeSlide.value === 'chapter-group' ||
    activeSlide.value === 'beer-buddy' ||
    activeSlide.value === 'most-divisive'
  ) {
    return 'indigo';
  }
  return 'amber';
});

const spotlightBeer = computed(() => {
  if (activeSlide.value === 'lowest-rated') return props.stats.lowestRated?.beer ?? null;
  if (activeSlide.value === 'most-divisive') return props.stats.mostDivisive?.beer ?? null;
  if (activeSlide.value === 'community-least') {
    return props.stats.communityLeastFavorite?.beer ?? null;
  }
  if (activeSlide.value === 'community-favorite') {
    return props.stats.communityFavorite?.beer ?? null;
  }
  return null;
});

const peakDayBeers = computed(() => {
  const peak = props.stats.dailyPace?.peakDays[0];
  if (!peak || peak.beers.length < 2) return [];
  return peak.beers.slice(0, 5);
});

const showGoldenRays = computed(
  () =>
    activeSlide.value === 'intro' ||
    activeSlide.value === 'top-five' ||
    activeSlide.value === 'community-favorite',
);

const showHopMalt = computed(
  () =>
    activeSlide.value === 'chapter-taste' ||
    activeSlide.value === 'tasting-profile' ||
    activeSlide.value === 'soul-colour' ||
    activeSlide.value === 'beer-age',
);

const showAdventDoors = computed(
  () => activeSlide.value === 'chapter-journey' || activeSlide.value === 'advent-streak',
);

const pourFillPercent = computed<number | null>(() => {
  if (activeSlide.value === 'act-taste') {
    return Math.round(props.stats.averageScore * 10);
  }
  if (activeSlide.value === 'community-favorite') {
    return 86;
  }
  return null;
});

const ambientGlowTopClass = computed(() => {
  if (activeSlide.value === 'lowest-rated' || activeSlide.value === 'community-least') {
    return 'bg-error/15';
  }
  if (
    activeSlide.value === 'chapter-journey' ||
    activeSlide.value === 'advent-streak' ||
    activeSlide.value === 'daily-pace'
  ) {
    return 'bg-emerald-500/15';
  }
  if (
    activeSlide.value === 'chapter-group' ||
    activeSlide.value === 'beer-buddy' ||
    activeSlide.value === 'most-divisive'
  ) {
    return 'bg-indigo-500/15';
  }
  if (activeSlide.value === 'community-favorite') {
    return 'bg-amber-400/25';
  }
  return 'bg-amber-500/15';
});

const ambientGlowBottomClass = computed(() => {
  if (activeSlide.value === 'lowest-rated' || activeSlide.value === 'community-least') {
    return 'bg-rose-800/15';
  }
  if (
    activeSlide.value === 'chapter-group' ||
    activeSlide.value === 'beer-buddy' ||
    activeSlide.value === 'most-divisive'
  ) {
    return 'bg-indigo-700/15';
  }
  return 'bg-amber-700/15';
});

function formatBeerAgeVibe(vibe: BeerAgeVibe): string {
  if (vibe === 'classic') return 'Klassiek';
  if (vibe === 'modern') return 'Modern craft';
  return 'Gebalanceerd';
}

function formatScoreComparison(diff: number): string {
  if (Math.abs(diff) < 0.1) {
    return 'Gelijk aan het groepsgemiddelde';
  }
  if (diff > 0) {
    return `+${formatScore(diff)} pt boven gemiddelde`;
  }
  return `${formatScore(diff)} pt onder gemiddelde`;
}

function goToSlide(index: number) {
  if (index < 0 || index >= visibleSlides.value.length) return;
  slideDirection.value = index >= currentSlide.value ? 'next' : 'prev';
  currentSlide.value = index;
  const targetSlide = visibleSlides.value[index];
  if (targetSlide) {
    emit('slide-change', targetSlide);
  }
  if (targetSlide === 'community-favorite' || targetSlide === 'summary') {
    emit('confetti');
  }
}

function nextSlide() {
  if (currentSlide.value < visibleSlides.value.length - 1) {
    goToSlide(currentSlide.value + 1);
  }
}

function prevSlide() {
  if (currentSlide.value > 0) {
    goToSlide(currentSlide.value - 1);
  }
}

// Touch swipe handling
let touchStartX = 0;
let touchStartY = 0;

function handleTouchStart(event: TouchEvent) {
  const touch = event.changedTouches[0];
  if (!touch) return;
  touchStartX = touch.clientX;
  touchStartY = touch.clientY;
}

function handleTouchEnd(event: TouchEvent) {
  const touch = event.changedTouches[0];
  if (!touch) return;
  const dx = touch.clientX - touchStartX;
  const dy = touch.clientY - touchStartY;

  if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
    if (dx < 0) {
      nextSlide();
    } else {
      prevSlide();
    }
  }
}

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('button, a, input, textarea, select, [role="button"]'));
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'ArrowRight') {
    nextSlide();
  } else if (e.key === 'ArrowLeft') {
    prevSlide();
  } else if (e.key === ' ' && !isInteractiveTarget(e.target)) {
    e.preventDefault();
    nextSlide();
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});

defineExpose({ goToSlide, nextSlide, prevSlide, visibleSlides, currentSlide });
</script>

<style scoped>
.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.slide-next-enter-from {
  opacity: 0;
  transform: translateX(16px);
}

.slide-next-leave-to {
  opacity: 0;
  transform: translateX(-16px);
}

.slide-prev-enter-from {
  opacity: 0;
  transform: translateX(-16px);
}

.slide-prev-leave-to {
  opacity: 0;
  transform: translateX(16px);
}

@keyframes story-rise {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.story-step-1 {
  animation: story-rise 0.32s ease-out both;
}

.story-step-2 {
  animation: story-rise 0.36s ease-out 0.1s both;
}

.story-step-3 {
  animation: story-rise 0.36s ease-out 0.2s both;
}

@keyframes bar-grow {
  from {
    transform: scaleX(0);
  }
  to {
    transform: scaleX(1);
  }
}

.story-bar-fill {
  transform-origin: left center;
  animation: bar-grow 0.65s cubic-bezier(0.22, 1, 0.36, 1) 0.18s both;
}

@keyframes pin-pop {
  from {
    opacity: 0;
    scale: 0.35;
  }
  to {
    opacity: 1;
    scale: 1;
  }
}

.story-pin-pop {
  animation: pin-pop 0.45s cubic-bezier(0.34, 1.56, 0.64, 1) 0.25s both;
}

.dawn-arc-glow {
  background: radial-gradient(
    ellipse 70% 60% at 50% 100%,
    rgba(251, 191, 36, 0.28) 0%,
    rgba(245, 158, 11, 0.12) 45%,
    transparent 75%
  );
  animation: dawn-rise 1.2s ease-out both;
}

@keyframes dawn-rise {
  from {
    opacity: 0;
    transform: translateY(40px) scale(0.92);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.foil-shimmer::after {
  content: '';
  position: absolute;
  inset: -40% -80%;
  background: linear-gradient(
    115deg,
    transparent 42%,
    rgba(254, 243, 199, 0.16) 50%,
    transparent 58%
  );
  transform: translateX(-100%);
  animation: foil-sweep 6s ease-in-out 1.2s infinite;
  pointer-events: none;
}

@keyframes foil-sweep {
  0%,
  72% {
    transform: translateX(-100%);
  }
  100% {
    transform: translateX(100%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .slide-next-enter-active,
  .slide-next-leave-active,
  .slide-prev-enter-active,
  .slide-prev-leave-active {
    transition: none;
  }

  .story-step-1,
  .story-step-2,
  .story-step-3,
  .story-bar-fill,
  .story-pin-pop,
  .dawn-arc-glow {
    animation: none;
  }

  .foil-shimmer::after {
    animation: none;
    display: none;
  }
}
</style>
