<script setup>
import SkeletonBlock from "../SkeletonBlock.vue";
</script>
<template>
    <div class="hero-skeleton" aria-hidden="true">
        <div class="hero-copy">
            <SkeletonBlock class="eyebrow" />
            <SkeletonBlock class="headline" />
            <SkeletonBlock class="headline shorter" />
            <SkeletonBlock class="description" />
            <SkeletonBlock class="cta" />
        </div>
    </div>
</template>
<style scoped>
.hero-skeleton {
    height: min(620px, 66vh);
    min-height: 480px;
    overflow: hidden;
    background: linear-gradient(110deg, #eae0d1, #d8c8b4);
    --skeleton-fill: #c9b59a80;
}
.hero-copy {
    max-width: 1440px;
    height: 100%;
    margin: auto;
    padding: 0 7vw 4vh;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: flex-start;
    gap: 12px;
}
.eyebrow { width: 120px; height: 9px; margin-bottom: 4px; }
.headline { width: min(540px, 72%); height: clamp(38px, 4.6vw, 65px); }
.shorter { width: min(410px, 62%); }
.description { width: min(410px, 85%); height: 13px; margin-top: 10px; }
.cta { width: 158px; height: 46px; margin-top: 10px; }
@media (max-width: 700px) {
    .hero-skeleton { min-height: 520px; height: 66vh; }
    .hero-copy { padding: 0 24px 3vh; }
}
@media (max-width: 520px) {
    .hero-skeleton { height: auto; min-height: 400px; aspect-ratio: 4 / 5; max-height: 560px; }
    .hero-copy { height: auto; min-height: inherit; padding: 48px 16px 28px; }
    .headline { height: 34px; width: 83%; }
    .shorter { width: 67%; }
}
</style>
