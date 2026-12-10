<template>
  <div
    v-if="isLocked"
    class="card glass-panel border border-warning/30 shadow-2xl p-6 sm:p-10 text-center space-y-6"
  >
    <div class="avatar placeholder mx-auto">
      <div
        class="bg-gradient-to-br from-amber-500 to-amber-800 text-neutral-950 rounded-3xl w-20 h-20 shadow-xl flex items-center justify-center text-4xl"
      >
        🎁
      </div>
    </div>

    <div class="space-y-2 max-w-lg mx-auto">
      <span
        class="badge badge-warning badge-outline font-black uppercase tracking-wider text-xs px-3 py-1"
      >
        Binnenkort beschikbaar
      </span>
      <h1 class="text-2xl sm:text-4xl font-black text-white">
        Egel Bier Wrapped {{ wrappedStats.year }}
      </h1>
      <p class="text-sm sm:text-base text-base-content/80 leading-relaxed">
        De Wrapped-terugblik ontgrendelt automatisch zodra alle adventsdeurtjes zijn geopend en je
        ratings hebt voltooid.
      </p>
    </div>

    <div class="bg-base-200/80 rounded-2xl p-4 max-w-sm mx-auto border border-base-content/10">
      <div class="text-xs font-bold mb-1 text-center">Adventsvoortgang</div>
      <div class="text-xs font-bold mb-2 text-center text-primary">
        {{ unlockedCount }} / {{ beersStore.beers.length }} bieren
      </div>
      <progress
        class="progress progress-warning w-full"
        :value="unlockedCount"
        :max="beersStore.beers.length"
      ></progress>
    </div>

    <div class="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
      <router-link
        to="/"
        class="btn btn-primary btn-sm sm:btn-md font-black text-neutral-950 rounded-xl px-6"
      >
        <ArrowLeftIcon class="w-4 h-4 mr-1" />
        Terug naar kalender
      </router-link>
    </div>
  </div>

  <div v-else class="space-y-4 sm:space-y-6">
    <div class="flex items-center justify-between gap-2 px-1">
      <router-link
        to="/"
        class="btn btn-ghost btn-xs sm:btn-sm gap-1.5 text-base-content/70 hover:text-white rounded-xl"
      >
        <ArrowLeftIcon class="w-4 h-4" />
        <span class="hidden xs:inline">Kalender</span>
      </router-link>

      <div class="flex items-center gap-1.5">
        <button
          class="btn btn-xs sm:btn-sm rounded-xl font-bold border border-base-content/15"
          :class="isOverviewMode ? 'btn-warning text-neutral-950' : 'btn-ghost'"
          @click="isOverviewMode = !isOverviewMode"
        >
          <Squares2X2Icon class="w-4 h-4" />
          <span class="text-xs">{{ isOverviewMode ? 'Statistieken' : 'Overzicht' }}</span>
        </button>

        <button
          class="btn btn-ghost btn-xs sm:btn-sm btn-circle text-warning hover:bg-warning/10"
          title="Confetti!"
          aria-label="Vuur confetti af"
          @click="triggerConfetti"
        >
          🎉
        </button>
      </div>
    </div>

    <div v-if="!isOverviewMode" class="relative">
      <div class="flex items-center gap-1 sm:gap-1.5 mb-3 sm:mb-4 px-1">
        <button
          v-for="(_, idx) in slides"
          :key="idx"
          class="h-1.5 sm:h-2 flex-1 rounded-full transition-all duration-300 relative overflow-hidden"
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

      <div
        class="relative rounded-3xl overflow-hidden glass-panel border border-amber-500/30 shadow-2xl min-h-[540px] sm:min-h-[580px] flex flex-col justify-between p-5 sm:p-8"
      >
        <div
          class="absolute -top-24 -right-24 w-80 h-80 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"
        ></div>
        <div
          class="absolute -bottom-24 -left-24 w-80 h-80 bg-amber-700/15 rounded-full blur-3xl pointer-events-none"
        ></div>

        <div
          class="relative z-10 flex items-center justify-between text-xs text-base-content/60 font-bold mb-4"
        >
          <span
            v-if="currentSlide > 0"
            class="flex items-center gap-1.5 text-warning transition-all"
          >
            <SparklesIcon class="w-4 h-4" />
            Egel Bier Wrapped {{ wrappedStats.year }}
          </span>
          <span v-else></span>
          <span
            class="badge badge-sm badge-ghost border-base-content/15 font-mono justify-self-end"
          >
            {{ currentSlide + 1 }} / {{ slides.length }}
          </span>
        </div>

        <div class="relative z-10 flex-1 flex flex-col justify-center my-auto">
          <transition name="slide-fade" mode="out-in">
            <div :key="activeSlide" class="w-full">
              <div v-if="activeSlide === 'intro'" class="text-center space-y-6 py-4">
                <div class="relative inline-block mx-auto">
                  <div
                    class="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl sm:rounded-4xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-300 text-neutral-950 flex items-center justify-center text-5xl sm:text-6xl shadow-2xl shadow-amber-500/40 transform"
                  >
                    <HedgehogIcon pose="toast" class="w-20 h-20" />
                  </div>
                </div>

                <div class="space-y-2">
                  <h2
                    class="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight"
                  >
                    Egel Bier Wrapped
                    <span
                      class="block text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500"
                    >
                      {{ wrappedStats.year }}
                    </span>
                  </h2>
                </div>

                <div
                  class="bg-base-200/70 backdrop-blur rounded-2xl p-4 max-w-sm mx-auto border border-base-content/10"
                >
                  <p class="text-xs sm:text-sm text-base-content/80">
                    Hallo
                    <strong class="text-white">{{
                      authStore.user?.name.split(' ')[0] || 'Proever'
                    }}</strong
                    >! Laten we ontdekken hoe jouw adventsavontuur eruitzag.
                  </p>
                </div>
              </div>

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
                      {{ wrappedStats.reviewedBeers }}
                      <span class="text-sm text-base-content/50 font-normal"
                        >/ {{ wrappedStats.totalBeers }}</span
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
                      {{ wrappedStats.hasReviews ? formatScore(wrappedStats.averageScore) : '—' }}
                    </span>
                    <span class="text-xs font-bold text-base-content/80 mt-1 block"
                      >Gemiddelde score</span
                    >
                  </div>

                  <div
                    class="bg-base-200/80 rounded-2xl p-4 text-center border border-base-content/10"
                  >
                    <span class="text-3xl sm:text-4xl font-black text-emerald-400 block">
                      {{ wrappedStats.sameDayCount }}
                    </span>
                    <span class="text-xs font-bold text-base-content/80 mt-1 block"
                      >Op de adventdag</span
                    >
                  </div>

                  <div
                    class="bg-base-200/80 rounded-2xl p-4 text-center border border-base-content/10"
                  >
                    <span class="text-3xl sm:text-4xl font-black text-orange-400 block">
                      {{ wrappedStats.longestSameDayStreak }}
                      <span class="text-xs font-normal text-base-content/60">dg</span>
                    </span>
                    <span class="text-xs font-bold text-base-content/80 mt-1 block"
                      >Langste streak</span
                    >
                  </div>
                </div>

                <p
                  v-if="wrappedStats.reviewedBeers < wrappedStats.totalBeers"
                  class="text-[11px] text-center text-base-content/50 italic"
                >
                  Je hebt {{ wrappedStats.reviewedBeers }} van de 24 bieren beoordeeld.
                </p>
              </div>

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

                <div
                  v-if="wrappedStats.topFive.length === 0"
                  class="text-center py-8 text-base-content/60 text-sm"
                >
                  Nog geen reviews achtergelaten.
                </div>

                <div v-else class="space-y-2.5 max-w-lg mx-auto">
                  <div
                    v-for="item in wrappedStats.topFive"
                    :key="item.beer.id"
                    class="bg-base-200/90 rounded-2xl p-3 sm:p-4 border border-base-content/10 flex items-center justify-between gap-3 shadow-md"
                  >
                    <div class="flex items-center gap-3 min-w-0">
                      <span
                        class="w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-black text-xs sm:text-sm flex-shrink-0"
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
                      <div class="min-w-0">
                        <h4 class="font-extrabold text-sm sm:text-base text-white truncate">
                          {{ item.beer.name }}
                        </h4>
                        <p class="text-[11px] text-base-content/60 truncate">
                          {{ item.beer.brewery }}
                        </p>
                        <p class="text-[10px] text-amber-300/80 mt-0.5">
                          {{ formatScoreComparison(item.scoreDiff) }} van
                          {{ formatScore(item.communityScore) }}
                        </p>
                      </div>
                    </div>

                    <div class="text-right flex-shrink-0">
                      <span
                        class="badge badge-warning font-black text-neutral-950 text-xs sm:text-sm px-2.5 py-1 flex items-center"
                      >
                        <StarIcon class="w-4 h-4" /> {{ formatScore(item.userScore) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else-if="activeSlide === 'lowest-rated'" class="text-center space-y-5">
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

                <div v-if="!wrappedStats.lowestRated" class="py-8 text-base-content/60 text-sm">
                  Geen reviews beschikbaar.
                </div>

                <div
                  v-else
                  class="bg-base-200/90 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-error/30 shadow-xl space-y-4"
                >
                  <div
                    class="w-16 h-16 rounded-2xl bg-error/15 text-error flex items-center justify-center text-3xl mx-auto"
                  >
                    💀
                  </div>

                  <div class="space-y-1">
                    <h4 class="text-xl sm:text-2xl font-black text-white">
                      {{ wrappedStats.lowestRated.beer.name }}
                    </h4>
                    <p class="text-xs text-base-content/60 font-semibold">
                      {{ wrappedStats.lowestRated.beer.brewery }} ·
                      {{ wrappedStats.lowestRated.beer.style }}
                    </p>
                  </div>

                  <div class="pt-2">
                    <span
                      class="badge badge-error badge-lg font-black text-white text-base px-4 py-2 shadow"
                    >
                      Jouw score: {{ formatScore(wrappedStats.lowestRated.userScore) }} / 10
                    </span>
                  </div>

                  <p class="text-xs text-base-content/60 italic pt-1">
                    Gelukkig stonden er andere meesterwerken in de doos!
                  </p>
                </div>
              </div>

              <div v-else-if="activeSlide === 'tasting-profile'" class="space-y-5">
                <div class="text-center space-y-1">
                  <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                    Smaakpapillen
                  </span>
                  <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw smaakprofiel 🌶️</h3>
                  <p class="text-xs sm:text-sm text-base-content/70">
                    Gebaseerd op jouw ingevulde smaaknotities en aroma-tags.
                  </p>
                </div>

                <div
                  v-if="wrappedStats.tastingProfile.topTags.length === 0"
                  class="text-center py-8 text-base-content/60 text-sm"
                >
                  Geen aroma-tags toegevoegd in je beoordelingen.
                </div>

                <div v-else class="space-y-4 max-w-md mx-auto">
                  <div
                    v-if="wrappedStats.tastingProfile.mostUsedTag"
                    class="bg-gradient-to-r from-amber-500/20 via-base-200 to-base-200 rounded-2xl p-4 border border-amber-500/30 flex items-center justify-between"
                  >
                    <div>
                      <span class="text-[10px] font-black uppercase tracking-wider text-warning">
                        Meest genoemde smaakprofiel
                      </span>
                      <h4 class="text-lg font-black text-white mt-0.5">
                        {{ wrappedStats.tastingProfile.mostUsedTag.tag }}
                      </h4>
                    </div>
                    <span class="badge badge-warning font-black text-neutral-950">
                      {{ wrappedStats.tastingProfile.mostUsedTag.count }}x gekozen
                    </span>
                  </div>

                  <div
                    class="bg-base-200/80 rounded-2xl p-4 border border-base-content/10 space-y-3"
                  >
                    <span
                      class="text-xs font-black uppercase tracking-wider text-base-content/70 block"
                    >
                      Jouw top aroma's
                    </span>
                    <div
                      v-for="item in wrappedStats.tastingProfile.topTags"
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
                    v-if="wrappedStats.tastingProfile.topCombination"
                    class="bg-base-200/80 rounded-2xl p-3.5 border border-base-content/10 text-center"
                  >
                    <span class="text-[10px] uppercase font-bold text-base-content/60 block">
                      Meest genoemde smaakcombinatie
                    </span>
                    <p class="text-sm font-black text-amber-300 mt-0.5">
                      {{ wrappedStats.tastingProfile.topCombination.tags[0] }} +
                      {{ wrappedStats.tastingProfile.topCombination.tags[1] }}
                    </p>
                  </div>
                </div>
              </div>

              <div v-else-if="activeSlide === 'beer-age'" class="text-center space-y-5">
                <div class="space-y-1">
                  <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                    Bierpersoonlijkheid
                  </span>
                  <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw bierleeftijd 🎂</h3>
                  <p class="text-xs sm:text-sm text-base-content/70">
                    Hoe oud is jouw smaak op basis van jouw favoriete stijlen en speciaalbieren?
                  </p>
                </div>

                <div v-if="!wrappedStats.beerAge" class="py-8 text-base-content/60 text-sm">
                  Geen reviews beschikbaar om jouw bierleeftijd te berekenen.
                </div>

                <div
                  v-else
                  class="bg-gradient-to-br from-amber-500/20 via-base-200 to-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/40 shadow-2xl space-y-4"
                >
                  <div class="space-y-1">
                    <span
                      class="text-6xl sm:text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-yellow-200 leading-none block"
                    >
                      {{ wrappedStats.beerAge.age }}
                    </span>
                    <span
                      class="text-xs font-black uppercase tracking-widest text-warning/90 block"
                    >
                      bierjaar
                    </span>
                  </div>

                  <div class="space-y-1.5">
                    <h4 class="text-xl sm:text-2xl font-black text-white">
                      {{ wrappedStats.beerAge.personaTitle }}
                    </h4>
                    <p class="text-xs sm:text-sm text-base-content/80 leading-relaxed">
                      {{ wrappedStats.beerAge.personaDescription }}
                    </p>
                  </div>

                  <div class="grid grid-cols-2 gap-3 pt-2">
                    <div
                      class="bg-base-300/90 rounded-xl p-3 text-center border border-base-content/10"
                    >
                      <span class="text-[11px] font-bold text-base-content/60 block"
                        >Stijl-vibe</span
                      >
                      <span class="text-sm sm:text-base font-black text-warning">
                        {{ formatBeerAgeVibe(wrappedStats.beerAge.dominantVibe) }}
                      </span>
                    </div>

                    <div
                      class="bg-base-300/90 rounded-xl p-3 text-center border border-base-content/10"
                    >
                      <span class="text-[11px] font-bold text-base-content/60 block"
                        >Gewogen ABV</span
                      >
                      <span class="text-sm sm:text-base font-black text-white">
                        {{ formatScore(wrappedStats.beerAge.weightedAbv) }}%
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else-if="activeSlide === 'community-favorite'" class="text-center space-y-5">
                <div class="space-y-1">
                  <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                    Groepswinnaar
                  </span>
                  <h3 class="text-2xl sm:text-3xl font-black text-white">De publieksfavoriet 🏆</h3>
                  <p class="text-xs sm:text-sm text-base-content/70">
                    Het hoogst gewaardeerde bier door het voltallige publiek.
                  </p>
                </div>

                <div
                  v-if="!wrappedStats.communityFavorite"
                  class="py-8 text-base-content/60 text-sm"
                >
                  Er zijn nog onvoldoende beoordelingen om deze statistiek te bepalen.
                </div>

                <div
                  v-else
                  class="bg-base-200/90 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-warning/40 shadow-2xl space-y-4 relative overflow-hidden"
                >
                  <div
                    class="w-16 h-16 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center text-3xl mx-auto shadow"
                  >
                    👑
                  </div>

                  <div class="space-y-1">
                    <h4 class="text-xl sm:text-2xl font-black text-white">
                      {{ wrappedStats.communityFavorite.beer.name }}
                    </h4>
                    <p class="text-xs text-base-content/60 font-semibold">
                      {{ wrappedStats.communityFavorite.beer.brewery }} ·
                      {{ wrappedStats.communityFavorite.beer.style }}
                    </p>
                  </div>

                  <div
                    class="inline-flex items-center gap-2 bg-neutral-950/80 px-4 py-2 rounded-2xl border border-warning/30"
                  >
                    <span class="text-2xl font-black text-warning flex items-center justify-center">
                      <StarIcon class="w-5 h-5 mr-1" />
                      {{ formatScore(wrappedStats.communityFavorite.averageScore) }}
                    </span>
                    <span class="text-xs text-base-content/60 font-semibold">
                      ({{ wrappedStats.communityFavorite.totalRatings }} reviews)
                    </span>
                  </div>
                </div>
              </div>

              <div v-else-if="activeSlide === 'community-least'" class="text-center space-y-5">
                <div class="space-y-1">
                  <span class="badge badge-error badge-outline badge-sm font-black uppercase">
                    Groepsoordeel
                  </span>
                  <h3 class="text-2xl sm:text-3xl font-black text-white">
                    Minst populaire bier 💀
                  </h3>
                  <p class="text-xs sm:text-sm text-base-content/70">
                    Het bier dat over de hele groep gemiddeld het laagst scoorde.
                  </p>
                </div>

                <div
                  v-if="!wrappedStats.communityLeastFavorite"
                  class="py-8 text-base-content/60 text-sm"
                >
                  Er zijn nog onvoldoende beoordelingen om deze statistiek te bepalen.
                </div>

                <div
                  v-else
                  class="bg-base-200/90 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-base-content/10 shadow-xl space-y-4"
                >
                  <div
                    class="w-14 h-14 rounded-2xl bg-base-300 flex items-center justify-center text-2xl mx-auto text-base-content/60"
                  >
                    📉
                  </div>

                  <div class="space-y-1">
                    <h4 class="text-lg sm:text-xl font-black text-white">
                      {{ wrappedStats.communityLeastFavorite.beer.name }}
                    </h4>
                    <p class="text-xs text-base-content/60 font-semibold">
                      {{ wrappedStats.communityLeastFavorite.beer.brewery }}
                    </p>
                  </div>

                  <div
                    class="inline-flex items-center gap-2 bg-neutral-950 px-4 py-2 rounded-2xl border border-base-content/10"
                  >
                    <span class="text-xl font-black text-base-content/80 flex items-center">
                      <StarIcon class="w-5 h-5 mr-1" />
                      {{ formatScore(wrappedStats.communityLeastFavorite.averageScore) }}
                    </span>
                    <span class="text-xs text-base-content/50">
                      ({{ wrappedStats.communityLeastFavorite.totalRatings }} reviews)
                    </span>
                  </div>

                  <p class="text-[11px] text-base-content/50">
                    Over smaak valt niet te twisten — smaken verschillen gelukkig!
                  </p>
                </div>
              </div>

              <div v-else-if="activeSlide === 'most-divisive'" class="text-center space-y-5">
                <div class="space-y-1">
                  <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                    Controversieel
                  </span>
                  <h3 class="text-2xl sm:text-3xl font-black text-white">
                    Meest verdeelde bier ⚡
                  </h3>
                  <p class="text-xs sm:text-sm text-base-content/70">
                    Het bier met de grootste meningsverschillen.
                  </p>
                </div>

                <div v-if="!wrappedStats.mostDivisive" class="py-8 text-base-content/60 text-sm">
                  Er zijn nog onvoldoende beoordelingen om deze statistiek te bepalen.
                </div>

                <div
                  v-else
                  class="bg-base-200/90 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/30 shadow-xl space-y-4"
                >
                  <div
                    class="w-14 h-14 rounded-2xl bg-amber-500/15 text-warning flex items-center justify-center text-3xl mx-auto"
                  >
                    ⚡
                  </div>

                  <div class="space-y-1">
                    <h4 class="text-xl sm:text-2xl font-black text-white">
                      {{ wrappedStats.mostDivisive.beer.name }}
                    </h4>
                    <p class="text-xs text-base-content/60 font-semibold">
                      {{ wrappedStats.mostDivisive.beer.brewery }}
                    </p>
                  </div>

                  <div class="grid grid-cols-2 gap-3 pt-2">
                    <div
                      class="bg-base-300 rounded-xl p-3 text-center border border-base-content/10"
                    >
                      <span class="text-xs font-bold text-base-content/60 block">De wiskunde</span>
                      <span class="text-lg font-black text-warning">
                        σ = {{ formatScore(wrappedStats.mostDivisive.standardDeviation, 2) }}
                      </span>
                    </div>

                    <div
                      class="bg-base-300 rounded-xl p-3 text-center border border-base-content/10"
                    >
                      <span class="text-xs font-bold text-base-content/60 block"
                        >De scores lagen tussen</span
                      >
                      <span class="text-lg font-black text-white">
                        {{ wrappedStats.mostDivisive.scoreRangeFormatted }}
                      </span>
                    </div>
                  </div>

                  <p class="text-xs text-base-content/70 italic">
                    Je hield ervan of vond het niks: dit bier zette de groep op scherp!
                  </p>
                </div>
              </div>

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

                <div
                  v-if="wrappedStats.punctuality.classification === 'insufficient_data'"
                  class="text-center py-8 text-base-content/60 text-sm"
                >
                  Geen vergelijkbare data beschikbaar.
                </div>

                <div v-else class="space-y-4 max-w-md mx-auto">
                  <div
                    class="rounded-3xl p-6 text-center border shadow-xl space-y-2"
                    :class="
                      wrappedStats.punctuality.classification === 'early'
                        ? 'bg-gradient-to-br from-amber-500/20 via-base-200 to-base-200 border-amber-500/40'
                        : 'bg-gradient-to-br from-blue-500/20 via-base-200 to-base-200 border-blue-500/30'
                    "
                  >
                    <span class="text-3xl sm:text-4xl block">
                      {{ wrappedStats.punctuality.classification === 'early' ? '🏎️' : '🐌' }}
                    </span>
                    <h4 class="text-xl font-black text-white">
                      {{
                        wrappedStats.punctuality.classification === 'early'
                          ? 'Jij was een vroege vogel!'
                          : 'Jij nam rustig de tijd'
                      }}
                    </h4>
                    <p class="text-xs sm:text-sm text-base-content/90 leading-relaxed">
                      Je beoordeelde bieren gemiddeld
                      <strong class="text-warning font-black">{{
                        wrappedStats.punctuality.formattedDuration
                      }}</strong>
                      {{ wrappedStats.punctuality.classification === 'early' ? 'eerder' : 'later' }}
                      dan de andere proevers.
                    </p>
                  </div>

                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div
                      v-if="wrappedStats.punctuality.fastest"
                      class="bg-base-200/80 rounded-2xl p-3.5 border border-base-content/10 text-xs"
                    >
                      <span class="text-[10px] font-black uppercase text-emerald-400 block">
                        🚀 Je beste timing
                      </span>
                      <h5 class="font-bold text-white truncate mt-1">
                        {{ wrappedStats.punctuality.fastest.beer.name }}
                      </h5>
                      <p class="text-base-content/60 text-[11px]">
                        {{ wrappedStats.punctuality.fastest.formattedDuration }}
                        {{ wrappedStats.punctuality.fastest?.diffMs < 0 ? 'eerder' : 'later' }}
                      </p>
                    </div>

                    <div
                      v-if="wrappedStats.punctuality.slowest"
                      class="bg-base-200/80 rounded-2xl p-3.5 border border-base-content/10 text-xs"
                    >
                      <span class="text-[10px] font-black uppercase text-amber-400 block">
                        ⏳ Je grootste vertraging
                      </span>
                      <h5 class="font-bold text-white truncate mt-1">
                        {{ wrappedStats.punctuality.slowest.beer.name }}
                      </h5>
                      <p class="text-base-content/60 text-[11px]">
                        {{ wrappedStats.punctuality.slowest.formattedDuration }}
                        {{
                          (wrappedStats.punctuality.slowest?.diffMs ?? 0) < 0 ? 'eerder' : 'later'
                        }}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div v-else-if="activeSlide === 'earliest-beer'" class="text-center space-y-5">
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

                <div v-if="!wrappedStats.earliestBeer" class="py-8 text-base-content/60 text-sm">
                  Geen tijdsgegevens beschikbaar.
                </div>

                <div
                  v-else
                  class="bg-gradient-to-br from-amber-500/15 via-base-200 to-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/35 shadow-xl space-y-4"
                >
                  <span class="badge badge-warning badge-outline font-black text-xs px-3 py-2">
                    {{ wrappedStats.earliestBeer.label }}
                  </span>

                  <div class="space-y-1">
                    <span
                      class="text-5xl sm:text-6xl font-black font-mono text-warning tracking-tight block"
                    >
                      {{ wrappedStats.earliestBeer.formattedTime }}
                    </span>
                    <span class="text-xs text-base-content/60 font-semibold block">
                      op {{ wrappedStats.earliestBeer.formattedDate }}
                    </span>
                  </div>

                  <div
                    class="bg-base-300/80 rounded-2xl p-3.5 border border-base-content/10 space-y-0.5"
                  >
                    <h4 class="font-extrabold text-sm sm:text-base text-white">
                      {{ wrappedStats.earliestBeer.beer.name }}
                    </h4>
                    <p class="text-xs text-base-content/60">
                      {{ wrappedStats.earliestBeer.beer.brewery }}
                    </p>
                  </div>

                  <p class="text-xs sm:text-sm text-base-content/80 italic">
                    {{ wrappedStats.earliestBeer.subtitle }}
                  </p>
                </div>
              </div>

              <div v-else-if="activeSlide === 'daily-pace'" class="space-y-5">
                <div class="text-center space-y-1">
                  <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                    Proeftempo
                  </span>
                  <h3 class="text-2xl sm:text-3xl font-black text-white">Biertjes op één dag 🍻</h3>
                  <p class="text-xs sm:text-sm text-base-content/70">
                    De dag(en) waarop de kurken en kroonkurken extra hard vlogen.
                  </p>
                </div>

                <div
                  v-if="!wrappedStats.dailyPace"
                  class="text-center py-8 text-base-content/60 text-sm"
                >
                  Geen proefdagen beschikbaar.
                </div>

                <div v-else class="space-y-4 max-w-md mx-auto">
                  <div
                    class="bg-gradient-to-br from-amber-500/20 via-base-200 to-base-200 rounded-3xl p-5 sm:p-6 text-center border border-amber-500/35 shadow-xl space-y-2"
                  >
                    <span class="text-5xl sm:text-6xl font-black text-warning leading-none block">
                      {{ wrappedStats.dailyPace.maxBeersInOneDay }}
                    </span>
                    <h4 class="text-base sm:text-lg font-black text-white">
                      {{
                        wrappedStats.dailyPace.maxBeersInOneDay === 1
                          ? 'Maximaal 1 biertje per dag'
                          : `Bieren op jouw topdag${wrappedStats.dailyPace.peakDays.length > 1 ? 'en' : ''}`
                      }}
                    </h4>
                    <p class="text-xs text-base-content/75">
                      {{
                        wrappedStats.dailyPace.maxBeersInOneDay === 1
                          ? 'Keurig gedoseerd: geen enkele inhaalslag nodig gehad!'
                          : `Gemiddeld ${formatScore(wrappedStats.dailyPace.averagePerActiveDay)} bieren per proefdag (${wrappedStats.dailyPace.activeDays} proefdagen).`
                      }}
                    </p>
                  </div>

                  <div
                    v-if="wrappedStats.dailyPace.multiBeerDays.length > 0"
                    class="bg-base-200/80 rounded-2xl p-4 border border-base-content/10 space-y-3"
                  >
                    <span
                      class="text-xs font-black uppercase tracking-wider text-base-content/70 block"
                    >
                      Jouw drukste proefdagen
                    </span>

                    <div
                      v-for="day in wrappedStats.dailyPace.multiBeerDays.slice(0, 4)"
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
                  v-if="wrappedStats.isWareAdventist"
                  class="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 text-neutral-950 rounded-3xl p-6 sm:p-8 max-w-md mx-auto shadow-2xl space-y-3"
                >
                  <span class="text-4xl block">👑</span>
                  <h4 class="text-2xl font-black tracking-tight uppercase">Ware Adventist</h4>
                  <p class="text-sm font-bold leading-relaxed">
                    Wauw! Je proefde alle {{ wrappedStats.totalBeers }} bieren op hun eigen
                    Adventdag. Een legendarische prestatie!
                  </p>
                </div>

                <div
                  v-else
                  class="bg-base-200/90 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/30 shadow-xl space-y-4"
                >
                  <div
                    class="w-16 h-16 rounded-2xl bg-orange-500/20 text-orange-400 flex items-center justify-center text-4xl mx-auto"
                  >
                    🔥
                  </div>

                  <div class="grid grid-cols-2 gap-3 pt-2">
                    <div class="bg-base-300 rounded-2xl p-4 text-center">
                      <span class="text-3xl font-black text-white block">
                        {{ wrappedStats.sameDayCount }}
                        <span class="text-sm text-base-content/50"
                          >/ {{ wrappedStats.totalBeers }}</span
                        >
                      </span>
                      <span class="text-xs font-bold text-base-content/70 mt-1 block"
                        >Op tijd geproefd</span
                      >
                    </div>

                    <div class="bg-base-300 rounded-2xl p-4 text-center">
                      <span class="text-3xl font-black text-orange-400 block">
                        {{ wrappedStats.longestSameDayStreak }}
                      </span>
                      <span class="text-xs font-bold text-base-content/70 mt-1 block"
                        >Dagen streak</span
                      >
                    </div>
                  </div>

                  <p class="text-xs text-base-content/70 italic">
                    {{
                      wrappedStats.longestSameDayStreak >= 7
                        ? 'Een ijzersterke reeks van opeenvolgende proefdagen!'
                        : 'Ieder bier op zijn eigen moment geproefd en gewaardeerd.'
                    }}
                  </p>
                </div>
              </div>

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
                  v-if="wrappedStats.generosity.classification === 'no_data'"
                  class="py-8 text-base-content/60 text-sm"
                >
                  Geen vergelijkbare reviews.
                </div>

                <div
                  v-else
                  class="bg-base-200/90 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/30 shadow-xl space-y-4"
                >
                  <span class="text-4xl block">
                    {{
                      wrappedStats.generosity.classification === 'generous'
                        ? '❤️'
                        : wrappedStats.generosity.classification === 'critical'
                          ? '😈'
                          : '⚖️'
                    }}
                  </span>

                  <h4 class="text-xl sm:text-2xl font-black text-white">
                    {{
                      wrappedStats.generosity.classification === 'generous'
                        ? 'Je bent een gulle proever'
                        : wrappedStats.generosity.classification === 'critical'
                          ? 'Je bent een kritische proever'
                          : 'Jij en de groep zitten aardig gelijk'
                    }}
                  </h4>

                  <div class="grid grid-cols-2 gap-3 pt-2">
                    <div class="bg-base-300 rounded-xl p-3 text-center">
                      <span class="text-xs font-bold text-base-content/60 block"
                        >Jouw gemiddelde</span
                      >
                      <span
                        class="text-lg font-black text-warning flex justify-center items-center"
                      >
                        <StarIcon class="w-5 h-5 mr-1.5" />
                        {{ formatScore(wrappedStats.generosity.userAverage) }}
                      </span>
                    </div>

                    <div class="bg-base-300 rounded-xl p-3 text-center">
                      <span class="text-xs font-bold text-base-content/60 block">De rest</span>
                      <span class="text-lg font-black text-white flex justify-center items-center">
                        <StarIcon class="w-5 h-5 mr-1.5" />
                        {{ formatScore(wrappedStats.generosity.communityAverage) }}
                      </span>
                    </div>
                  </div>

                  <p class="text-xs text-base-content/80 leading-relaxed">
                    {{
                      wrappedStats.generosity.classification === 'generous'
                        ? `Je gaf gemiddeld ${formatScore(Math.abs(wrappedStats.generosity.diff))} punten méér dan je mede-proevers.`
                        : wrappedStats.generosity.classification === 'critical'
                          ? `Je gaf gemiddeld ${formatScore(Math.abs(wrappedStats.generosity.diff))} punten minder dan je mede-proevers.`
                          : 'Jouw smaak zit precies op één lijn met andere proevers.'
                    }}
                  </p>
                </div>
              </div>

              <div v-else-if="activeSlide === 'beer-buddy'" class="text-center space-y-5">
                <div class="space-y-1">
                  <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                    Smaakmatch
                  </span>
                  <h3 class="text-2xl sm:text-3xl font-black text-white">Jouw Bierbuddy 🤝</h3>
                  <p class="text-xs sm:text-sm text-base-content/70">
                    De proever uit de groep wiens smaak het dichtst bij die van jou ligt.
                  </p>
                </div>

                <div v-if="!wrappedStats.beerBuddy" class="py-8 text-base-content/60 text-sm">
                  Er zijn nog te weinig gezamenlijke beoordelingen (minimaal 3 bieren) om jouw
                  bierbuddy te bepalen.
                </div>

                <div
                  v-else
                  class="bg-gradient-to-br from-amber-500/20 via-base-200 to-base-200 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border border-amber-500/40 shadow-2xl space-y-4"
                >
                  <div class="avatar placeholder mx-auto">
                    <div
                      class="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 to-amber-700 text-neutral-950 font-black text-2xl shadow-lg flex items-center justify-center"
                    >
                      {{ wrappedStats.beerBuddy.userName.charAt(0).toUpperCase() }}
                    </div>
                  </div>

                  <div class="space-y-1">
                    <h4 class="text-2xl font-black text-white">
                      {{ wrappedStats.beerBuddy.userName }}
                    </h4>
                    <span
                      class="badge badge-warning badge-lg font-black text-neutral-950 text-sm px-4 py-2"
                    >
                      {{ wrappedStats.beerBuddy.matchPercentage }}% smaakmatch
                    </span>
                  </div>

                  <div class="grid grid-cols-2 gap-3 pt-1">
                    <div class="bg-base-300/90 rounded-xl p-3 text-center">
                      <span class="text-[11px] font-bold text-base-content/60 block"
                        >Samen geproefd</span
                      >
                      <span class="text-base font-black text-white">
                        {{ wrappedStats.beerBuddy.sharedBeersCount }} bieren
                      </span>
                    </div>

                    <div class="bg-base-300/90 rounded-xl p-3 text-center">
                      <span class="text-[11px] font-bold text-base-content/60 block"
                        >Gem. verschil</span
                      >
                      <span class="text-base font-black text-warning">
                        {{ formatScore(wrappedStats.beerBuddy.averageScoreDiff) }} pt
                      </span>
                    </div>
                  </div>

                  <div
                    v-if="wrappedStats.beerBuddy.sharedFavoriteBeer"
                    class="bg-base-300/80 rounded-2xl p-3.5 border border-base-content/10 text-left space-y-1"
                  >
                    <span
                      class="text-[10px] font-black uppercase tracking-wider text-warning block"
                    >
                      🍻 Jullie gezamenlijke favoriet
                    </span>
                    <p class="text-sm font-extrabold text-white truncate">
                      {{ wrappedStats.beerBuddy.sharedFavoriteBeer.beer.name }}
                    </p>
                    <p class="text-[11px] text-base-content/70">
                      Jij:
                      <strong class="text-warning">{{
                        formatScore(wrappedStats.beerBuddy.sharedFavoriteBeer.userScore)
                      }}</strong>
                      · {{ wrappedStats.beerBuddy.userName.split(' ')[0] }}:
                      <strong class="text-white">{{
                        formatScore(wrappedStats.beerBuddy.sharedFavoriteBeer.buddyScore)
                      }}</strong>
                    </p>
                  </div>
                </div>
              </div>

              <div v-else-if="activeSlide === 'summary'" class="text-center space-y-5">
                <div class="space-y-1">
                  <span class="badge badge-warning badge-sm font-black uppercase text-neutral-950">
                    Dat was het!
                  </span>
                  <h3 class="text-2xl sm:text-3xl font-black text-white">
                    🎄 Egel Bier Wrapped {{ wrappedStats.year }}
                  </h3>
                </div>

                <div
                  id="wrapped-summary-card"
                  class="bg-gradient-to-br from-neutral via-base-100 to-amber-950/80 rounded-3xl p-6 sm:p-8 max-w-md mx-auto border-2 border-amber-500/40 shadow-2xl space-y-5 text-left relative overflow-hidden"
                >
                  <div class="flex items-center justify-between border-b border-amber-500/20 pb-4">
                    <div>
                      <span class="text-[10px] font-black uppercase tracking-wider text-warning">
                        Officiële terugblik
                      </span>
                      <h4 class="text-lg sm:text-xl font-black text-white">
                        {{ authStore.user?.name.split(' ')[0] || 'Bierproever' }}
                      </h4>
                    </div>
                    <span class="text-3xl">🦔🍺</span>
                  </div>

                  <div class="space-y-2 text-xs sm:text-sm font-bold text-base-content/90">
                    <p class="text-base sm:text-lg text-white font-black">
                      {{ wrappedStats.reviewedBeers }} bieren ·
                      {{ formatScore(wrappedStats.averageScore) }} score ·
                      {{ wrappedStats.sameDayCount }} op tijd ·
                      {{ wrappedStats.longestSameDayStreak }} dg streak
                    </p>

                    <div
                      v-if="
                        wrappedStats.beerAge || wrappedStats.beerBuddy || wrappedStats.earliestBeer
                      "
                      class="grid grid-cols-1 xs:grid-cols-2 gap-2 pt-1 text-xs"
                    >
                      <div
                        v-if="wrappedStats.beerAge"
                        class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
                      >
                        <span class="text-[10px] uppercase text-base-content/60 block"
                          >Bierleeftijd</span
                        >
                        <span class="font-black text-white">
                          🎂 {{ wrappedStats.beerAge.age }} jaar
                        </span>
                      </div>

                      <div
                        v-if="wrappedStats.beerBuddy"
                        class="bg-base-200/70 rounded-xl px-3 py-2 border border-base-content/10"
                      >
                        <span class="text-[10px] uppercase text-base-content/60 block"
                          >Bierbuddy</span
                        >
                        <span class="font-black text-warning truncate block">
                          🤝 {{ wrappedStats.beerBuddy.userName.split(' ')[0] }} ({{
                            wrappedStats.beerBuddy.matchPercentage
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

                <div class="flex flex-wrap items-center justify-center gap-2 pt-2">
                  <button
                    class="btn btn-primary btn-sm rounded-xl font-black text-neutral-950 px-5 shadow-lg shadow-warning/20"
                    @click="copySummary"
                  >
                    <ShareIcon class="w-4 h-4 mr-1.5" />
                    {{ copiedToast ? 'Gekopieerd! 🎉' : 'Deel jouw Wrapped' }}
                  </button>

                  <button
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

        <div
          class="relative z-10 flex items-center justify-between pt-4 border-t border-base-content/10 mt-4"
        >
          <button
            :disabled="currentSlide === 0"
            class="btn btn-sm btn-ghost rounded-xl text-base-content/80 hover:text-white disabled:opacity-30"
            aria-label="Vorige kaart"
            @click="prevSlide"
          >
            <ChevronLeftIcon class="w-5 h-5 mr-1" />
            Vorige
          </button>

          <div class="hidden xs:flex items-center gap-1">
            <span
              v-for="(_, idx) in slides"
              :key="idx"
              class="w-1.5 h-1.5 rounded-full transition-all"
              :class="idx === currentSlide ? 'bg-warning w-3' : 'bg-base-content/30'"
            ></span>
          </div>

          <button
            v-if="currentSlide < slides.length - 1"
            class="btn btn-sm btn-primary rounded-xl font-black text-neutral-950 px-4"
            aria-label="Volgende kaart"
            @click="nextSlide"
          >
            Volgende
            <ChevronRightIcon class="w-5 h-5 ml-1" />
          </button>
          <button
            v-else
            class="btn btn-sm btn-warning rounded-xl font-black text-neutral-950 px-4"
            @click="isOverviewMode = true"
          >
            Overzicht
            <Squares2X2Icon class="w-4 h-4 ml-1" />
          </button>
        </div>
      </div>
    </div>

    <div v-else class="space-y-6">
      <div
        class="glass-panel rounded-3xl p-6 sm:p-8 text-center space-y-3 border border-amber-500/30"
      >
        <h2 class="text-3xl sm:text-4xl font-black text-white">
          Egel Bier Wrapped {{ wrappedStats.year }}
        </h2>
        <p class="text-sm text-base-content/70 max-w-md mx-auto">
          Hieronder vind je statistieken en groepshoogtepunten in één overzicht.
        </p>
      </div>

      <div class="grid grid-cols-3 gap-3">
        <div class="bg-base-200 rounded-2xl p-4 text-center border border-base-content/10">
          <span class="text-3xl font-black text-amber-400 block">{{
            formatScore(wrappedStats.averageScore)
          }}</span>
          <span class="text-xs font-bold text-base-content/70 mt-1 block">Gemiddelde score</span>
        </div>
        <div class="bg-base-200 rounded-2xl p-4 text-center border border-base-content/10">
          <span class="text-3xl font-black text-emerald-400 block">{{
            wrappedStats.sameDayCount
          }}</span>
          <span class="text-xs font-bold text-base-content/70 mt-1 block">Op de adventdag</span>
        </div>
        <div class="bg-base-200 rounded-2xl p-4 text-center border border-base-content/10">
          <span class="text-3xl font-black text-orange-400 block"
            >{{ wrappedStats.longestSameDayStreak }} dg</span
          >
          <span class="text-xs font-bold text-base-content/70 mt-1 block">Langste streak</span>
        </div>
      </div>

      <div class="card glass-panel border border-base-content/10 p-5 sm:p-6 space-y-4">
        <h3 class="font-black text-lg text-white flex items-center gap-2">
          <span>❤️</span> Jouw top 5 bieren
        </h3>
        <div class="space-y-2">
          <div
            v-for="item in wrappedStats.topFive"
            :key="item.beer.id"
            class="bg-base-200/80 rounded-xl p-3 flex items-center justify-between gap-3 border border-base-content/10"
          >
            <div class="flex items-center gap-3">
              <span class="badge badge-sm badge-warning font-black text-neutral-950">{{
                item.rank
              }}</span>
              <div>
                <h4 class="font-bold text-sm text-white">{{ item.beer.name }}</h4>
                <p class="text-[11px] text-base-content/60">{{ item.beer.brewery }}</p>
              </div>
            </div>
            <span class="badge badge-warning font-black text-neutral-950 text-xs flex items-center">
              <StarIcon class="w-4 h-4" /> {{ formatScore(item.userScore) }}
            </span>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div
          v-if="wrappedStats.communityFavorite"
          class="bg-base-200 rounded-2xl p-5 border border-primary/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-primary">🏆 Publieksfavoriet</span>
          <h4 class="text-base font-black text-white">
            {{ wrappedStats.communityFavorite.beer.name }}
          </h4>
          <p class="text-xs text-base-content/60">
            {{ wrappedStats.communityFavorite.beer.brewery }}
          </p>
          <p class="text-sm font-bold text-primary pt-1 flex items-center">
            Gemiddelde:
            <StarIcon class="w-4 h-4 mx-1" />
            {{ formatScore(wrappedStats.communityFavorite.averageScore) }} ({{
              wrappedStats.communityFavorite.totalRatings
            }}
            stemmen)
          </p>
        </div>

        <div
          v-if="wrappedStats.communityLeastFavorite"
          class="bg-base-200 rounded-2xl p-5 border border-primary/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-primary">💀 Minst populaire bier</span>
          <h4 class="text-base font-black text-white">
            {{ wrappedStats.communityLeastFavorite.beer.name }}
          </h4>
          <p class="text-xs text-base-content/60">
            {{ wrappedStats.communityLeastFavorite.beer.brewery }}
          </p>
          <p class="text-sm font-bold text-primary pt-1 flex items-center">
            Gemiddelde:
            <StarIcon class="w-4 h-4 mx-1" />
            {{ formatScore(wrappedStats.communityLeastFavorite.averageScore) }}
          </p>
        </div>

        <div
          v-if="wrappedStats.mostDivisive"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">⚡ Meest verdeeld</span>
          <h4 class="text-base font-black text-white">
            {{ wrappedStats.mostDivisive.beer.name }}
          </h4>
          <p class="text-xs text-base-content/60">{{ wrappedStats.mostDivisive.beer.brewery }}</p>
          <p class="text-sm font-bold text-primary pt-1 flex items-center">
            Scores tussen: {{ wrappedStats.mostDivisive.scoreRangeFormatted }}
          </p>
        </div>

        <div
          v-if="wrappedStats.generosity"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">❤️ Jij vs. de rest</span>
          <h4 class="text-base font-black text-white">
            {{
              wrappedStats.generosity.classification === 'generous'
                ? 'Je bent een gulle proever'
                : wrappedStats.generosity.classification === 'critical'
                  ? 'Je bent een kritische proever'
                  : 'Jij en de groep zitten aardig gelijk'
            }}
          </h4>
          <p class="text-xs text-base-content/60">
            {{
              wrappedStats.generosity.classification === 'generous'
                ? `Je gaf gemiddeld
              ${formatScore(Math.abs(wrappedStats.generosity.diff))} punten méér dan je
              mede-proevers.`
                : wrappedStats.generosity.classification === 'critical'
                  ? `Je gaf
              gemiddeld ${formatScore(Math.abs(wrappedStats.generosity.diff))} punten minder dan je
              mede-proevers.`
                  : 'Jouw smaak zit precies op één lijn met de groep.'
            }}
          </p>
          <p class="text-sm font-bold text-primary pt-1 flex items-center">
            Groepsgemiddelde (excl. jou): <StarIcon class="w-4 h-4 mx-1" />
            {{ formatScore(wrappedStats.generosity.communityAverage) }}
          </p>
        </div>

        <div
          v-if="wrappedStats.beerAge"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">🎂 Jouw bierleeftijd</span>
          <h4 class="text-base font-black text-white">
            {{ wrappedStats.beerAge.age }} bierjaar — {{ wrappedStats.beerAge.personaTitle }}
          </h4>
          <p class="text-xs text-base-content/60">
            {{ wrappedStats.beerAge.personaDescription }}
          </p>
          <p class="text-sm font-bold text-primary pt-1">
            Stijl-vibe: {{ formatBeerAgeVibe(wrappedStats.beerAge.dominantVibe) }} · Gewogen ABV:
            {{ formatScore(wrappedStats.beerAge.weightedAbv) }}%
          </p>
        </div>

        <div
          v-if="wrappedStats.earliestBeer"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">⏰ Vroegste biertje</span>
          <h4 class="text-base font-black text-white">
            {{ wrappedStats.earliestBeer.formattedTime }} — {{ wrappedStats.earliestBeer.label }}
          </h4>
          <p class="text-xs text-base-content/60">
            {{ wrappedStats.earliestBeer.beer.name }} op
            {{ wrappedStats.earliestBeer.formattedDate }}
          </p>
          <p class="text-xs text-base-content/70 italic pt-1">
            {{ wrappedStats.earliestBeer.subtitle }}
          </p>
        </div>

        <div
          v-if="wrappedStats.dailyPace"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">🍻 Biertjes op één dag</span>
          <h4 class="text-base font-black text-white">
            Record: {{ wrappedStats.dailyPace.maxBeersInOneDay }}
            {{ wrappedStats.dailyPace.maxBeersInOneDay === 1 ? 'bier' : 'bieren' }} op één dag
          </h4>
          <p
            v-if="wrappedStats.dailyPace.multiBeerDays.length > 0"
            class="text-xs text-base-content/60"
          >
            Topdag{{ wrappedStats.dailyPace.peakDays.length > 1 ? 'en' : '' }}:
            {{ wrappedStats.dailyPace.peakDays.map((d) => d.formattedDate).join(', ') }}
          </p>
          <p v-else class="text-xs text-base-content/60">
            Keurig maximaal 1 biertje per dag geproefd.
          </p>
          <p class="text-sm font-bold text-primary pt-1">
            Gemiddeld {{ formatScore(wrappedStats.dailyPace.averagePerActiveDay) }} bieren per
            proefdag
          </p>
        </div>

        <div
          v-if="wrappedStats.beerBuddy"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">🤝 Jouw Bierbuddy</span>
          <h4 class="text-base font-black text-white">
            {{ wrappedStats.beerBuddy.userName }} ({{ wrappedStats.beerBuddy.matchPercentage }}%
            match)
          </h4>
          <p class="text-xs text-base-content/60">
            {{ wrappedStats.beerBuddy.sharedBeersCount }} gezamenlijke bieren · gem. verschil
            {{ formatScore(wrappedStats.beerBuddy.averageScoreDiff) }} pt
          </p>
          <p
            v-if="wrappedStats.beerBuddy.sharedFavoriteBeer"
            class="text-sm font-bold text-primary pt-1"
          >
            Samen favoriet: {{ wrappedStats.beerBuddy.sharedFavoriteBeer.beer.name }}
          </p>
        </div>
      </div>

      <div class="text-center pt-4">
        <button
          class="btn btn-primary font-black text-neutral-950 rounded-xl px-8"
          @click="
            isOverviewMode = false;
            currentSlide = 0;
          "
        >
          <ArrowPathIcon class="w-4 h-4 mr-1" />
          Bekijk statistieken opnieuw
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useAuthStore } from '@/stores/auth';
import { useBeersStore } from '@/stores/beers';
import { useReviewsStore } from '@/stores/reviews';
import { calculateWrappedStats, formatScore } from '@/services/wrapped';
import type { BeerAgeVibe } from '@/types';
import confetti from 'canvas-confetti';
import { StarIcon } from '@heroicons/vue/24/solid';
import {
  SparklesIcon,
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  Squares2X2Icon,
  ShareIcon,
  ArrowPathIcon,
} from '@heroicons/vue/24/outline';
import HedgehogIcon from '@/components/HedgehogIcon.vue';

const authStore = useAuthStore();
const beersStore = useBeersStore();
const reviewsStore = useReviewsStore();

const currentSlide = ref(0);
const isOverviewMode = ref(false);
const copiedToast = ref(false);

const slides = [
  'intro',
  'overview',
  'top-five',
  'lowest-rated',
  'tasting-profile',
  'beer-age',
  'community-favorite',
  'community-least',
  'most-divisive',
  'punctuality',
  'earliest-beer',
  'daily-pace',
  'advent-streak',
  'generosity',
  'beer-buddy',
  'summary',
] as const;

const activeSlide = computed(() => slides[currentSlide.value]);

function formatBeerAgeVibe(vibe: BeerAgeVibe): string {
  if (vibe === 'classic') return 'Klassiek';
  if (vibe === 'modern') return 'Modern craft';
  return 'Gebalanceerd';
}

const unlockedCount = computed(
  () => beersStore.beers.filter((b) => beersStore.isBeerUnlocked(b)).length,
);

const isLocked = computed(() => {
  // Wrapped is unlocked if forced in evaluation mode, or if all 24 beers are unlocked, or for admin
  if (beersStore.forceWrapped) return false;
  if (beersStore.beers.length === 0) return false;
  return unlockedCount.value < beersStore.beers.length;
});

const wrappedStats = computed(() => {
  return calculateWrappedStats(
    authStore.user,
    beersStore.beers,
    reviewsStore.userReviewsByBeer,
    reviewsStore.reviewsByBeer,
  );
});

const verdictText = computed(() => {
  const stats = wrappedStats.value;
  if (stats.isWareAdventist) {
    return `👑 Ware Adventist: ${stats.totalBeers}/${stats.totalBeers} bieren op tijd geproefd!`;
  }
  if (stats.punctuality.classification === 'early') {
    return '🏎️ Jij was officieel een vroege Adventist 🦔🍺';
  }
  if (stats.generosity.classification === 'generous') {
    return '❤️ Een gulle levensgenieter met oog voor smaak!';
  }
  if (stats.generosity.classification === 'critical') {
    return '🧐 Een kritische bierconnaisseur met hoge standaarden!';
  }
  return '⚖️ Een evenwichtige proever in perfecte harmonie met de box!';
});

function formatScoreComparison(diff: number): string {
  if (Math.abs(diff) < 0.1) {
    return 'Gelijk aan het groepsgemiddelde';
  }
  if (diff > 0) {
    return `+${formatScore(diff)} pt boven het groepsgemiddelde`;
  }
  return `${formatScore(diff)} pt onder het groepsgemiddelde`;
}

function goToSlide(index: number) {
  if (index >= 0 && index < slides.length) {
    currentSlide.value = index;
  }
}

function nextSlide() {
  if (currentSlide.value < slides.length - 1) {
    currentSlide.value++;
    if (currentSlide.value === slides.length - 1) {
      triggerConfetti();
    }
  }
}

function prevSlide() {
  if (currentSlide.value > 0) {
    currentSlide.value--;
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (isOverviewMode.value) return;
  if (e.key === 'ArrowRight' || e.key === ' ') {
    nextSlide();
  } else if (e.key === 'ArrowLeft') {
    prevSlide();
  }
}

function triggerConfetti() {
  try {
    confetti({
      particleCount: 75,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#f59e0b', '#fbbf24', '#10b981', '#ffffff'],
    });
  } catch (err) {
    console.error('Confetti error:', err);
  }
}

async function copySummary() {
  const stats = wrappedStats.value;
  const lines = [
    `🎄 Egel Bier Wrapped ${stats.year} 🦔🍺`,
    `👤 ${authStore.user?.name || 'Proever'}`,
    `📊 ${stats.reviewedBeers}/${stats.totalBeers} bieren · Gemiddelde score: ${formatScore(stats.averageScore)}`,
    `🔥 ${stats.sameDayCount} op tijd · ${stats.longestSameDayStreak} dagen streak`,
  ];
  if (stats.beerAge) {
    lines.push(`🎂 Bierleeftijd: ${stats.beerAge.age} jaar (${stats.beerAge.personaTitle})`);
  }
  if (stats.earliestBeer) {
    lines.push(`⏰ Vroegste biertje: ${stats.earliestBeer.formattedTime}`);
  }
  if (stats.dailyPace && stats.dailyPace.maxBeersInOneDay >= 2) {
    lines.push(`🍻 Recorddag: ${stats.dailyPace.maxBeersInOneDay} bieren op één dag`);
  }
  if (stats.beerBuddy) {
    lines.push(
      `🤝 Bierbuddy: ${stats.beerBuddy.userName} (${stats.beerBuddy.matchPercentage}% match)`,
    );
  }
  lines.push(verdictText.value);
  const text = lines.join('\n');

  try {
    await navigator.clipboard.writeText(text);
    copiedToast.value = true;
    setTimeout(() => {
      copiedToast.value = false;
    }, 2500);
  } catch {
    // fallback
  }
}

onMounted(async () => {
  window.addEventListener('keydown', handleKeydown);
  if (beersStore.beers.length === 0) {
    await beersStore.fetchBeers();
  }
  await reviewsStore.fetchAllReviews();
});

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.slide-fade-enter-active,
.slide-fade-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

@media (prefers-reduced-motion: reduce) {
  .slide-fade-enter-active,
  .slide-fade-leave-active {
    transition: none;
  }
}

.slide-fade-enter-from {
  opacity: 0;
  transform: translateX(12px);
}

.slide-fade-leave-to {
  opacity: 0;
  transform: translateX(-12px);
}
</style>
