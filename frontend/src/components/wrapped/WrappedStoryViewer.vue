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
      class="relative rounded-3xl overflow-hidden glass-panel border border-amber-500/30 shadow-2xl min-h-[470px] sm:min-h-[560px] flex flex-col justify-between p-5 sm:p-8 touch-pan-y"
      @touchstart.passive="handleTouchStart"
      @touchend.passive="handleTouchEnd"
    >
      <!-- Ambient Mood Glow -->
      <div
        class="absolute -top-24 -right-24 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500"
        :class="ambientGlowTopClass"
      ></div>
      <div
        class="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-colors duration-500"
        :class="ambientGlowBottomClass"
      ></div>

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
            <!-- ACT 1: INTRO -->
            <div v-if="activeSlide === 'intro'" class="text-center space-y-6 py-4">
              <div class="relative inline-block mx-auto">
                <div
                  class="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 text-neutral-950 flex items-center justify-center shadow-2xl shadow-amber-500/40"
                >
                  <HedgehogIcon pose="toast" class="w-20 h-20 sm:w-24 sm:h-24" />
                </div>
              </div>

              <div class="space-y-2">
                <h2 class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                  Egel Bier Wrapped
                  <span
                    class="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500"
                  >
                    {{ stats.year }}
                  </span>
                </h2>
              </div>

              <div
                class="bg-base-200/70 backdrop-blur rounded-2xl p-4 max-w-sm mx-auto border border-base-content/10"
              >
                <p class="text-xs sm:text-sm text-base-content/80">
                  Hallo <strong class="text-white">{{ firstName }}</strong
                  >! Laten we ontdekken hoe jouw adventsavontuur eruitzag.
                </p>
              </div>

              <div class="pt-1">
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

            <!-- ACT 1: OVERVIEW NUMBERS -->
            <div v-else-if="activeSlide === 'overview'" class="space-y-5">
              <div class="text-center space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Overzicht
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw advent in cijfers</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Jouw persoonlijke proefstatistieken van de adventbox.
                </p>
              </div>

              <div class="grid grid-cols-2 gap-3 sm:gap-4 max-w-md mx-auto pt-2">
                <div
                  class="bg-base-200/80 rounded-2xl p-4 text-center border border-base-content/10"
                >
                  <span class="text-3xl sm:text-4xl font-black text-warning block">
                    {{ stats.reviewedBeers }}
                    <span class="text-sm text-base-content/50 font-normal"
                      >/ {{ stats.totalBeers }}</span
                    >
                  </span>
                  <span class="text-xs font-bold text-base-content/80 mt-1 block"
                    >Bieren beoordeeld</span
                  >
                </div>

                <div
                  class="bg-base-200/80 rounded-2xl p-4 text-center border border-base-content/10"
                >
                  <span class="text-3xl sm:text-4xl font-black text-amber-400 block">
                    {{ stats.hasReviews ? formatScore(stats.averageScore) : '—' }}
                  </span>
                  <span class="text-xs font-bold text-base-content/80 mt-1 block"
                    >Gemiddelde score</span
                  >
                </div>

                <div
                  class="bg-base-200/80 rounded-2xl p-4 text-center border border-base-content/10"
                >
                  <span class="text-3xl sm:text-4xl font-black text-emerald-400 block">
                    {{ stats.sameDayCount }}
                  </span>
                  <span class="text-xs font-bold text-base-content/80 mt-1 block"
                    >Op de adventdag</span
                  >
                </div>

                <div
                  class="bg-base-200/80 rounded-2xl p-4 text-center border border-base-content/10"
                >
                  <span class="text-3xl sm:text-4xl font-black text-orange-400 block">
                    {{ stats.longestSameDayStreak }}
                    <span class="text-xs font-normal text-base-content/60">dg</span>
                  </span>
                  <span class="text-xs font-bold text-base-content/80 mt-1 block"
                    >Langste streak</span
                  >
                </div>
              </div>

              <p
                v-if="stats.reviewedBeers < stats.totalBeers"
                class="text-[11px] text-center text-base-content/50 italic"
              >
                Je hebt {{ stats.reviewedBeers }} van de {{ stats.totalBeers }} bieren beoordeeld.
              </p>
            </div>

            <!-- ACT 1: ADVENT STREAK -->
            <div v-else-if="activeSlide === 'advent-streak'" class="text-center space-y-5">
              <div class="space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Discipline
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Advent streak 🔥</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Bieren geproefd op de ontgrendeldag.
                </p>
              </div>

              <div
                v-if="stats.isWareAdventist"
                class="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 text-neutral-950 rounded-3xl p-6 sm:p-8 max-w-md mx-auto shadow-2xl space-y-3"
              >
                <HedgehogIcon pose="thumbs-up" class="w-16 h-16 mx-auto" />
                <h4 class="text-2xl font-black tracking-tight uppercase">Ware Adventist</h4>
                <p class="text-sm font-bold leading-relaxed">
                  Wauw! Je proefde alle {{ stats.totalBeers }} bieren op hun eigen Adventdag. Een
                  legendarische prestatie!
                </p>
              </div>

              <div
                v-else
                class="bg-base-200/90 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-emerald-500/30 shadow-xl space-y-4"
              >
                <div
                  class="w-16 h-16 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center text-4xl mx-auto"
                >
                  🔥
                </div>

                <div class="grid grid-cols-2 gap-3 pt-2">
                  <div class="bg-base-300 rounded-2xl p-4 text-center">
                    <span class="text-3xl font-black text-white block">
                      {{ stats.sameDayCount }}
                      <span class="text-sm text-base-content/50">/ {{ stats.totalBeers }}</span>
                    </span>
                    <span class="text-xs font-bold text-base-content/70 mt-1 block"
                      >Op tijd geproefd</span
                    >
                  </div>

                  <div class="bg-base-300 rounded-2xl p-4 text-center">
                    <span class="text-3xl font-black text-orange-400 block">
                      {{ stats.longestSameDayStreak }}
                    </span>
                    <span class="text-xs font-bold text-base-content/70 mt-1 block"
                      >Dagen streak</span
                    >
                  </div>
                </div>

                <p class="text-xs text-base-content/70 italic">
                  {{
                    stats.longestSameDayStreak >= 7
                      ? 'Een ijzersterke reeks van opeenvolgende proefdagen!'
                      : 'Ieder bier op zijn eigen moment geproefd en gewaardeerd.'
                  }}
                </p>
              </div>
            </div>

            <!-- ACT 1: DAILY PACE -->
            <div v-else-if="activeSlide === 'daily-pace' && stats.dailyPace" class="space-y-5">
              <div class="text-center space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Proeftempo
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Biertjes op één dag 🍻</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  De dag(en) waarop de kurken en kroonkurken extra hard vlogen.
                </p>
              </div>

              <div class="space-y-4 max-w-md mx-auto">
                <div
                  class="bg-gradient-to-br from-amber-500/20 via-base-200 to-base-200 rounded-3xl p-5 sm:p-6 text-center border border-amber-500/35 shadow-xl space-y-2"
                >
                  <span class="text-5xl sm:text-6xl font-black text-warning leading-none block">
                    {{ stats.dailyPace.maxBeersInOneDay }}
                  </span>
                  <h4 class="text-base sm:text-lg font-black text-white">
                    {{
                      stats.dailyPace.maxBeersInOneDay === 1
                        ? 'Maximaal 1 biertje per dag'
                        : `Bieren op jouw topdag${stats.dailyPace.peakDays.length > 1 ? 'en' : ''}`
                    }}
                  </h4>
                  <p class="text-xs text-base-content/75">
                    {{
                      stats.dailyPace.maxBeersInOneDay === 1
                        ? 'Keurig gedoseerd: geen enkele inhaalslag nodig gehad!'
                        : `Gemiddeld ${formatScore(stats.dailyPace.averagePerActiveDay)} bieren per proefdag (${stats.dailyPace.activeDays} proefdagen).`
                    }}
                  </p>
                </div>

                <div
                  v-if="stats.dailyPace.multiBeerDays.length > 0"
                  class="bg-base-200/80 rounded-2xl p-4 border border-base-content/10 space-y-3"
                >
                  <span
                    class="text-xs font-black uppercase tracking-wider text-base-content/70 block"
                  >
                    Jouw drukste proefdagen
                  </span>

                  <div
                    v-for="day in stats.dailyPace.multiBeerDays.slice(0, 4)"
                    :key="day.dateKey"
                    class="bg-base-300/70 rounded-xl p-3 border border-base-content/10 space-y-1.5"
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
            </div>

            <!-- ACT 1: EARLIEST BEER -->
            <div
              v-else-if="activeSlide === 'earliest-beer' && stats.earliestBeer"
              class="text-center space-y-5"
            >
              <div class="space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Vroege dorst
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">
                  Vroegste biertje opengetrokken ⏰
                </h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Het vroegste tijdstip op de dag waarop jij een bier beoordeelde.
                </p>
              </div>

              <div
                class="bg-gradient-to-br from-amber-500/15 via-base-200 to-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/35 shadow-xl space-y-4"
              >
                <span class="badge badge-warning badge-outline font-black text-xs px-3 py-2">
                  {{ stats.earliestBeer.label }}
                </span>

                <div class="space-y-1">
                  <span
                    class="text-5xl sm:text-6xl font-black font-mono text-warning tracking-tight block"
                  >
                    {{ stats.earliestBeer.formattedTime }}
                  </span>
                  <span class="text-xs text-base-content/60 font-semibold block">
                    op {{ stats.earliestBeer.formattedDate }}
                  </span>
                </div>

                <router-link
                  :to="`/bier/${stats.earliestBeer.beer.id}`"
                  class="bg-base-300/80 hover:bg-base-300 rounded-2xl p-3 border border-base-content/10 hover:border-amber-500/40 flex items-center gap-3 text-left transition-colors"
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

                <p class="text-xs sm:text-sm text-base-content/80 italic">
                  {{ stats.earliestBeer.subtitle }}
                </p>
              </div>
            </div>

            <!-- ACT 1: PUNCTUALITY -->
            <div v-else-if="activeSlide === 'punctuality'" class="space-y-5">
              <div class="text-center space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Timing & Snelheid
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Punctualiteit 🏎️</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Hoe snel reviewde jij vergeleken met andere proevers?
                </p>
              </div>

              <div class="space-y-4 max-w-md mx-auto">
                <div
                  class="rounded-3xl p-6 text-center border shadow-xl space-y-2"
                  :class="
                    stats.punctuality.classification === 'early'
                      ? 'bg-gradient-to-br from-amber-500/20 via-base-200 to-base-200 border-amber-500/40'
                      : 'bg-gradient-to-br from-blue-500/20 via-base-200 to-base-200 border-blue-500/30'
                  "
                >
                  <span class="text-3xl sm:text-4xl block">
                    {{ stats.punctuality.classification === 'early' ? '🏎️' : '🐌' }}
                  </span>
                  <h4 class="text-xl font-black text-white">
                    {{
                      stats.punctuality.classification === 'early'
                        ? 'Jij was een vroege vogel!'
                        : 'Jij nam rustig de tijd'
                    }}
                  </h4>
                  <p class="text-xs sm:text-sm text-base-content/90 leading-relaxed">
                    Je beoordeelde bieren gemiddeld
                    <strong class="text-warning font-black">{{
                      stats.punctuality.formattedDuration
                    }}</strong>
                    {{ stats.punctuality.classification === 'early' ? 'eerder' : 'later' }}
                    dan de andere proevers.
                  </p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
            </div>

            <!-- ACT 2: TASTING PROFILE -->
            <div v-else-if="activeSlide === 'tasting-profile'" class="space-y-5">
              <div class="text-center space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Smaakpapillen
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw smaakprofiel</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Gebaseerd op jouw ingevulde smaaknotities en aroma-tags.
                </p>
              </div>

              <div class="space-y-4 max-w-md mx-auto">
                <div
                  v-if="stats.tastingProfile.mostUsedTag"
                  class="bg-gradient-to-r from-amber-500/20 via-base-200 to-base-200 rounded-2xl p-4 border border-amber-500/30 flex items-center justify-between gap-3"
                >
                  <div class="flex items-center gap-3 min-w-0">
                    <HedgehogIcon pose="tasting" class="w-11 h-11 shrink-0" />
                    <div class="min-w-0">
                      <span class="text-[10px] font-black uppercase tracking-wider text-warning">
                        Meest genoemde smaakprofiel
                      </span>
                      <h4 class="text-lg font-black text-white mt-0.5 truncate">
                        {{ stats.tastingProfile.mostUsedTag.tag }}
                      </h4>
                    </div>
                  </div>
                  <span class="badge badge-warning font-black text-neutral-950 shrink-0">
                    {{ stats.tastingProfile.mostUsedTag.count }}x gekozen
                  </span>
                </div>

                <div class="bg-base-200/80 rounded-2xl p-4 border border-base-content/10 space-y-3">
                  <span
                    class="text-xs font-black uppercase tracking-wider text-base-content/70 block"
                  >
                    Jouw top aroma's
                  </span>
                  <div
                    v-for="item in stats.tastingProfile.topTags"
                    :key="item.tag"
                    class="space-y-1"
                  >
                    <div class="flex justify-between text-xs font-bold text-base-content/90">
                      <span>{{ item.tag }}</span>
                      <span class="text-warning"
                        >{{ item.count }} bieren ({{ item.percentage }}%)</span
                      >
                    </div>
                    <progress
                      class="progress progress-warning w-full"
                      :value="item.percentage"
                      max="100"
                    ></progress>
                  </div>
                </div>

                <div
                  v-if="stats.tastingProfile.topCombination"
                  class="bg-base-200/80 rounded-2xl p-3.5 border border-base-content/10 text-center"
                >
                  <span class="text-[10px] uppercase font-bold text-base-content/60 block">
                    Meest genoemde smaakcombinatie
                  </span>
                  <p class="text-sm font-black text-amber-300 mt-0.5">
                    {{ stats.tastingProfile.topCombination.tags[0] }} +
                    {{ stats.tastingProfile.topCombination.tags[1] }}
                  </p>
                </div>
              </div>
            </div>

            <!-- ACT 2: BEER AGE -->
            <div
              v-else-if="activeSlide === 'beer-age' && stats.beerAge"
              class="text-center space-y-5"
            >
              <div class="space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Bierpersoonlijkheid
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw bierleeftijd 🎂</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Hoe oud is jouw smaak op basis van jouw favoriete stijlen en speciaalbieren?
                </p>
              </div>

              <div
                class="bg-gradient-to-br from-amber-500/20 via-base-200 to-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/40 shadow-2xl space-y-4"
              >
                <div class="space-y-1">
                  <span
                    class="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-200 leading-none block"
                  >
                    {{ stats.beerAge.age }}
                  </span>
                  <span class="text-xs font-black uppercase tracking-widest text-warning/90 block">
                    bierjaar
                  </span>
                </div>

                <div class="space-y-1.5">
                  <h4 class="text-xl sm:text-2xl font-black text-white">
                    {{ stats.beerAge.personaTitle }}
                  </h4>
                  <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                    {{ stats.beerAge.personaDescription }}
                  </p>
                </div>

                <div class="grid grid-cols-2 gap-3 pt-2">
                  <div
                    class="bg-base-300/90 rounded-xl p-3 text-center border border-base-content/10"
                  >
                    <span class="text-[11px] font-bold text-base-content/60 block">Stijl-vibe</span>
                    <span class="text-sm sm:text-base font-black text-warning">
                      {{ formatBeerAgeVibe(stats.beerAge.dominantVibe) }}
                    </span>
                  </div>

                  <div
                    class="bg-base-300/90 rounded-xl p-3 text-center border border-base-content/10"
                  >
                    <span class="text-[11px] font-bold text-base-content/60 block"
                      >Gewogen ABV</span
                    >
                    <span class="text-sm sm:text-base font-black text-white">
                      {{ formatScore(stats.beerAge.weightedAbv) }}%
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <!-- ACT 2: LOWEST RATED -->
            <div
              v-else-if="activeSlide === 'lowest-rated' && stats.lowestRated"
              class="text-center space-y-5"
            >
              <div class="space-y-1">
                <span class="badge badge-error badge-sm font-black uppercase text-white">
                  Eerlijk is eerlijk
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">
                  🫣 De tegenvaller van deze advent
                </h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Iedere proever heeft zijn grenzen. Dit was jouw minst gewaardeerde bier.
                </p>
              </div>

              <router-link
                :to="`/bier/${stats.lowestRated.beer.id}`"
                class="block bg-base-200/90 hover:bg-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-error/30 hover:border-error/60 shadow-xl space-y-4 transition-colors"
              >
                <WrappedBeerThumb :beer="stats.lowestRated.beer" size="lg" class="mx-auto" />

                <div class="space-y-1">
                  <h4 class="text-xl sm:text-2xl font-black text-white">
                    {{ stats.lowestRated.beer.name }}
                  </h4>
                  <p class="text-xs text-base-content/60 font-semibold">
                    {{ stats.lowestRated.beer.brewery }} · {{ stats.lowestRated.beer.style }}
                  </p>
                </div>

                <div class="pt-1 flex flex-wrap items-center justify-center gap-2">
                  <span
                    class="badge badge-error badge-lg font-black text-white text-base px-4 py-2 shadow"
                  >
                    Jouw score: {{ formatScore(stats.lowestRated.userScore) }} / 10
                  </span>
                  <span
                    v-if="stats.lowestRated.communityScore > 0"
                    class="badge badge-neutral badge-md border border-base-content/15 text-stone-300 font-bold"
                  >
                    Groep: {{ formatScore(stats.lowestRated.communityScore) }}
                  </span>
                </div>

                <p class="text-xs text-base-content/60 italic pt-1">
                  Gelukkig stonden er andere meesterwerken in de doos!
                </p>
              </router-link>
            </div>

            <!-- ACT 2: TOP FIVE -->
            <div v-else-if="activeSlide === 'top-five'" class="space-y-4">
              <div class="text-center space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Jouw favorieten
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw top 5 bieren</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Strikt gerangschikt op jouw persoonlijke scores.
                </p>
              </div>

              <div class="space-y-2.5 max-w-lg mx-auto">
                <router-link
                  v-for="item in stats.topFive"
                  :key="item.beer.id"
                  :to="`/bier/${item.beer.id}`"
                  class="bg-base-200/90 hover:bg-base-200 rounded-2xl p-2.5 sm:p-3.5 border border-base-content/10 hover:border-amber-500/40 flex items-center justify-between gap-3 shadow-md transition-colors"
                >
                  <div class="flex items-center gap-2.5 sm:gap-3 min-w-0">
                    <span
                      class="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-xs sm:text-sm shrink-0"
                      :class="
                        item.rank === 1
                          ? 'bg-amber-400 text-neutral-950 shadow-md'
                          : item.rank === 2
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
                      <h4 class="font-extrabold text-sm sm:text-base text-white truncate">
                        {{ item.beer.name }}
                      </h4>
                      <p class="text-[11px] text-base-content/60 truncate">
                        {{ item.beer.brewery }}
                      </p>
                      <p class="text-[10px] text-amber-300/80 mt-0.5 truncate">
                        {{ formatScoreComparison(item.scoreDiff) }} ({{
                          formatScore(item.communityScore)
                        }})
                      </p>
                    </div>
                  </div>

                  <div class="text-right shrink-0">
                    <span
                      class="badge badge-warning font-black text-neutral-950 text-xs sm:text-sm px-2.5 py-1 flex items-center gap-1"
                    >
                      <StarIcon class="w-3.5 h-3.5" /> {{ formatScore(item.userScore) }}
                    </span>
                  </div>
                </router-link>
              </div>
            </div>

            <!-- ACT 3: GENEROSITY -->
            <div v-else-if="activeSlide === 'generosity'" class="text-center space-y-5">
              <div class="space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Mening
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Jij vs. de rest ❤️</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Jouw scoregemiddelde vergeleken met het groepsgemiddelde.
                </p>
              </div>

              <div
                class="bg-base-200/90 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/30 shadow-xl space-y-4"
              >
                <span class="text-4xl block">
                  {{
                    stats.generosity.classification === 'generous'
                      ? '❤️'
                      : stats.generosity.classification === 'critical'
                        ? '😈'
                        : '⚖️'
                  }}
                </span>

                <h4 class="text-xl sm:text-2xl font-black text-white">
                  {{
                    stats.generosity.classification === 'generous'
                      ? 'Je bent een gulle proever'
                      : stats.generosity.classification === 'critical'
                        ? 'Je bent een kritische proever'
                        : 'Jij en de groep zitten aardig gelijk'
                  }}
                </h4>

                <div class="grid grid-cols-2 gap-3 pt-2">
                  <div class="bg-base-300 rounded-xl p-3 text-center">
                    <span class="text-xs font-bold text-base-content/60 block"
                      >Jouw gemiddelde</span
                    >
                    <span class="text-lg font-black text-warning flex justify-center items-center">
                      <StarIcon class="w-5 h-5 mr-1.5" />
                      {{ formatScore(stats.generosity.userAverage) }}
                    </span>
                  </div>

                  <div class="bg-base-300 rounded-xl p-3 text-center">
                    <span class="text-xs font-bold text-base-content/60 block">De rest</span>
                    <span class="text-lg font-black text-white flex justify-center items-center">
                      <StarIcon class="w-5 h-5 mr-1.5" />
                      {{ formatScore(stats.generosity.communityAverage) }}
                    </span>
                  </div>
                </div>

                <p class="text-xs text-base-content/80 leading-relaxed">
                  {{
                    stats.generosity.classification === 'generous'
                      ? `Je gaf gemiddeld ${formatScore(Math.abs(stats.generosity.diff))} punten méér dan je mede-proevers.`
                      : stats.generosity.classification === 'critical'
                        ? `Je gaf gemiddeld ${formatScore(Math.abs(stats.generosity.diff))} punten minder dan je mede-proevers.`
                        : 'Jouw smaak zit precies op één lijn met andere proevers.'
                  }}
                </p>
              </div>
            </div>

            <!-- ACT 3: BEER BUDDY -->
            <div
              v-else-if="activeSlide === 'beer-buddy' && stats.beerBuddy"
              class="text-center space-y-5"
            >
              <div class="space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Smaakmatch
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw Bierbuddy 🤝</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  De proever uit de groep wiens smaak het dichtst bij die van jou ligt.
                </p>
              </div>

              <div
                class="bg-gradient-to-br from-indigo-500/15 via-base-200 to-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/40 shadow-2xl space-y-4"
              >
                <div class="avatar placeholder mx-auto">
                  <div
                    class="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 text-neutral-950 font-black text-2xl shadow-lg flex items-center justify-center"
                  >
                    {{ stats.beerBuddy.userName.charAt(0).toUpperCase() }}
                  </div>
                </div>

                <div class="space-y-1">
                  <h4 class="text-2xl font-black text-white">
                    {{ stats.beerBuddy.userName }}
                  </h4>
                  <span
                    class="badge badge-warning badge-lg font-black text-neutral-950 text-sm px-4 py-2"
                  >
                    {{ stats.beerBuddy.matchPercentage }}% smaakmatch
                  </span>
                </div>

                <div class="grid grid-cols-2 gap-3 pt-1">
                  <div class="bg-base-300/90 rounded-xl p-3 text-center">
                    <span class="text-[11px] font-bold text-base-content/60 block"
                      >Samen geproefd</span
                    >
                    <span class="text-base font-black text-white">
                      {{ stats.beerBuddy.sharedBeersCount }} bieren
                    </span>
                  </div>

                  <div class="bg-base-300/90 rounded-xl p-3 text-center">
                    <span class="text-[11px] font-bold text-base-content/60 block"
                      >Gem. verschil</span
                    >
                    <span class="text-base font-black text-warning">
                      {{ formatScore(stats.beerBuddy.averageScoreDiff) }} pt
                    </span>
                  </div>
                </div>

                <router-link
                  v-if="stats.beerBuddy.sharedFavoriteBeer"
                  :to="`/bier/${stats.beerBuddy.sharedFavoriteBeer.beer.id}`"
                  class="bg-base-300/80 hover:bg-base-300 rounded-2xl p-3 border border-base-content/10 hover:border-amber-500/40 flex items-center gap-3 text-left transition-colors"
                >
                  <WrappedBeerThumb :beer="stats.beerBuddy.sharedFavoriteBeer.beer" size="sm" />
                  <div class="min-w-0 flex-1 space-y-0.5">
                    <span
                      class="text-[10px] font-black uppercase tracking-wider text-warning block"
                    >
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
            </div>

            <!-- ACT 3: MOST DIVISIVE -->
            <div
              v-else-if="activeSlide === 'most-divisive' && stats.mostDivisive"
              class="text-center space-y-5"
            >
              <div class="space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Controversieel
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Meest verdeelde bier ⚡</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Het bier met de grootste meningsverschillen.
                </p>
              </div>

              <router-link
                :to="`/bier/${stats.mostDivisive.beer.id}`"
                class="block bg-base-200/90 hover:bg-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/30 hover:border-amber-500/60 shadow-xl space-y-4 transition-colors"
              >
                <WrappedBeerThumb :beer="stats.mostDivisive.beer" size="lg" class="mx-auto" />

                <div class="space-y-1">
                  <h4 class="text-xl sm:text-2xl font-black text-white">
                    {{ stats.mostDivisive.beer.name }}
                  </h4>
                  <p class="text-xs text-base-content/60 font-semibold">
                    {{ stats.mostDivisive.beer.brewery }}
                  </p>
                </div>

                <div class="grid grid-cols-2 gap-3 pt-1">
                  <div class="bg-base-300 rounded-xl p-3 text-center border border-base-content/10">
                    <span class="text-xs font-bold text-base-content/60 block">Spreiding</span>
                    <span class="text-lg font-black text-warning">
                      σ = {{ formatScore(stats.mostDivisive.standardDeviation, 2) }}
                    </span>
                  </div>

                  <div class="bg-base-300 rounded-xl p-3 text-center border border-base-content/10">
                    <span class="text-xs font-bold text-base-content/60 block">Scores tussen</span>
                    <span class="text-lg font-black text-white">
                      {{ stats.mostDivisive.scoreRangeFormatted }}
                    </span>
                  </div>
                </div>

                <p
                  v-if="stats.mostDivisive.userScore !== undefined"
                  class="text-xs font-bold text-amber-300"
                >
                  Jij gaf dit bier een {{ formatScore(stats.mostDivisive.userScore) }}
                </p>

                <p class="text-xs text-base-content/70 italic">
                  Je hield ervan of vond het niks: dit bier zette de groep op scherp!
                </p>
              </router-link>
            </div>

            <!-- ACT 3: COMMUNITY LEAST FAVORITE -->
            <div
              v-else-if="activeSlide === 'community-least' && stats.communityLeastFavorite"
              class="text-center space-y-5"
            >
              <div class="space-y-1">
                <span class="badge badge-error badge-outline badge-sm font-black uppercase">
                  Groepsoordeel
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">Minst populaire bier 💀</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Het bier dat over de hele groep gemiddeld het laagst scoorde.
                </p>
              </div>

              <router-link
                :to="`/bier/${stats.communityLeastFavorite.beer.id}`"
                class="block bg-base-200/90 hover:bg-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-base-content/10 hover:border-amber-500/40 shadow-xl space-y-4 transition-colors"
              >
                <WrappedBeerThumb
                  :beer="stats.communityLeastFavorite.beer"
                  size="lg"
                  class="mx-auto"
                />

                <div class="space-y-1">
                  <h4 class="text-lg sm:text-xl font-black text-white">
                    {{ stats.communityLeastFavorite.beer.name }}
                  </h4>
                  <p class="text-xs text-base-content/60 font-semibold">
                    {{ stats.communityLeastFavorite.beer.brewery }}
                  </p>
                </div>

                <div
                  class="inline-flex items-center gap-2 bg-neutral-950 px-4 py-2 rounded-2xl border border-base-content/10"
                >
                  <span class="text-xl font-black text-base-content/80 flex items-center">
                    <StarIcon class="w-5 h-5 mr-1" />
                    {{ formatScore(stats.communityLeastFavorite.averageScore) }}
                  </span>
                  <span class="text-xs text-base-content/50">
                    ({{ stats.communityLeastFavorite.totalRatings }} reviews)
                  </span>
                </div>

                <p
                  v-if="stats.communityLeastFavorite.userScore !== undefined"
                  class="text-xs font-bold text-stone-300"
                >
                  Jij gaf dit bier een {{ formatScore(stats.communityLeastFavorite.userScore) }}
                </p>

                <p class="text-[11px] text-base-content/50">
                  Over smaak valt niet te twisten — smaken verschillen gelukkig!
                </p>
              </router-link>
            </div>

            <!-- ACT 3: COMMUNITY FAVORITE -->
            <div
              v-else-if="activeSlide === 'community-favorite' && stats.communityFavorite"
              class="text-center space-y-5"
            >
              <div class="space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Groepswinnaar
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">De publieksfavoriet 🏆</h3>
                <p class="text-xs sm:text-sm text-base-content/70">
                  Het hoogst gewaardeerde bier door het voltallige publiek.
                </p>
              </div>

              <router-link
                :to="`/bier/${stats.communityFavorite.beer.id}`"
                class="block bg-base-200/90 hover:bg-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-warning/40 hover:border-warning shadow-2xl space-y-4 transition-colors"
              >
                <WrappedBeerThumb
                  :beer="stats.communityFavorite.beer"
                  size="lg"
                  class="mx-auto ring-2 ring-warning/50"
                />

                <div class="space-y-1">
                  <h4 class="text-xl sm:text-2xl font-black text-white">
                    {{ stats.communityFavorite.beer.name }}
                  </h4>
                  <p class="text-xs text-base-content/60 font-semibold">
                    {{ stats.communityFavorite.beer.brewery }} ·
                    {{ stats.communityFavorite.beer.style }}
                  </p>
                </div>

                <div
                  class="inline-flex items-center gap-2 bg-neutral-950/80 px-4 py-2 rounded-2xl border border-warning/30"
                >
                  <span class="text-2xl font-black text-warning flex items-center justify-center">
                    <StarIcon class="w-5 h-5 mr-1" />
                    {{ formatScore(stats.communityFavorite.averageScore) }}
                  </span>
                  <span class="text-xs text-base-content/60 font-semibold">
                    ({{ stats.communityFavorite.totalRatings }} reviews)
                  </span>
                </div>
                <div class="pt-1">
                  <span
                    v-if="isCommunityFavoriteAlsoUserTop"
                    class="badge badge-warning badge-md font-black text-neutral-950 shadow"
                  >
                    Ook jouw #1! 🏆
                  </span>
                  <span
                    v-else-if="stats.communityFavorite.userScore !== undefined"
                    class="badge badge-neutral badge-md border border-amber-500/30 text-amber-300 font-bold"
                  >
                    Jij gaf dit een {{ formatScore(stats.communityFavorite.userScore) }}
                  </span>
                </div>
              </router-link>
            </div>

            <!-- ACT 4: SUMMARY -->
            <div v-else-if="activeSlide === 'summary'" class="text-center space-y-5">
              <div class="space-y-1">
                <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                  Dat was het!
                </span>
                <h3 class="text-2xl sm:text-3xl font-black text-white">
                  🎄 Egel Bier Wrapped {{ stats.year }}
                </h3>
              </div>

              <div
                id="wrapped-summary-card"
                class="bg-gradient-to-br from-neutral via-base-100 to-amber-950/80 rounded-3xl p-5 sm:p-7 max-w-md mx-auto border-2 border-amber-500/40 shadow-2xl space-y-4 text-left relative overflow-hidden"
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
                  <HedgehogIcon pose="toast" class="w-12 h-12" />
                </div>

                <div class="space-y-3 text-xs sm:text-sm font-bold text-base-content/90">
                  <p class="text-base sm:text-lg text-white font-black">
                    {{ stats.reviewedBeers }} bieren · {{ formatScore(stats.averageScore) }} score ·
                    {{ stats.sameDayCount }} op tijd · {{ stats.longestSameDayStreak }} dg streak
                  </p>

                  <router-link
                    v-if="stats.topFive[0]"
                    :to="`/bier/${stats.topFive[0].beer.id}`"
                    class="bg-base-200/80 hover:bg-base-200 rounded-xl p-2.5 border border-amber-500/25 flex items-center gap-3 transition-colors"
                  >
                    <WrappedBeerThumb :beer="stats.topFive[0].beer" size="sm" />
                    <div class="min-w-0 flex-1">
                      <span class="text-[10px] uppercase text-warning font-black block"
                        >🏆 Jouw #1 Bier</span
                      >
                      <span class="text-sm font-black text-white truncate block">
                        {{ stats.topFive[0].beer.name }}
                      </span>
                    </div>
                    <span class="badge badge-warning badge-sm font-black text-neutral-950 shrink-0">
                      {{ formatScore(stats.topFive[0].userScore) }}
                    </span>
                  </router-link>

                  <div
                    v-if="stats.beerAge || stats.beerBuddy"
                    class="grid grid-cols-1 min-[400px]:grid-cols-2 gap-2 text-xs"
                  >
                    <div
                      v-if="stats.beerAge"
                      class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
                    >
                      <span class="text-[10px] uppercase text-base-content/60 block"
                        >Bierleeftijd</span
                      >
                      <span class="font-black text-white"> 🎂 {{ stats.beerAge.age }} jaar </span>
                    </div>

                    <div
                      v-if="stats.beerBuddy"
                      class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
                    >
                      <span class="text-[10px] uppercase text-base-content/60 block"
                        >Bierbuddy</span
                      >
                      <span class="font-black text-warning truncate block">
                        🤝 {{ stats.beerBuddy.userName.split(' ')[0] }} ({{
                          stats.beerBuddy.matchPercentage
                        }}%)
                      </span>
                    </div>
                  </div>

                  <div
                    class="bg-base-200/80 rounded-xl p-3 border border-base-content/10 space-y-1"
                  >
                    <p class="text-warning font-extrabold text-xs sm:text-sm">
                      {{ verdictText }}
                    </p>
                  </div>
                </div>
              </div>

              <div class="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950 px-5 shadow-lg shadow-warning/20"
                  @click="emit('share')"
                >
                  <ShareIcon class="w-4 h-4 mr-1.5" />
                  {{ shareFeedback || 'Deel jouw Wrapped' }}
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
        <button
          v-else
          type="button"
          class="btn btn-sm btn-warning rounded-xl font-black text-neutral-950 px-4"
          @click="emit('open-overview')"
        >
          Overzicht
          <Squares2X2Icon class="w-4 h-4 ml-1" />
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';
import type { WrappedStats, BeerAgeVibe } from '@/types';
import { formatScore } from '@/services/wrapped';
import { StarIcon } from '@heroicons/vue/24/solid';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  Squares2X2Icon,
  ShareIcon,
  ArrowPathIcon,
} from '@heroicons/vue/24/outline';
import HedgehogIcon from '@/components/HedgehogIcon.vue';
import WrappedBeerThumb from './WrappedBeerThumb.vue';

type SlideId =
  | 'intro'
  | 'overview'
  | 'advent-streak'
  | 'daily-pace'
  | 'earliest-beer'
  | 'punctuality'
  | 'tasting-profile'
  | 'beer-age'
  | 'lowest-rated'
  | 'top-five'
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
}>();

const emit = defineEmits<{
  share: [];
  'open-overview': [];
  confetti: [];
}>();

const currentSlide = ref(0);
const slideDirection = ref<'next' | 'prev'>('next');

const firstName = computed(() => props.userName?.split(' ')[0] || 'Proever');

const visibleSlides = computed<SlideId[]>(() => {
  const s = props.stats;
  const list: SlideId[] = ['intro'];

  // Hoofdstuk 1: Jouw Smaak (personal first!)
  if (s.topFive.length > 0) list.push('top-five');
  if (s.lowestRated) list.push('lowest-rated');
  if (s.tastingProfile.topTags.length > 0) list.push('tasting-profile');
  if (s.beerAge) list.push('beer-age');

  // Hoofdstuk 2: Jouw Reis
  list.push('overview');
  if (s.hasReviews) list.push('advent-streak');
  if (s.dailyPace) list.push('daily-pace');
  if (s.earliestBeer) list.push('earliest-beer');
  if (s.punctuality.classification !== 'insufficient_data') list.push('punctuality');

  // Hoofdstuk 3: Jij & De Groep (climaxing with #1 Publieksfavoriet)
  if (s.generosity.classification !== 'no_data') list.push('generosity');
  if (s.beerBuddy) list.push('beer-buddy');
  if (s.mostDivisive) list.push('most-divisive');
  if (s.communityLeastFavorite) list.push('community-least');
  if (s.communityFavorite) list.push('community-favorite');

  // Finale
  list.push('summary');
  return list;
});

watch(
  () => visibleSlides.value.length,
  (len) => {
    if (currentSlide.value >= len) {
      currentSlide.value = Math.max(0, len - 1);
    }
  },
);

const activeSlide = computed<SlideId>(() => visibleSlides.value[currentSlide.value] ?? 'intro');

const activeChapter = computed<{ label: string; dotClass: string } | null>(() => {
  const slide = activeSlide.value;
  if (slide === 'intro') return null;
  if (
    slide === 'top-five' ||
    slide === 'lowest-rated' ||
    slide === 'tasting-profile' ||
    slide === 'beer-age'
  ) {
    return { label: 'Hoofdstuk 1 · Jouw Smaak', dotClass: 'bg-amber-400' };
  }
  if (
    slide === 'overview' ||
    slide === 'advent-streak' ||
    slide === 'daily-pace' ||
    slide === 'earliest-beer' ||
    slide === 'punctuality'
  ) {
    return { label: 'Hoofdstuk 2 · Jouw Reis', dotClass: 'bg-emerald-400' };
  }
  if (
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

const ambientGlowTopClass = computed(() => {
  if (activeSlide.value === 'lowest-rated' || activeSlide.value === 'community-least') {
    return 'bg-error/15';
  }
  if (activeSlide.value === 'advent-streak') return 'bg-emerald-500/15';
  if (activeSlide.value === 'beer-buddy' || activeSlide.value === 'most-divisive') {
    return 'bg-indigo-500/15';
  }
  return 'bg-amber-500/15';
});

const ambientGlowBottomClass = computed(() => {
  if (activeSlide.value === 'lowest-rated' || activeSlide.value === 'community-least') {
    return 'bg-rose-800/15';
  }
  if (activeSlide.value === 'advent-streak') return 'bg-amber-600/15';
  if (activeSlide.value === 'beer-buddy' || activeSlide.value === 'most-divisive') {
    return 'bg-amber-600/15';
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

@media (prefers-reduced-motion: reduce) {
  .slide-next-enter-active,
  .slide-next-leave-active,
  .slide-prev-enter-active,
  .slide-prev-leave-active {
    transition: none;
  }
}
</style>
