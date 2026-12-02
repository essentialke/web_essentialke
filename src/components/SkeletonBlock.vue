<template>
    <span class="skeleton-block" aria-hidden="true"></span>
</template>

<style scoped>
.skeleton-block {
    display: block;
    position: relative;
    overflow: hidden;
    width: 100%;
    min-height: 8px;
    border-radius: 4px;
    background: var(--skeleton-fill, #ebe4da);
}
.skeleton-block::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(105deg, transparent 20%, #fff7 50%, transparent 80%);
    transform: translateX(-100%);
    animation: skeleton-sweep 2.4s ease-in-out infinite;
}
@keyframes skeleton-sweep {
    72%, 100% { transform: translateX(100%); }
}
@media (prefers-reduced-motion: reduce) {
    .skeleton-block::after { display: none; animation: none; }
}
</style>
