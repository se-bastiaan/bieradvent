<template>
  <div class="space-y-8">
    <!-- Overview Hero -->
    <div
      class="glass-panel rounded-3xl p-6 sm:p-8 text-center space-y-3 border border-amber-500/30"
    >
      <h2 class="text-3xl sm:text-4xl font-black text-white">Egel Bier Wrapped {{ stats.year }}</h2>
      <p class="text-sm text-base-content/70 max-w-md mx-auto">
        Alle statistieken, favorieten en groepshoogtepunten in één overzicht.
      </p>
      <p class="text-xs sm:text-sm font-extrabold text-warning pt-1">
        {{ verdictText }}
      </p>
    </div>

    <!-- SECTION 1: JOUW SMAAK -->
    <section v-if="hasTasteSection" class="space-y-4">
      <div class="flex items-center gap-2 px-1">
        <span class="w-2.5 h-2.5 rounded-full bg-amber-400"></span>
        <h3 class="text-sm font-black uppercase tracking-wider text-amber-300">Jouw Smaak</h3>
      </div>

      <!-- Top 5 Beers -->
      <div
        v-if="stats.topFive.length > 0"
        class="card glass-panel border border-base-content/10 p-5 sm:p-6 space-y-4"
      >
        <h4 class="font-black text-lg text-white flex items-center gap-2">
          <span>🏆</span> Jouw top 5 bieren
        </h4>
        <div class="space-y-2">
          <router-link
            v-for="item in stats.topFive"
            :key="item.beer.id"
            :to="`/bier/${item.beer.id}`"
            class="bg-base-200/80 hover:bg-base-200 rounded-xl p-3 flex items-center justify-between gap-3 border border-base-content/10 hover:border-amber-500/40 transition-colors"
          >
            <div class="flex items-center gap-3 min-w-0">
              <span class="badge badge-sm badge-warning font-black text-neutral-950 shrink-0">{{
                item.rank
              }}</span>
              <WrappedBeerThumb :beer="item.beer" size="sm" />
              <div class="min-w-0">
                <h5 class="font-bold text-sm text-white truncate">{{ item.beer.name }}</h5>
                <p class="text-[11px] text-base-content/60 truncate">{{ item.beer.brewery }}</p>
              </div>
            </div>
            <span
              class="badge badge-warning font-black text-neutral-950 text-xs flex items-center gap-1 shrink-0"
            >
              <StarIcon class="w-3.5 h-3.5" /> {{ formatScore(item.userScore) }}
            </span>
          </router-link>
        </div>
      </div>

      <!-- Tasting Profile -->
      <div
        v-if="stats.tastingProfile.topTags.length > 0"
        class="card glass-panel border border-base-content/10 p-5 sm:p-6 space-y-4"
      >
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h4 class="font-black text-lg text-white flex items-center gap-2">
            <span>🌶️</span> Jouw smaakprofiel
          </h4>
          <span
            v-if="stats.tastingProfile.topCombination"
            class="badge badge-neutral border-amber-500/30 text-amber-300 text-[11px] font-bold"
          >
            {{ stats.tastingProfile.topCombination.tags[0] }} +
            {{ stats.tastingProfile.topCombination.tags[1] }}
          </span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div
            v-for="item in stats.tastingProfile.topTags"
            :key="item.tag"
            class="bg-base-200/80 rounded-xl p-3 border border-base-content/10 space-y-1.5"
          >
            <div class="flex justify-between text-xs font-bold text-base-content/90">
              <span>{{ item.tag }}</span>
              <span class="text-warning">{{ item.count }}x ({{ item.percentage }}%)</span>
            </div>
            <progress
              class="progress progress-warning w-full"
              :value="item.percentage"
              max="100"
            ></progress>
          </div>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- Lowest Rated -->
        <router-link
          v-if="stats.lowestRated"
          :to="`/bier/${stats.lowestRated.beer.id}`"
          class="bg-base-200 hover:bg-base-200/80 rounded-2xl p-5 border border-error/30 hover:border-error/60 space-y-3 transition-colors block"
        >
          <span class="text-xs font-black uppercase text-error">🫣 De tegenvaller</span>
          <div class="flex items-center gap-3">
            <WrappedBeerThumb :beer="stats.lowestRated.beer" size="md" />
            <div class="min-w-0">
              <h4 class="text-base font-black text-white truncate">
                {{ stats.lowestRated.beer.name }}
              </h4>
              <p class="text-xs text-base-content/60 truncate">
                {{ stats.lowestRated.beer.brewery }}
              </p>
              <p class="text-sm font-bold text-error pt-1">
                Jouw score: {{ formatScore(stats.lowestRated.userScore) }} / 10
              </p>
            </div>
          </div>
        </router-link>

        <!-- Beer Age -->
        <div
          v-if="stats.beerAge"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">🎂 Jouw bierleeftijd</span>
          <h4 class="text-base font-black text-white">
            {{ stats.beerAge.age }} bierjaar — {{ stats.beerAge.personaTitle }}
          </h4>
          <p class="text-xs text-base-content/60">
            {{ stats.beerAge.personaDescription }}
          </p>
          <p class="text-sm font-bold text-primary pt-1">
            Stijl-vibe: {{ formatBeerAgeVibe(stats.beerAge.dominantVibe) }} · Gewogen ABV:
            {{ formatScore(stats.beerAge.weightedAbv) }}%
          </p>
        </div>
      </div>
    </section>

    <!-- SECTION 2: JOUW REIS -->
    <section class="space-y-4">
      <div class="flex items-center gap-2 px-1">
        <span class="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
        <h3 class="text-sm font-black uppercase tracking-wider text-emerald-300">Jouw Reis</h3>
      </div>

      <!-- Ware Adventist Banner -->
      <div
        v-if="stats.isWareAdventist"
        class="bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-300 text-neutral-950 rounded-3xl p-5 flex items-center gap-4 shadow-xl"
      >
        <HedgehogIcon pose="thumbs-up" class="w-12 h-12 shrink-0" />
        <div>
          <h4 class="text-base sm:text-lg font-black uppercase tracking-tight">Ware Adventist</h4>
          <p class="text-xs sm:text-sm font-bold">
            Je proefde alle {{ stats.totalBeers }} bieren op hun eigen Adventdag!
          </p>
        </div>
      </div>

      <!-- 4 KPI Cards -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div class="bg-base-200 rounded-2xl p-4 text-center border border-base-content/10">
          <span class="text-2xl sm:text-3xl font-black text-warning block">
            {{ stats.reviewedBeers
            }}<span class="text-xs text-base-content/50 font-normal">
              / {{ stats.totalBeers }}</span
            >
          </span>
          <span class="text-xs font-bold text-base-content/70 mt-1 block">Beoordeeld</span>
        </div>
        <div class="bg-base-200 rounded-2xl p-4 text-center border border-base-content/10">
          <span class="text-2xl sm:text-3xl font-black text-amber-400 block">
            {{ stats.hasReviews ? formatScore(stats.averageScore) : '—' }}
          </span>
          <span class="text-xs font-bold text-base-content/70 mt-1 block">Gemiddelde score</span>
        </div>
        <div class="bg-base-200 rounded-2xl p-4 text-center border border-base-content/10">
          <span class="text-2xl sm:text-3xl font-black text-emerald-400 block">
            {{ stats.sameDayCount }}
          </span>
          <span class="text-xs font-bold text-base-content/70 mt-1 block">Op de adventdag</span>
        </div>
        <div class="bg-base-200 rounded-2xl p-4 text-center border border-base-content/10">
          <span class="text-2xl sm:text-3xl font-black text-orange-400 block">
            {{ stats.longestSameDayStreak }} dg
          </span>
          <span class="text-xs font-bold text-base-content/70 mt-1 block">Langste streak</span>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- Daily Pace -->
        <div
          v-if="stats.dailyPace"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">🍻 Biertjes op één dag</span>
          <h4 class="text-base font-black text-white">
            Record: {{ stats.dailyPace.maxBeersInOneDay }}
            {{ stats.dailyPace.maxBeersInOneDay === 1 ? 'bier' : 'bieren' }} op één dag
          </h4>
          <p v-if="stats.dailyPace.multiBeerDays.length > 0" class="text-xs text-base-content/60">
            Topdag{{ stats.dailyPace.peakDays.length > 1 ? 'en' : '' }}:
            {{ stats.dailyPace.peakDays.map((d) => d.formattedDate).join(', ') }}
          </p>
          <p v-else class="text-xs text-base-content/60">
            Keurig maximaal 1 biertje per dag geproefd.
          </p>
          <p class="text-sm font-bold text-primary pt-1">
            Gemiddeld {{ formatScore(stats.dailyPace.averagePerActiveDay) }} bieren per proefdag
          </p>
        </div>

        <!-- Earliest Beer -->
        <router-link
          v-if="stats.earliestBeer"
          :to="`/bier/${stats.earliestBeer.beer.id}`"
          class="bg-base-200 hover:bg-base-200/80 rounded-2xl p-5 border border-amber-500/30 hover:border-amber-500/60 space-y-3 transition-colors block"
        >
          <span class="text-xs font-black uppercase text-amber-400">⏰ Vroegste biertje</span>
          <div class="flex items-center gap-3">
            <WrappedBeerThumb :beer="stats.earliestBeer.beer" size="md" />
            <div class="min-w-0">
              <h4 class="text-base font-black text-white">
                {{ stats.earliestBeer.formattedTime }} — {{ stats.earliestBeer.label }}
              </h4>
              <p class="text-xs text-base-content/60 truncate">
                {{ stats.earliestBeer.beer.name }} op {{ stats.earliestBeer.formattedDate }}
              </p>
            </div>
          </div>
          <p class="text-xs text-base-content/70 italic">
            {{ stats.earliestBeer.subtitle }}
          </p>
        </router-link>

        <!-- Punctuality -->
        <div
          v-if="stats.punctuality.classification !== 'insufficient_data'"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2 sm:col-span-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">🏎️ Punctualiteit</span>
          <h4 class="text-base font-black text-white">
            {{
              stats.punctuality.classification === 'early'
                ? 'Jij was een vroege vogel!'
                : 'Jij nam rustig de tijd'
            }}
          </h4>
          <p class="text-xs text-base-content/60">
            Gemiddeld
            <strong class="text-white">{{ stats.punctuality.formattedDuration }}</strong>
            {{ stats.punctuality.classification === 'early' ? 'eerder' : 'later' }} dan de andere
            proevers.
          </p>
          <p v-if="stats.punctuality.fastest" class="text-xs font-bold text-emerald-400 pt-1">
            Snelste: {{ stats.punctuality.fastest.beer.name }} ({{
              stats.punctuality.fastest.formattedDuration
            }}
            {{ stats.punctuality.fastest.diffMs < 0 ? 'eerder' : 'later' }})
          </p>
        </div>
      </div>
    </section>

    <!-- SECTION 3: JIJ & DE GROEP -->
    <section v-if="hasGroupSection" class="space-y-4">
      <div class="flex items-center gap-2 px-1">
        <span class="w-2.5 h-2.5 rounded-full bg-indigo-400"></span>
        <h3 class="text-sm font-black uppercase tracking-wider text-indigo-300">Jij & De Groep</h3>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <!-- Generosity -->
        <div
          v-if="stats.generosity.classification !== 'no_data'"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">❤️ Jij vs. de rest</span>
          <h4 class="text-base font-black text-white">
            {{
              stats.generosity.classification === 'generous'
                ? 'Je bent een gulle proever'
                : stats.generosity.classification === 'critical'
                  ? 'Je bent een kritische proever'
                  : 'Jij en de groep zitten aardig gelijk'
            }}
          </h4>
          <p class="text-xs text-base-content/60">
            {{
              stats.generosity.classification === 'generous'
                ? `Je gaf gemiddeld ${formatScore(Math.abs(stats.generosity.diff))} punten méér dan je mede-proevers.`
                : stats.generosity.classification === 'critical'
                  ? `Je gaf gemiddeld ${formatScore(Math.abs(stats.generosity.diff))} punten minder dan je mede-proevers.`
                  : 'Jouw smaak zit precies op één lijn met de groep.'
            }}
          </p>
          <p class="text-sm font-bold text-primary pt-1 flex items-center">
            Groepsgemiddelde (excl. jou): <StarIcon class="w-4 h-4 mx-1" />
            {{ formatScore(stats.generosity.communityAverage) }}
          </p>
        </div>

        <!-- Beer Buddy -->
        <div
          v-if="stats.beerBuddy"
          class="bg-base-200 rounded-2xl p-5 border border-amber-500/30 space-y-2"
        >
          <span class="text-xs font-black uppercase text-amber-400">🤝 Jouw Bierbuddy</span>
          <h4 class="text-base font-black text-white">
            {{ stats.beerBuddy.userName }} ({{ stats.beerBuddy.matchPercentage }}% match)
          </h4>
          <p class="text-xs text-base-content/60">
            {{ stats.beerBuddy.sharedBeersCount }} gezamenlijke bieren · gem. verschil
            {{ formatScore(stats.beerBuddy.averageScoreDiff) }} pt
          </p>
          <router-link
            v-if="stats.beerBuddy.sharedFavoriteBeer"
            :to="`/bier/${stats.beerBuddy.sharedFavoriteBeer.beer.id}`"
            class="text-sm font-bold text-primary hover:underline pt-1 inline-block"
          >
            Samen favoriet: {{ stats.beerBuddy.sharedFavoriteBeer.beer.name }} →
          </router-link>
        </div>

        <!-- Most Divisive -->
        <router-link
          v-if="stats.mostDivisive"
          :to="`/bier/${stats.mostDivisive.beer.id}`"
          class="bg-base-200 hover:bg-base-200/80 rounded-2xl p-5 border border-amber-500/30 hover:border-amber-500/60 space-y-3 transition-colors block"
        >
          <span class="text-xs font-black uppercase text-amber-400">⚡ Meest verdeeld</span>
          <div class="flex items-center gap-3">
            <WrappedBeerThumb :beer="stats.mostDivisive.beer" size="md" />
            <div class="min-w-0">
              <h4 class="text-base font-black text-white truncate">
                {{ stats.mostDivisive.beer.name }}
              </h4>
              <p class="text-xs text-base-content/60 truncate">
                {{ stats.mostDivisive.beer.brewery }}
              </p>
              <p class="text-sm font-bold text-primary pt-1">
                Scores: {{ stats.mostDivisive.scoreRangeFormatted }} (σ =
                {{ formatScore(stats.mostDivisive.standardDeviation, 2) }})
              </p>
            </div>
          </div>
        </router-link>

        <!-- Community Least Favorite -->
        <router-link
          v-if="stats.communityLeastFavorite"
          :to="`/bier/${stats.communityLeastFavorite.beer.id}`"
          class="bg-base-200 hover:bg-base-200/80 rounded-2xl p-5 border border-base-content/15 hover:border-amber-500/40 space-y-3 transition-colors block"
        >
          <span class="text-xs font-black uppercase text-stone-300">💀 Minst populaire bier</span>
          <div class="flex items-center gap-3">
            <WrappedBeerThumb :beer="stats.communityLeastFavorite.beer" size="md" />
            <div class="min-w-0">
              <h4 class="text-base font-black text-white truncate">
                {{ stats.communityLeastFavorite.beer.name }}
              </h4>
              <p class="text-xs text-base-content/60 truncate">
                {{ stats.communityLeastFavorite.beer.brewery }}
              </p>
              <p class="text-sm font-bold text-stone-300 pt-1 flex items-center">
                <StarIcon class="w-4 h-4 mr-1" />
                {{ formatScore(stats.communityLeastFavorite.averageScore) }}
              </p>
            </div>
          </div>
        </router-link>

        <!-- Community Favorite (#1 Climax) -->
        <router-link
          v-if="stats.communityFavorite"
          :to="`/bier/${stats.communityFavorite.beer.id}`"
          class="bg-gradient-to-br from-amber-500/15 via-base-200 to-base-200 hover:bg-base-200/80 rounded-2xl p-5 border border-warning/40 hover:border-warning space-y-3 transition-colors block sm:col-span-2"
        >
          <span class="text-xs font-black uppercase text-warning">🏆 #1 Publieksfavoriet</span>
          <div class="flex items-center gap-4">
            <WrappedBeerThumb :beer="stats.communityFavorite.beer" size="md" />
            <div class="min-w-0 flex-1">
              <h4 class="text-lg font-black text-white truncate">
                {{ stats.communityFavorite.beer.name }}
              </h4>
              <p class="text-xs text-base-content/60 truncate">
                {{ stats.communityFavorite.beer.brewery }} ·
                {{ stats.communityFavorite.beer.style }}
              </p>
              <p class="text-sm font-bold text-warning pt-1 flex items-center gap-2">
                <span class="inline-flex items-center">
                  <StarIcon class="w-4 h-4 mr-1" />
                  {{ formatScore(stats.communityFavorite.averageScore) }}
                </span>
                <span class="text-xs text-base-content/60">
                  ({{ stats.communityFavorite.totalRatings }} stemmen)
                </span>
              </p>
            </div>
          </div>
        </router-link>
      </div>
    </section>

    <!-- Bottom Action Bar -->
    <div class="flex flex-wrap items-center justify-center gap-3 pt-4">
      <button
        type="button"
        :disabled="isSharing"
        class="btn btn-primary font-black text-neutral-950 rounded-xl px-6 shadow-lg shadow-warning/20"
        @click="emit('share')"
      >
        <span v-if="isSharing" class="loading loading-spinner loading-xs mr-1"></span>
        <ShareIcon v-else class="w-4 h-4 mr-1" />
        {{ isSharing ? 'Afbeelding maken…' : shareFeedback || 'Deel jouw Wrapped' }}
      </button>

      <button
        type="button"
        class="btn btn-ghost font-bold border border-base-content/15 rounded-xl px-5"
        @click="emit('copy-text')"
      >
        <ClipboardDocumentIcon class="w-4 h-4 mr-1" />
        Kopieer tekst
      </button>

      <button
        type="button"
        class="btn btn-ghost font-bold border border-base-content/15 rounded-xl px-6"
        @click="emit('replay-story')"
      >
        <ArrowPathIcon class="w-4 h-4 mr-1" />
        Bekijk als verhaal
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { WrappedStats, BeerAgeVibe } from '@/types';
import { formatScore } from '@/services/wrapped';
import { StarIcon } from '@heroicons/vue/24/solid';
import { ArrowPathIcon, ClipboardDocumentIcon, ShareIcon } from '@heroicons/vue/24/outline';
import HedgehogIcon from '@/components/HedgehogIcon.vue';
import WrappedBeerThumb from './WrappedBeerThumb.vue';

const props = defineProps<{
  stats: WrappedStats;
  verdictText: string;
  shareFeedback: string;
  isSharing?: boolean;
}>();

const emit = defineEmits<{
  share: [];
  'copy-text': [];
  'replay-story': [];
}>();

const hasTasteSection = computed(
  () =>
    props.stats.topFive.length > 0 ||
    Boolean(props.stats.lowestRated) ||
    props.stats.tastingProfile.topTags.length > 0 ||
    Boolean(props.stats.beerAge),
);

const hasGroupSection = computed(
  () =>
    props.stats.generosity.classification !== 'no_data' ||
    Boolean(props.stats.beerBuddy) ||
    Boolean(props.stats.mostDivisive) ||
    Boolean(props.stats.communityLeastFavorite) ||
    Boolean(props.stats.communityFavorite),
);

function formatBeerAgeVibe(vibe: BeerAgeVibe): string {
  if (vibe === 'classic') return 'Klassiek';
  if (vibe === 'modern') return 'Modern craft';
  return 'Gebalanceerd';
}
</script>
