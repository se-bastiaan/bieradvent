<template>
  <!-- DaisyUI Card Component for Blind Review Prompt -->
  <div
    class="card bg-base-200 p-6 sm:p-8 rounded-3xl border-2 border-warning/40 text-center relative overflow-hidden shadow-2xl"
  >
    <!-- Ambient Background Glow -->
    <div
      class="absolute -top-12 -left-12 w-44 h-44 bg-amber-500/15 rounded-full blur-3xl pointer-events-none"
    ></div>
    <div
      class="absolute -bottom-12 -right-12 w-44 h-44 bg-amber-600/15 rounded-full blur-3xl pointer-events-none"
    ></div>

    <div class="card-body p-0 max-w-md mx-auto relative z-10 items-center">
      <!-- Big Lock Icon with Shimmer -->
      <div
        class="w-16 h-16 rounded-3xl bg-neutral border border-amber-500/40 flex items-center justify-center mx-auto mb-3 text-amber-400 shadow-lg shadow-amber-500/20"
      >
        <LockClosedIcon class="w-8 h-8" />
      </div>

      <span
        class="badge badge-warning badge-outline uppercase tracking-wider text-[10px] font-black mb-2"
      >
        🔒 Eerlijk Proeven & Blind Rating
      </span>

      <h3 class="card-title text-xl font-black text-white text-center mb-2">
        Community Score & Reviews zijn Vergrendeld
      </h3>

      <p class="text-xs sm:text-sm text-stone-200 leading-relaxed font-medium mb-4">
        Om beïnvloeding te voorkomen en het proeven 100% eerlijk te houden, worden het gemiddelde
        cijfer en de reacties van anderen pas onthuld nadat jij jouw
        <strong class="text-warning font-bold">eigen review en score</strong> hebt ingevuld!
      </p>

      <div
        class="bg-neutral p-3.5 rounded-2xl border border-amber-500/25 text-xs text-amber-200 flex items-center gap-2.5 text-left mb-6 font-semibold shadow-inner"
      >
        <SparklesIcon class="w-5 h-5 text-warning flex-shrink-0" />
        <span
          >Schenk je glas in, neem een slok en vul hieronder jouw cijfer in om de meningen te
          ontgrendelen.</span
        >
      </div>

      <a
        href="#review-form-anchor"
        class="btn btn-primary btn-md rounded-2xl font-black text-neutral-950 shadow-lg shadow-amber-500/30 px-8"
      >
        <PencilSquareIcon class="w-5 h-5 mr-1.5" />
        Schrijf Mijn Review
      </a>
    </div>
  </div>
</template>

<script setup lang="ts">
import { LockClosedIcon, SparklesIcon, PencilSquareIcon } from '@heroicons/vue/24/outline';
</script>
