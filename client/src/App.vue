<template>
  <div class="app-container">
    <!-- 全局背景图片 -->
    <div class="global-bg"></div>
    <router-view />
  </div>
</template>

<style>
/* 全局背景 */
.app-container {
  min-height: 100vh;
  position: relative;
}

.global-bg {
  position: fixed;
  inset: 0;
  z-index: 0;
  background-image: url('/bg.png');
  background-size: cover;
  background-position: center;
  background-attachment: fixed;
  opacity: 0.12;
  pointer-events: none;
}

/* 确保内容在背景之上 */
.app-container > *:not(.global-bg) {
  position: relative;
  z-index: 1;
}
</style>
